import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { passwordResetAPI } from './lib/api';
import { useTurnstile } from '../utils/useTurnstile';

const MIN_PASSWORD_LENGTH = 8;

const errorMessage = (err: unknown) =>
  (typeof err === 'object' && err && 'response' in err
    ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
    : undefined) || 'Something went wrong. Please try again.';

const inputClass =
  'w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#12108b]';

export default function ForgotPassword() {
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const captcha = useTurnstile('password_reset');
  const navigate = useNavigate();

  const requestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await passwordResetAPI.requestCode(email.trim(), captcha.token);
      toast.success(res.message);
      setStep('reset');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      captcha.reset();
      setSubmitting(false);
    }
  };

  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error('The passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      const res = await passwordResetAPI.reset(email.trim(), code.trim(), password);
      toast.success(res.message);
      navigate('/auth');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const buttonClass = (disabled: boolean) =>
    `w-full px-6 py-3 text-white font-semibold rounded-lg transition-colors ${disabled ? 'bg-[#12108b]/90 cursor-not-allowed' : 'bg-[#12108b] hover:bg-[#12108b]/90'}`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4 text-[#12108b]">Reset your password</h2>
          <p className="text-gray-600 mb-8">
            {step === 'request'
              ? "Enter your account's email and we'll send you a 6-digit code."
              : `Enter the code sent to ${email.trim()} and choose a new password.`}
          </p>
        </div>

        {step === 'request' ? (
          <form className="space-y-4" onSubmit={requestCode}>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className={inputClass}
                placeholder="you@example.com"
              />
            </div>
            {captcha.widget}
            <button type="submit" disabled={submitting || !captcha.ready} className={buttonClass(submitting || !captcha.ready)}>
              {submitting ? 'Please wait...' : 'Send code'}
            </button>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={resetPassword}>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Code</label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                required
                className={inputClass}
                placeholder="123456"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">New password</label>
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={MIN_PASSWORD_LENGTH}
                maxLength={128}
                className={inputClass}
                placeholder="At least 8 characters"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirm new password</label>
              <input
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                minLength={MIN_PASSWORD_LENGTH}
                maxLength={128}
                className={inputClass}
              />
            </div>
            <button type="submit" disabled={submitting} className={buttonClass(submitting)}>
              {submitting ? 'Please wait...' : 'Reset password'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCode('');
                setStep('request');
              }}
              className="w-full text-sm text-gray-600 hover:text-[#12108b] transition-colors"
            >
              Didn't get a code? Send a new one
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link to="/auth" className="text-sm text-gray-600 hover:text-[#12108b] transition-colors">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
