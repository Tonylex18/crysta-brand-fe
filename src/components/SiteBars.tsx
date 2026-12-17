import { Link } from 'react-router-dom';
import { isInternalLink, useSiteContent } from '../content/context';

/** Shown while an admin is previewing drafts, so nobody mistakes drafts for the live site. */
export function PreviewBanner() {
  const { previewing, exitPreview } = useSiteContent();
  if (!previewing) return null;
  return (
    <div role="status" className="sticky top-0 z-50 flex flex-wrap items-center justify-center gap-3 bg-amber-400 px-4 py-2 text-sm font-semibold text-gray-900">
      <span>Draft preview: you are seeing unpublished changes. Customers don't see these.</span>
      <button type="button" onClick={exitPreview} className="rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold text-white hover:bg-gray-800">
        Exit preview
      </button>
    </div>
  );
}

/** The announcement bar from Site settings, above the header. */
export function AnnouncementBar() {
  const { settings } = useSiteContent();
  const { enabled, text, linkLabel, linkUrl } = settings.announcement;
  if (!enabled || !text) return null;

  const linkClass = 'ml-2 font-semibold underline underline-offset-2';
  return (
    <div className="bg-[#12108b] px-4 py-2 text-center text-sm text-white">
      <span>{text}</span>
      {linkUrl && linkLabel &&
        (isInternalLink(linkUrl) ? (
          <Link to={linkUrl} className={linkClass}>
            {linkLabel}
          </Link>
        ) : (
          <a href={linkUrl} className={linkClass} rel="noopener noreferrer">
            {linkLabel}
          </a>
        ))}
    </div>
  );
}
