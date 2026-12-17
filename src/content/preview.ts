// Draft preview for admins. The admin's "Preview drafts" button opens /preview#token=<jwt>.
// The token is kept in sessionStorage (this tab only, gone when the tab closes) and sent as the
// X-Content-Preview header on content requests. It only unlocks viewing drafts, for at most 10
// minutes, and only while that admin's session is still signed in; the server checks all of it.

const KEY = 'crysta:content-preview';
export const PREVIEW_CHANGED_EVENT = 'crysta:content-preview-changed';

const looksLikeToken = (value: string) => value.length < 2000 && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value);

const notify = () => window.dispatchEvent(new Event(PREVIEW_CHANGED_EVENT));

export const previewToken = {
  get: (): string | null => {
    try {
      const value = window.sessionStorage.getItem(KEY);
      return value && looksLikeToken(value) ? value : null;
    } catch {
      return null;
    }
  },
  /** Stores a token taken from the URL fragment. Returns false if it isn't a well-formed token. */
  set: (value: string) => {
    if (!looksLikeToken(value)) return false;
    try {
      window.sessionStorage.setItem(KEY, value);
    } catch {
      return false;
    }
    notify();
    return true;
  },
  clear: () => {
    try {
      window.sessionStorage.removeItem(KEY);
    } catch {
      // storage unavailable: nothing stored
    }
    notify();
  },
};
