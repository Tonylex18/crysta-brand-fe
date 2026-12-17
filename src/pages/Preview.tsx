import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { previewToken } from '../content/preview';

/**
 * Entry point for the admin's "Preview drafts on the storefront" button: /preview#token=<jwt>.
 * The token is read from the URL fragment (never sent to any server, so it can't end up in
 * logs or a Referer header), stored for this tab only, removed from the address bar, and the
 * admin is taken to the homepage with drafts showing.
 */
export default function PreviewPage() {
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const token = params.get('token') ?? '';
    // Drop the fragment from the address bar and history straight away.
    window.history.replaceState(null, '', window.location.pathname);
    if (token && previewToken.set(token)) {
      navigate('/', { replace: true });
    } else {
      setFailed(true);
    }
  }, [navigate]);

  if (!failed) return null;

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold text-gray-900">This preview link doesn't work</h1>
      <p className="mt-3 text-gray-600">Open the preview again from the admin's Content page. Preview links last 10 minutes.</p>
      <Link to="/" className="mt-6 inline-block rounded-full bg-[#12108b] px-6 py-3 text-sm font-semibold text-white">
        Go to the shop
      </Link>
    </div>
  );
}
