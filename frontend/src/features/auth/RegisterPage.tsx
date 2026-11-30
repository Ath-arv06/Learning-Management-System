import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiClient } from '../../lib/api-client';
import { GraduationCap, User, Mail, Lock, Building, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { AuthResponse } from '../../types/auth';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState<'ROLE_STUDENT' | 'ROLE_INSTRUCTOR'>('ROLE_STUDENT');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [departmentCode, setDepartmentCode] = useState('CSE');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await apiClient.post<AuthResponse>('/auth/register', {
        firstName,
        lastName,
        email,
        password,
        role,
        departmentCode,
      });
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed. Please check inputs.');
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
                Build Your Future with LMS
              </h1>
              <p className="text-xs text-blue-100/80 mt-3 leading-relaxed">
                Join our university learning community today for courses, live quizzes, and AI tutoring.
              </p>
            </div>
          </div>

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
          <div className="text-center mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">Create Account</h2>
            <p className="text-sm text-slate-500 mt-1">Start your learning journey</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center text-sm text-rose-700">
              <AlertCircle className="w-5 h-5 mr-2 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Role Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-4">
            <button
              type="button"
              onClick={() => setRole('ROLE_STUDENT')}
              className={`py-2 text-xs font-semibold rounded-lg transition ${
                role === 'ROLE_STUDENT'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setRole('ROLE_INSTRUCTOR')}
              className={`py-2 text-xs font-semibold rounded-lg transition ${
                role === 'ROLE_INSTRUCTOR'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Faculty / Instructor
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First Name"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50/50"
                />
              </div>
              <div>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last Name"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50/50"
                />
              </div>
            </div>

            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50/50"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 8 chars)"
                className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50/50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="relative">
              <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                value={departmentCode}
                onChange={(e) => setDepartmentCode(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50/50"
              >
                <option value="CSE">Computer Science &amp; Engineering</option>
                <option value="AI_DS">Artificial Intelligence &amp; Data Science</option>
                <option value="IT">Information Technology</option>
                <option value="ECE">Electronics &amp; Communication</option>
                <option value="MECH">Mechanical Engineering</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 transition shadow-md shadow-blue-600/20 disabled:opacity-60"
            >
              {loading ? 'Creating Account...' : 'Register'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-blue-600 hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
