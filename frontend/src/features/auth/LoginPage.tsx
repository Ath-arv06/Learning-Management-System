import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiClient } from '../../lib/api-client';
import { useAuth } from './AuthContext';
import { Lock, Mail, AlertCircle, Eye, EyeOff } from 'lucide-react';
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
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center p-4 sm:p-6"
      style={{
        backgroundImage:
          "linear-gradient(rgba(15, 23, 42, 0.35), rgba(15, 23, 42, 0.35)), url('https://www.systecgroup.com/wp-content/gallery/library-shelving/tall_library_shelving.jpg')"
      }}
    >
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-[#E8DCE0]">
        {/* Left Muted Sunset-Mist Hero Panel */}
        <div className="md:col-span-5 bg-gradient-to-b from-[#F8B195]/25 via-[#C06C84]/15 to-[#355C7D]/20 text-[#355C7D] p-8 flex flex-col justify-between relative overflow-hidden border-r border-[#F0E2E5]">
          <div className="relative z-10">
            <div className="flex flex-col items-center text-center mt-2">
              <img src="/logo.png" alt="Opt-Out LMS" className="h-16 w-auto object-contain mb-2" />
              <span className="text-[11px] font-semibold text-[#6C5B7B] tracking-wide mt-1">Learn • Practice • Grow</span>
            </div>

            <div className="mt-10">
              <h1 className="text-2xl font-extrabold leading-snug text-[#355C7D]">
                Your Learning Journey Starts Here
              </h1>
              <p className="text-xs text-[#6C5B7B] mt-3 leading-relaxed">
                Access courses, submit assignments, track academic progress, and achieve more.
              </p>
            </div>
          </div>

          {/* Decorative Illustration */}
          <div className="relative z-10 mt-8 flex justify-center">
            <svg viewBox="0 0 260 130" className="w-56 h-28 drop-shadow-md">
              <rect x="35" y="102" width="190" height="10" rx="5" fill="#6C5B7B" opacity="0.2" />
              <rect x="65" y="26" width="120" height="74" rx="8" fill="#355C7D" stroke="#F67280" strokeWidth="2.5" />
              <rect x="73" y="34" width="104" height="58" rx="4" fill="#6C5B7B" />
              <circle cx="125" cy="63" r="14" fill="#F67280" opacity="0.85" />
              <polygon points="121,57 121,69 133,63" fill="#FFFFFF" />
              <path d="M52 100 L198 100 L188 108 L62 108 Z" fill="#C06C84" />
              <rect x="192" y="76" width="38" height="10" rx="2" fill="#F67280" />
              <rect x="195" y="88" width="38" height="10" rx="2" fill="#F8B195" />
            </svg>
          </div>
        </div>

        {/* Right White Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="text-center mb-7">
            <h2 className="text-2xl font-extrabold text-[#355C7D]">Welcome Back!</h2>
            <p className="text-sm text-[#6C5B7B] mt-1">Login to your account</p>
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
              <Link to="/forgot-password" className="text-[#C06C84] font-semibold hover:underline">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-[#355C7D] hover:bg-[#2B4B66] transition shadow-md shadow-[#355C7D]/15 disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#6C5B7B]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-bold text-[#C06C84] hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
