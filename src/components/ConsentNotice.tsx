import { Link } from 'react-router-dom';
import { setConsent } from '../personalisation/storage';
import { usePersonalisation } from '../personalisation/usePersonalisation';

/** Asks once whether we may remember viewed products on this device. Nothing is kept until "Allow". */
export default function ConsentNotice() {
  const { consent } = usePersonalisation();
  if (consent !== null) return null;

  return (
    <div
      role="region"
      aria-label="Personalisation choice"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-gray-200 bg-white/95 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p className="text-sm text-gray-700">
          We can remember products you view on this device to show them again under "Recently viewed". You can clear or turn
          this off at any time.{' '}
          <Link to="/pages/privacy-policy" className="font-medium text-[#12108b] underline underline-offset-2">
            Privacy policy
          </Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setConsent('denied')}
            className="rounded-full border border-gray-300 px-5 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
          >
            No thanks
          </button>
          <button
            type="button"
            onClick={() => setConsent('granted')}
            className="rounded-full bg-[#12108b] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0d0b6b]"
          >
            Allow
          </button>
        </div>
      </div>
    </div>
  );
}
