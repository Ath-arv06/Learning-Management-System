import React, { useEffect, useState } from 'react';
import { HelpCircle, CheckCircle2, XCircle, RotateCcw, Loader2, Award } from 'lucide-react';
import { apiClient } from '../../../lib/api-client';

interface GeneratedQuizQuestion {
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

interface LectureQuizSectionProps {
  courseId: number;
  lessonId: number;
  lessonTitle: string;
  lessonDescription: string | null;
}

export const LectureQuizSection: React.FC<LectureQuizSectionProps> = ({
  courseId,
  lessonId,
  lessonTitle,
  lessonDescription,
}) => {
  const [questions, setQuestions] = useState<GeneratedQuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qIndex: number]: number }>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadQuiz = async () => {
    setLoading(true);
    setError(null);
    setSubmitted(false);
    setSelectedAnswers({});

    try {
      const res = await apiClient.post<GeneratedQuizQuestion[]>('/ai/lecture-quiz', {
        courseId,
        topic: lessonTitle,
        lessonDescription: lessonDescription ?? '',
        numberOfQuestions: 5,
        difficultyLevel: 'INTERMEDIATE',
      });
      setQuestions(res.data || []);
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Unable to load practice quiz for this video.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuiz();
  }, [courseId, lessonId]);

  const handleSelectOption = (qIndex: number, optIndex: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qIndex]: optIndex }));
  };

  const score = questions.reduce((acc, q, idx) => {
    return acc + (selectedAnswers[idx] === q.correctOptionIndex ? 1 : 0);
  }, 0);

  const allAnswered = questions.length > 0 && Object.keys(selectedAnswers).length === questions.length;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center space-x-2 text-indigo-700 font-bold text-sm">
            <HelpCircle className="w-4 h-4 text-indigo-600" />
            <span>Quick Video Check-In Quiz (5 Questions)</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Test your understanding of <span className="font-medium text-slate-700">{lessonTitle}</span> right after watching.
          </p>
        </div>

        <button
          type="button"
          onClick={loadQuiz}
          disabled={loading}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl transition-colors disabled:opacity-50"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{submitted ? 'Retake Quiz' : 'Refresh Questions'}</span>
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-10 space-x-2 text-xs text-indigo-600">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Preparing 5 quiz questions for this video...</span>
        </div>
      )}

      {error && !loading && (
        <div className="mt-4 text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl p-3">
          {error}
        </div>
      )}

      {!loading && !error && questions.length > 0 && (
        <div className="mt-5 space-y-5">
          {submitted && (
            <div className="flex items-center justify-between bg-indigo-50 border border-indigo-200 rounded-2xl px-4 py-3">
              <div className="flex items-center space-x-2 text-indigo-900">
                <Award className="w-5 h-5 text-indigo-600" />
                <span className="text-sm font-bold">
                  Your Score: {score} / {questions.length}
                </span>
              </div>
              <span className="text-xs font-medium text-indigo-700">
                {score >= 4
                  ? 'Great mastery of this lecture!'
                  : 'Review the explanations below and try again.'}
              </span>
            </div>
          )}

          {questions.map((q, qIndex) => {
            const chosen = selectedAnswers[qIndex];
            return (
              <div
                key={qIndex}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70"
              >
                <p className="text-sm font-semibold text-slate-900 mb-3">
                  {qIndex + 1}. {q.questionText}
                </p>

                <div className="space-y-2">
                  {q.options.map((option, optIndex) => {
                    const isSelected = chosen === optIndex;
                    const isCorrect = q.correctOptionIndex === optIndex;

                    let optionStyle =
                      'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40';
                    if (submitted) {
                      if (isCorrect) {
                        optionStyle = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-medium';
                      } else if (isSelected && !isCorrect) {
                        optionStyle = 'bg-red-50 border-red-300 text-red-900';
                      } else {
                        optionStyle = 'bg-white border-slate-200 text-slate-500';
                      }
                    } else if (isSelected) {
                      optionStyle = 'bg-indigo-50 border-indigo-500 text-indigo-900 font-medium';
                    }

                    return (
                      <button
                        key={optIndex}
                        type="button"
                        disabled={submitted}
                        onClick={() => handleSelectOption(qIndex, optIndex)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition-colors flex items-center justify-between ${optionStyle}`}
                      >
                        <span>
                          <span className="font-semibold mr-2">
                            {String.fromCharCode(65 + optIndex)}.
                          </span>
                          {option}
                        </span>
                        {submitted && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />
                        )}
                        {submitted && isSelected && !isCorrect && (
                          <XCircle className="w-4 h-4 text-red-500 shrink-0 ml-2" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && q.explanation && (
                  <div className="mt-3 text-xs text-slate-700 bg-white border border-slate-200 rounded-xl px-3 py-2">
                    <span className="font-semibold text-indigo-700">Explanation: </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {!submitted && (
            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                disabled={!allAnswered}
                onClick={() => setSubmitted(true)}
                className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
              >
                {allAnswered
                  ? 'Submit & Check Answers'
                  : `Answer all ${questions.length} questions to submit (${Object.keys(selectedAnswers).length}/${questions.length})`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
