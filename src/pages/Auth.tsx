import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';
import { appendUserId, getUserId } from '../utils/navigation';
import { isEmailNotVerifiedError } from './lib/api';
import { useTurnstile } from '../utils/useTurnstile';
import { INVALID_PHONE_MESSAGE, normalizeNigerianPhone } from '../utils/phone';

type AuthModalProps = {
  onClose?: () => void;
};

export default function Auth({ onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const { signIn, signUp } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const loginCaptcha = useTurnstile('login');
  const signupCaptcha = useTurnstile('signup');
  const captcha = mode === 'signin' ? loginCaptcha : signupCaptcha;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4 text-[#12108b]">
            {mode === 'signin' ? 'Sign In to Crysta' : 'Create Your Crysta Account'}
          </h2>
          <p className="text-gray-600 mb-8">
            {mode === 'signin'
              ? 'Enter your credentials to access your account.'
              : 'Fill in your details to create a new account.'}
          </p>
        </div>

        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              setSubmitting(true);
              if (mode === 'signin') {
                const authUser = await signIn(email, password, captcha.token);
                toast.success('Signed in successfully');
                navigate(appendUserId('/dashboard', getUserId(authUser)));
              } else {
                const normalizedPhone = normalizeNigerianPhone(phone);
                if (!normalizedPhone) {
                  toast.error(INVALID_PHONE_MESSAGE);
                  return;
                }
                const { email: pendingEmail } = await signUp(name, email, password, normalizedPhone, captcha.token);
                toast.success('Account created. Check your email for the verification code.');
                sessionStorage.setItem('pendingEmail', pendingEmail);
                navigate('/verify-email');
              }
              onClose?.();
            } catch (err: unknown) {
              // Right password, unverified email: the server has sent a fresh code (unless the last one is still valid).
              if (isEmailNotVerifiedError(err)) {
                const pendingEmail = err.response.data.email || email;
                sessionStorage.setItem('pendingEmail', pendingEmail);
                toast.info(
                  err.response.data.otpSent
                    ? 'Please verify your email. We sent you a new code.'
                    : 'Please verify your email. Enter the code we sent you.',
                );
                navigate('/verify-email');
                return;
              }
              const message =
                typeof err === 'object' && err && 'response' in err
                  ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                  : err instanceof Error
                    ? err.message
                    : 'Something went wrong';
              toast.error(message);
            } finally {
              // Captcha tokens work once.
              captcha.reset();
              setSubmitting(false);
            }
          }}
        >
          {mode === 'signup' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#12108b]"
                placeholder="Jane Doe"
              />
            </div>
          )}
          {mode === 'signup' && (
            <div>
              <label htmlFor="signup-phone" className="block text-sm font-medium text-gray-700 mb-2">
                Phone number
              </label>
              <input
                id="signup-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#12108b]"
                placeholder="0803 123 4567"
              />
              <p className="mt-1 text-xs text-gray-500">Nigerian mobile number. You can verify it by SMS after you sign in.</p>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#12108b]"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#12108b]"
              placeholder="••••••••"
            />
          </div>
          {mode === 'signin' && (
            <div className="text-right -mt-2">
              <Link to="/forgot-password" className="text-sm text-gray-600 hover:text-[#12108b] transition-colors">
                Forgot password?
              </Link>
            </div>
          )}
          {/* Keyed by mode so the widget is re-created with the right action when switching forms. */}
          <div key={mode}>{captcha.widget}</div>
          <button
            type="submit"
            disabled={submitting || !captcha.ready}
            className={`w-full px-6 py-3 text-white font-semibold rounded-lg transition-colors ${submitting || !captcha.ready ? 'bg-[#12108b]/90 cursor-not-allowed' : 'bg-[#12108b] hover:bg-[#12108b]/90'}`}
          >
            {submitting ? 'Please wait...' : (mode === 'signin' ? 'Sign In' : 'Sign Up')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
            className="text-sm text-gray-600 hover:text-[#12108b] transition-colors"
          >
            {mode === 'signin'
              ? "Don't have an account? Sign up"
              : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
