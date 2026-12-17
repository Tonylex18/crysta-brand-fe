import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { usePersonalisation } from '../../personalisation/usePersonalisation';
import SectionCard from './SectionCard';

const FAILED = "We couldn't update your personalisation settings right now. Please try again.";

/** The account's personalisation switch and "Clear history". Neither needs a password. */
export default function PersonalisationPanel() {
  const { accountBacked, allow, turnOff, clear } = usePersonalisation();
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<void>, done: string) => {
    setBusy(true);
    try {
      await action();
      toast.success(done);
    } catch {
      toast.error(FAILED);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard title="Personalisation">
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p id="personalisation-label" className="font-medium text-gray-900">
              Remember products I view
            </p>
            <p className="mt-1 text-sm text-gray-600">
              Shows your last viewed products under "Recently viewed". We keep up to 20 products for at most 90 days, with
              your account. Turning this off deletes that history.{' '}
              <Link to="/pages/privacy-policy" className="font-medium text-[#12108b] underline underline-offset-2">
                Privacy policy
              </Link>
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={accountBacked}
            aria-labelledby="personalisation-label"
            disabled={busy}
            onClick={() =>
              accountBacked
                ? run(turnOff, 'Personalisation is off and your history was deleted.')
                : run(allow, 'Personalisation is on.')
            }
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition disabled:opacity-60 ${
              accountBacked ? 'bg-[#12108b]' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${accountBacked ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
          <p className="text-sm text-gray-600">Remove every product from your recently viewed history.</p>
          <button
            type="button"
            disabled={busy || !accountBacked}
            onClick={() => run(clear, 'Your recently viewed history was cleared.')}
            className="rounded-full border border-gray-300 px-5 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear history
          </button>
        </div>
      </div>
    </SectionCard>
  );
}
