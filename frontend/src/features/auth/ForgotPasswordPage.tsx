import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../../lib/api-client';
import { Mail, Lock, KeyRound, AlertCircle, CheckCircle2, Eye, EyeOff, ArrowLeft } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [step, setStep] = useState<'email' | 'reset' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await apiClient.post<{ message: string }>('/auth/forgot-password', { email });
      setInfo(res.data?.message || 'A 6-digit password reset code has been sent to your email.');
      setStep('reset');
    } catch (err: any) {
      setError(err.response?.data?.detail || err.response?.data?.message || 'Unable to send reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post<{ message: string }>('/auth/reset-password', {
        email,
        otp,
        newPassword,
      });
      setInfo(res.data?.message || 'Password has been reset successfully.');
      setStep('done');
    } catch (err: any) {
      setError(err.response?.data?.detail || err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center p-4 sm:p-6"
      style={{
        backgroundImage:
          "linear-gradient(rgba(15, 23, 42, 0.35), rgba(15, 23, 42, 0.35)), url('https://www.systecgroup.com/wp-content/gallery/library-shelving/tall_library_shelving.jpg')",
      }}
    >
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-[#E8DCE0]">
        {/* Left Panel */}
        <div className="md:col-span-5 bg-gradient-to-b from-[#F8B195]/25 via-[#C06C84]/15 to-[#355C7D]/20 text-[#355C7D] p-8 flex flex-col justify-between relative overflow-hidden border-b md:border-b-0 md:border-r border-[#F0E2E5]">
          <div className="relative z-10">
            <div className="flex flex-col items-center text-center mt-2">
              <img src="/logo.png" alt="Opt-Out LMS" className="h-16 w-auto object-contain mb-2" />
              <span className="text-[11px] font-semibold text-[#6C5B7B] tracking-wide mt-1">
                Student &amp; Faculty Account Recovery
              </span>
            </div>

            <div className="mt-8 md:mt-10">
              <h1 className="text-2xl font-extrabold leading-snug text-[#355C7D]">
                Reset Your Password
              </h1>
              <p className="text-xs text-[#6C5B7B] mt-3 leading-relaxed">
                Verify your institutional email with a 6-digit one-time code to regain access to your Student or Faculty portal.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-6">
            <Link
              to="/login"
              className="inline-flex items-center text-xs font-bold text-[#355C7D] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
              Back to Login
            </Link>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-extrabold text-[#355C7D]">Forgot Password</h2>
            <p className="text-sm text-[#6C5B7B] mt-1">
              {step === 'email'
                ? 'Enter your registered Student or Faculty email'
                : step === 'reset'
                ? 'Enter the 6-digit code sent to your email'
                : 'Your password has been updated'}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center text-xs sm:text-sm text-rose-700">
              <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {info && step !== 'done' && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center text-xs sm:text-sm text-emerald-700">
              <CheckCircle2 className="w-4 h-4 mr-2 shrink-0" />
              <span>{info}</span>
            </div>
          )}

          {step === 'email' && (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Registered Email Address"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-slate-50/50"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-[#355C7D] hover:bg-[#2B4B66] transition shadow-md shadow-[#355C7D]/15 disabled:opacity-60"
              >
                {loading ? 'Sending Reset Code...' : 'Send 6-Digit Reset Code'}
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="6-Digit Reset Code"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm tracking-widest placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-slate-50/50"
                />
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password (min 8 chars)"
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

              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm New Password"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-slate-50/50"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-[#355C7D] hover:bg-[#2B4B66] transition shadow-md shadow-[#355C7D]/15 disabled:opacity-60"
              >
                {loading ? 'Resetting Password...' : 'Reset Password'}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('email');
                    setError(null);
                  }}
                  className="text-slate-500 hover:text-slate-700 font-semibold"
                >
                  Change Email
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSendCode}
                  className="text-blue-600 font-semibold hover:underline disabled:opacity-50"
                >
                  Resend Code
                </button>
              </div>
            </form>
          )}

          {step === 'done' && (
            <div className="text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <p className="text-sm text-slate-700">{info}</p>
              <Link
                to="/login"
                className="inline-block w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-[#355C7D] hover:bg-[#2B4B66] transition shadow-md shadow-[#355C7D]/15"
              >
                Return to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
