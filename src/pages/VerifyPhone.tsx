import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import { announcePhoneStatus, phoneAPI, PhoneStatus } from './lib/api';
import { formatNigerianPhone, INVALID_PHONE_MESSAGE, normalizeNigerianPhone, toInternationalPhone } from '../utils/phone';
import PhoneInput from '../components/PhoneInput';

const errorMessage = (err: unknown) =>
  (typeof err === 'object' && err && 'response' in err
    ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
    : undefined) || 'Something went wrong. Please try again.';

const inputClass =
  'w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#12108b]';
const primaryButton =
  'w-full px-6 py-3 text-white font-semibold rounded-lg bg-[#12108b] hover:bg-[#12108b]/90 disabled:bg-[#12108b]/60 disabled:cursor-not-allowed transition-colors';

export default function VerifyPhone() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState<PhoneStatus | null>(null);
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [changing, setChanging] = useState(false);
  // National digits only (e.g. 8031234567); +234 is added when sending.
  const [newPhone, setNewPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate('/auth');
      return;
    }
    phoneAPI
      .getStatus()
      .then((s) => {
        setStatus(s);
        setChanging(!s.phone);
      })
      .catch((err) => toast.error(errorMessage(err)));
  }, [user, loading, navigate]);

  const run = async (action: () => Promise<void>) => {
    setSubmitting(true);
    try {
      await action();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const sendCode = () =>
    run(async () => {
      const res = await phoneAPI.sendCode();
      toast.success(res.message);
      setCodeSent(true);
      setCode('');
    });

  const verifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    return run(async () => {
      const res = await phoneAPI.verify(code.trim());
      toast.success(res.message);
      setStatus((s) => (s ? { ...s, phoneVerified: true } : s));
      announcePhoneStatus(true);
    });
  };

  const changeNumber = (e: React.FormEvent) => {
    e.preventDefault();
    const phone = normalizeNigerianPhone(toInternationalPhone(newPhone));
    if (!phone) {
      setPhoneError(INVALID_PHONE_MESSAGE);
      toast.error(INVALID_PHONE_MESSAGE);
      return;
    }
    return run(async () => {
      const res = await phoneAPI.change(phone, password);
      toast.success(res.message);
      setStatus((s) => ({ phone: res.phone ?? phone, phoneVerified: res.phoneVerified === true, verificationEnabled: s?.verificationEnabled === true }));
      setChanging(false);
      setCodeSent(false);
      setNewPhone('');
      setPassword('');
      if (status?.verificationEnabled) announcePhoneStatus(res.phoneVerified === true);
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
        <h2 className="text-3xl font-bold mb-4 text-center text-[#12108b]">
          {status && !status.verificationEnabled ? 'Your phone number' : 'Verify your phone'}
        </h2>

        {!status ? (
          <p className="text-center text-gray-500">Loading...</p>
        ) : changing ? (
          <form className="space-y-4" onSubmit={changeNumber}>
            <p className="text-gray-600">
              {!status.phone
                ? 'Add a Nigerian mobile number to your account.'
                : status.verificationEnabled
                  ? 'Enter your new number. You will need to verify it again.'
                  : 'Enter your new number.'}
            </p>
            <PhoneInput
              id="new-phone"
              label="Phone number"
              value={newPhone}
              onChange={(digits) => {
                setNewPhone(digits);
                setPhoneError(null);
              }}
              error={phoneError}
              required
            />
            {/* Tells password managers which account this password belongs to, so they don't
                take the phone number for the username or offer saved logins in it. */}
            <input type="email" name="username" autoComplete="username" value={user?.email ?? ''} readOnly hidden />
            <div>
              <label htmlFor="phone-password" className="block text-sm font-medium text-gray-700 mb-2">Your password</label>
              <input
                id="phone-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={inputClass}
              />
            </div>
            <button type="submit" disabled={submitting} className={primaryButton}>
              {submitting ? 'Please wait...' : 'Save number'}
            </button>
            {status.phone && (
              <button type="button" onClick={() => setChanging(false)} className="w-full text-sm text-gray-600 hover:text-[#12108b]">
                Cancel
              </button>
            )}
          </form>
        ) : !status.verificationEnabled ? (
          // No SMS codes while phone verification is switched off: the number is just saved.
          <div className="space-y-4 text-center">
            <p className="text-gray-700">
              <span className="font-semibold">{formatNigerianPhone(status.phone ?? '')}</span> is the number on your account.
            </p>
            <button type="button" onClick={() => setChanging(true)} className="text-sm text-gray-600 hover:text-[#12108b]">
              Change number
            </button>
          </div>
        ) : status.phoneVerified ? (
          <div className="space-y-4 text-center">
            <p className="text-gray-700">
              <span className="font-semibold">{formatNigerianPhone(status.phone ?? '')}</span> is verified.
            </p>
            <button type="button" onClick={() => setChanging(true)} className="text-sm text-gray-600 hover:text-[#12108b]">
              Change number
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-600">
              We'll text a 6-digit code to <span className="font-semibold">{formatNigerianPhone(status.phone ?? '')}</span>.
            </p>
            {!codeSent ? (
              <button type="button" onClick={sendCode} disabled={submitting} className={primaryButton}>
                {submitting ? 'Sending...' : 'Send code'}
              </button>
            ) : (
              <form className="space-y-4" onSubmit={verifyCode}>
                <div>
                  <label htmlFor="phone-code" className="block text-sm font-medium text-gray-700 mb-2">6-digit code</label>
                  <input
                    id="phone-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="\d{6}"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                    required
                    className={`${inputClass} tracking-[0.4em] text-center text-lg`}
                  />
                </div>
                <button type="submit" disabled={submitting || code.length !== 6} className={primaryButton}>
                  {submitting ? 'Checking...' : 'Verify'}
                </button>
                <button type="button" onClick={sendCode} disabled={submitting} className="w-full text-sm text-gray-600 hover:text-[#12108b]">
                  Didn't get it? Send a new code
                </button>
              </form>
            )}
            <button type="button" onClick={() => setChanging(true)} className="w-full text-sm text-gray-600 hover:text-[#12108b]">
              Wrong number? Change it
            </button>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link to="/" className="text-sm text-gray-600 hover:text-[#12108b] transition-colors">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
