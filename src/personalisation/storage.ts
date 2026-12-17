// Personalisation on this device: the visitor's consent choice and their recently viewed
// products, both in localStorage. Nothing is recorded until the visitor allows it.
// Only product ids and times are kept (no names or prices), at most 20, for at most 90 days.

const CONSENT_KEY = 'enewa:personalisation';
const HISTORY_KEY = 'enewa:history';
export const PERSONALISATION_EVENT = 'enewa:personalisation-changed';

export const MAX_HISTORY = 20;
const HISTORY_DAYS = 90;
/** After "No thanks", ask again after about 6 months. */
const ASK_AGAIN_DAYS = 182;
const DAY_MS = 24 * 60 * 60 * 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ConsentChoice = 'granted' | 'denied';
type StoredConsent = { v: 1; choice: ConsentChoice; at: string };
export type ViewEntry = { id: string; at: string };
type StoredHistory = { v: 1; views: ViewEntry[] };

const read = <T,>(key: string): T | null => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

const write = (key: string, value: unknown) => {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: personalisation just doesn't persist.
  }
};

const notify = () => window.dispatchEvent(new Event(PERSONALISATION_EVENT));

/** The visitor's current choice, or null when we should ask (never asked, or "No thanks" has expired). */
export const getConsent = (): ConsentChoice | null => {
  const stored = read<StoredConsent>(CONSENT_KEY);
  if (!stored || (stored.choice !== 'granted' && stored.choice !== 'denied')) return null;
  if (stored.choice === 'denied') {
    const at = Date.parse(stored.at);
    if (!Number.isFinite(at) || Date.now() - at > ASK_AGAIN_DAYS * DAY_MS) return null;
  }
  return stored.choice;
};

/** When this device's current choice was made (ms), or null if there is none. */
export const getConsentTime = (): number | null => {
  if (getConsent() === null) return null;
  const at = Date.parse(read<StoredConsent>(CONSENT_KEY)?.at ?? '');
  return Number.isFinite(at) ? at : null;
};

/** Saves the choice. Declining also deletes any history already kept on this device. */
export const setConsent = (choice: ConsentChoice) => {
  write(CONSENT_KEY, { v: 1, choice, at: new Date().toISOString() } satisfies StoredConsent);
  if (choice === 'denied') write(HISTORY_KEY, null);
  notify();
};

/** Forgets the choice so the notice shows again ("Privacy choices" in the footer). */
export const resetConsent = () => {
  write(CONSENT_KEY, null);
  notify();
};

/**
 * The account turned personalisation off after this device allowed it: forget this device's
 * choice and its history, so nothing is sent and the notice asks again.
 */
export const forgetWithdrawnConsent = () => {
  write(CONSENT_KEY, null);
  write(HISTORY_KEY, null);
  notify();
};

const freshViews = (): ViewEntry[] => {
  const stored = read<StoredHistory>(HISTORY_KEY);
  const cutoff = Date.now() - HISTORY_DAYS * DAY_MS;
  return (Array.isArray(stored?.views) ? stored.views : [])
    .filter((entry) => entry && typeof entry.id === 'string' && UUID.test(entry.id) && Date.parse(entry.at) > cutoff)
    .slice(0, MAX_HISTORY);
};

/** Recently viewed product ids, newest first. Empty unless the visitor has allowed personalisation. */
export const getRecentlyViewed = (): string[] => (getConsent() === 'granted' ? freshViews().map((entry) => entry.id) : []);

/** Records a product view (newest first, one entry per product). Does nothing without consent. */
export const recordView = (productId: string) => {
  if (getConsent() !== 'granted' || !UUID.test(productId)) return;
  const views = [{ id: productId, at: new Date().toISOString() }, ...freshViews().filter((entry) => entry.id !== productId)];
  write(HISTORY_KEY, { v: 1, views: views.slice(0, MAX_HISTORY) } satisfies StoredHistory);
  notify();
};

/** This device's history to send to the account after sign-in (only if the visitor allowed it). */
export const getViewsToMerge = (): ViewEntry[] => (getConsent() === 'granted' ? freshViews() : []);

/**
 * Removes the entries the server confirmed it saved. Anything recorded on this device while the
 * merge was in flight is kept for the next one.
 */
export const removeMergedViews = (sent: ViewEntry[]) => {
  const done = new Set(sent.map((entry) => `${entry.id}|${entry.at}`));
  const left = freshViews().filter((entry) => !done.has(`${entry.id}|${entry.at}`));
  write(HISTORY_KEY, left.length ? ({ v: 1, views: left } satisfies StoredHistory) : null);
  notify();
};

export const clearHistory = () => {
  write(HISTORY_KEY, null);
  notify();
};
