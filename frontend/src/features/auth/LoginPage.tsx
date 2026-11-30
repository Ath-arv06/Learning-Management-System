import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiClient } from '../../lib/api-client';
import { useAuth } from './AuthContext';
import { GraduationCap, Lock, Mail, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { AuthResponse } from '../../types/auth';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await apiClient.post<AuthResponse>('/auth/login', { email, password });
      setUser(res.data.user);
      const roles = res.data.user?.roles || [];
      if (roles.includes('ROLE_ADMIN')) {
        navigate('/admin');
      } else if (roles.includes('ROLE_INSTRUCTOR')) {
        navigate('/instructor');
      } else {
        navigate('/student');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF2F9] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-slate-200/80">
        {/* Left Navy Hero Panel */}
        <div className="md:col-span-5 bg-gradient-to-br from-[#0F1D42] via-[#15285B] to-[#1D3982] text-white p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex flex-col items-center text-center mt-2">
              <div className="w-14 h-14 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center mb-3 shadow-lg">
                <GraduationCap className="w-8 h-8 text-blue-300" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight">LMS</span>
              <span className="text-[11px] text-blue-200 tracking-wide mt-0.5">Learn • Practice • Grow</span>
            </div>

            <div className="mt-10">
              <h1 className="text-2xl font-extrabold leading-snug">
                Your Learning Journey Starts Here
              </h1>
              <p className="text-xs text-blue-100/80 mt-3 leading-relaxed">
                Access courses, submit assignments, track academic progress, and achieve more.
              </p>
            </div>
          </div>

          {/* Decorative Illustration */}
          <div className="relative z-10 mt-8 flex justify-center">
            <svg viewBox="0 0 260 130" className="w-56 h-28 drop-shadow-md">
              <rect x="35" y="102" width="190" height="10" rx="5" fill="#1E3A8A" opacity="0.6" />
              <rect x="65" y="26" width="120" height="74" rx="8" fill="#0F172A" stroke="#60A5FA" strokeWidth="2.5" />
              <rect x="73" y="34" width="104" height="58" rx="4" fill="#1E40AF" />
              <circle cx="125" cy="63" r="14" fill="#3B82F6" opacity="0.5" />
              <polygon points="121,57 121,69 133,63" fill="#FFFFFF" />
              <path d="M52 100 L198 100 L188 108 L62 108 Z" fill="#93C5FD" />
              <rect x="192" y="76" width="38" height="10" rx="2" fill="#3B82F6" />
              <rect x="195" y="88" width="38" height="10" rx="2" fill="#60A5FA" />
            </svg>
          </div>
          <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-blue-500/15 blur-2xl" />
        </div>

        {/* Right White Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="text-center mb-7">
            <h2 className="text-2xl font-extrabold text-slate-900">Welcome Back!</h2>
            <p className="text-sm text-slate-500 mt-1">Login to your account</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center text-sm text-rose-700">
              <AlertCircle className="w-5 h-5 mr-2 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-slate-50/50"
                />
              </div>
            </div>

            <div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-slate-50/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center space-x-2 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Remember Me</span>
              </label>
              <Link to="/" className="text-blue-600 font-semibold hover:underline">
                Back to Home
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 transition shadow-md shadow-blue-600/20 disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-bold text-blue-600 hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
