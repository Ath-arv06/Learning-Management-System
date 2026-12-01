import React, { useEffect, useState } from 'react';
import { Sparkles, Send, Loader2, BookOpen, Trash2 } from 'lucide-react';
import { apiClient } from '../../../lib/api-client';

interface AiMessage {
  id: string;
  role: 'student' | 'assistant';
  text: string;
  modelUsed?: string;
}

interface InClassAiAssistantProps {
  courseId: number;
  courseTitle: string;
  lessonId: number;
  lessonTitle: string;
  lessonDescription: string | null;
}

export const InClassAiAssistant: React.FC<InClassAiAssistantProps> = ({
  courseId,
  courseTitle,
  lessonId,
  lessonTitle,
  lessonDescription,
}) => {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMessages([]);
    setError(null);
  }, [lessonId]);

  const askAi = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const studentMsg: AiMessage = {
      id: `student-${Date.now()}`,
      role: 'student',
      text: trimmed,
    };

    setMessages((prev) => [...prev, studentMsg]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.post<{ responseMessage: string; modelUsed: string }>(
        '/ai/tutor/chat',
        {
          courseId,
          userMessage: trimmed,
          lessonTitle,
          lessonDescription: lessonDescription ?? '',
        }
      );

      const assistantMsg: AiMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: res.data.responseMessage,
        modelUsed: res.data.modelUsed,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'Unable to reach the In-Class AI Assistant right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    askAi(input);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-3xl p-5 flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2 text-indigo-800 font-bold text-sm">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span>In-Class AI Assistant</span>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => setMessages([])}
            title="Clear chat"
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <p className="text-xs text-slate-600 leading-relaxed mb-3">
        Get a quick summary of <span className="font-semibold text-slate-800">{lessonTitle}</span> or ask any doubt about {courseTitle}.
      </p>

      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => askAi('Summarize this lecture and highlight the key concepts and takeaways.')}
          className="py-2 px-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors flex items-center justify-center space-x-1.5"
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>Summarize Video</span>
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => askAi('Explain the core concepts in this lecture simply with a clear example.')}
          className="py-2 px-2.5 bg-white hover:bg-indigo-50 disabled:opacity-60 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-semibold shadow-sm transition-colors"
        >
          Explain Concepts
        </button>
      </div>

      {/* Conversation History */}
      {messages.length > 0 && (
        <div className="bg-white/90 border border-indigo-100 rounded-2xl p-3 mb-3 max-h-72 overflow-y-auto space-y-2.5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`text-xs leading-relaxed rounded-xl p-2.5 ${
                msg.role === 'student'
                  ? 'bg-indigo-600 text-white ml-6'
                  : 'bg-slate-50 text-slate-800 border border-slate-100 mr-2'
              }`}
            >
              <div className="whitespace-pre-wrap break-words">{msg.text}</div>
              {msg.role === 'assistant' && msg.modelUsed && (
                <div className="mt-1.5 text-[10px] text-slate-400 font-medium">
                  {msg.modelUsed}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center space-x-2 text-xs text-indigo-600 p-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing lecture &amp; preparing explanation...</span>
            </div>
          )}
        </div>
      )}

      {messages.length === 0 && loading && (
        <div className="flex items-center space-x-2 text-xs text-indigo-600 bg-white/80 border border-indigo-100 rounded-xl p-2.5 mb-3">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Summarizing &amp; analyzing lecture...</span>
        </div>
      )}

      {error && (
        <div className="text-[11px] text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2 mb-3">
          {error}
        </div>
      )}

      {/* Doubt Input Box */}
      <form onSubmit={handleSubmit} className="flex items-center space-x-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          placeholder="Ask any doubt about this lecture..."
          className="flex-1 bg-white border border-indigo-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send doubt"
          className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl transition-colors shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
