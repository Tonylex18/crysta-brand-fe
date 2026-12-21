import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Phone, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { PHONE_STATUS_EVENT, phoneAPI } from '../pages/lib/api';

// Dismissed for the rest of this browser session, per account.
const dismissKey = (userId: string) => `phoneBannerDismissed:${userId}`;

/**
 * Reminds signed-in customers whose phone isn't verified, only while phone verification is
 * switched on at the server (off for launch). Never blocks browsing or checkout.
 */
export default function PhoneVerifyBanner() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const userId = user?.id || user?._id || '';
  const [needsVerification, setNeedsVerification] = useState(false);
  const [verificationEnabled, setVerificationEnabled] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setNeedsVerification(false);
    setVerificationEnabled(false);
    if (!userId) return;
    setDismissed(sessionStorage.getItem(dismissKey(userId)) === '1');

    let active = true;
    phoneAPI
      .getStatus()
      .then((status) => {
        if (!active) return;
        setVerificationEnabled(status.verificationEnabled);
        setNeedsVerification(status.verificationEnabled && !status.phoneVerified);
      })
      .catch(() => {
        // Profile unavailable: show nothing rather than a wrong warning.
      });

    const handleStatus = (event: Event) =>
      setNeedsVerification((event as CustomEvent<{ phoneVerified: boolean }>).detail?.phoneVerified === false);
    window.addEventListener(PHONE_STATUS_EVENT, handleStatus);
    return () => {
      active = false;
      window.removeEventListener(PHONE_STATUS_EVENT, handleStatus);
    };
  }, [userId]);

  if (!userId || !verificationEnabled || !needsVerification || dismissed || pathname === '/verify-phone') {
    return null;
  }

  const dismiss = () => {
    sessionStorage.setItem(dismissKey(userId), '1');
    setDismissed(true);
  };

  return (
    <div role="status" className="bg-amber-50 border-b border-amber-200 text-amber-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-3 text-sm">
        <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
        <p className="flex-1">
          <span className="font-semibold">Verify your phone number</span>
          <span className="hidden sm:inline"> so we can reach you about your orders.</span>{' '}
          <Link to="/verify-phone" className="font-semibold underline underline-offset-2 hover:text-amber-700">
            Verify now
          </Link>
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="p-1 rounded hover:bg-amber-100"
          aria-label="Dismiss phone verification reminder"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
