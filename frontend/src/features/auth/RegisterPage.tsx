import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiClient } from '../../lib/api-client';
import { User, Mail, Lock, Building, AlertCircle, Eye, EyeOff, KeyRound, CheckCircle2, ArrowLeft } from 'lucide-react';
import { AuthResponse } from '../../types/auth';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<'DETAILS' | 'OTP'>('DETAILS');
  const [role, setRole] = useState<'ROLE_STUDENT' | 'ROLE_INSTRUCTOR'>('ROLE_STUDENT');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [departmentCode, setDepartmentCode] = useState('CSE');
  const [otp, setOtp] = useState('');
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      const res = await apiClient.post<{ message: string }>('/auth/send-otp', { email });
      setInfoMsg(res.data?.message || `Verification code sent to ${email}`);
      setStep('OTP');
    } catch (err: any) {
      setError(err.response?.data?.detail || err.response?.data?.message || 'Unable to send OTP. Please check your email.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await apiClient.post('/auth/verify-otp', { email, otp });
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
      setError(err.response?.data?.detail || err.response?.data?.message || 'Verification failed. Please check the OTP.');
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
                Build Your Future with LMS
              </h1>
              <p className="text-xs text-[#6C5B7B] mt-3 leading-relaxed">
                Verify your real email address with a 6-digit OTP to join our university learning platform.
              </p>
            </div>
          </div>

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
          <div className="text-center mb-6">
            <h2 className="text-2xl font-extrabold text-[#355C7D]">
              {step === 'DETAILS' ? 'Create Account' : 'Verify Your Email'}
            </h2>
            <p className="text-sm text-[#6C5B7B] mt-1">
              {step === 'DETAILS' ? 'Start your learning journey' : `Enter the 6-digit code sent to ${email}`}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center text-sm text-rose-700">
              <AlertCircle className="w-5 h-5 mr-2 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center text-sm text-emerald-700">
              <CheckCircle2 className="w-5 h-5 mr-2 shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}

          {step === 'DETAILS' ? (
            <>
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

              <form onSubmit={handleSendOtp} className="space-y-3.5">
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
                    placeholder="Real Email Address (e.g. name@gmail.com)"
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
                  className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-[#355C7D] hover:bg-[#2B4B66] transition shadow-md shadow-[#355C7D]/15 disabled:opacity-60"
                >
                  {loading ? 'Sending Verification OTP...' : 'Send Verification OTP'}
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={handleVerifyAndRegister} className="space-y-4">
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-center text-lg font-extrabold tracking-[0.4em] placeholder:tracking-normal placeholder:font-normal placeholder:text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50/50"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-[#355C7D] hover:bg-[#2B4B66] transition shadow-md shadow-[#355C7D]/15 disabled:opacity-60"
              >
                {loading ? 'Verifying & Creating Account...' : 'Verify OTP & Register'}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => { setStep('DETAILS'); setError(null); setInfoMsg(null); }}
                  className="inline-flex items-center text-slate-500 hover:text-slate-800 font-medium"
                >
                  <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Change Email
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSendOtp}
                  className="text-blue-600 font-bold hover:underline"
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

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
