// Shopping history on this device, in localStorage: recently viewed products, recent searches
// and browsed categories. Only ids, cleaned search terms and times are kept (no names or
// prices), at most 20 of each, for at most 90 days. After sign-in it is sent to the account.

const HISTORY_KEY = 'enewa:history';
/** The old consent choice; no longer used, removed on load. */
const LEGACY_CONSENT_KEY = 'enewa:personalisation';
export const PERSONALISATION_EVENT = 'enewa:personalisation-changed';

export const MAX_HISTORY = 20;
/** Most search terms a suggestions request uses (the newest ones); the server's limit. */
export const MAX_SUGGESTION_TERMS = 5;
const HISTORY_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A product or category: { id, at }. */
export type ViewEntry = { id: string; at: string };
export type SearchEntry = { term: string; at: string };
export type History = { views: ViewEntry[]; searches: SearchEntry[]; categories: ViewEntry[] };
type StoredHistory = { v: 1 } & Partial<History>;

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
    // Storage full or blocked: the history just doesn't persist.
  }
};

write(LEGACY_CONSENT_KEY, null);

const notify = () => window.dispatchEvent(new Event(PERSONALISATION_EVENT));

const MAX_TERM_LENGTH = 60;
const EMAIL_LIKE = /\S+@\S+/;
const PHONE_LIKE = /(?:\d[\s().-]*){7,}/;

/**
 * The same rule as the server: lower case, single spaces, at most 60 characters. Returns null for
 * anything that might be personal (looks like an email address or holds a phone-length number)
 * or is too short; those are never kept.
 */
export const cleanSearchTerm = (raw: string): string | null => {
  const term = raw.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim().slice(0, MAX_TERM_LENGTH).trim();
  if (term.length < 2 || EMAIL_LIKE.test(term) || PHONE_LIKE.test(term)) return null;
  return term;
};

const fresh = <T extends { at: string }>(list: unknown, valid: (entry: T) => boolean): T[] => {
  const cutoff = Date.now() - HISTORY_DAYS * DAY_MS;
  return (Array.isArray(list) ? (list as T[]) : [])
    .filter((entry) => entry && valid(entry) && Date.parse(entry.at) > cutoff)
    .slice(0, MAX_HISTORY);
};
const isId = (entry: ViewEntry) => typeof entry.id === 'string' && UUID.test(entry.id);
const isTerm = (entry: SearchEntry) => typeof entry.term === 'string' && cleanSearchTerm(entry.term) === entry.term;

/** This device's history, newest first, inside the window. */
export const getHistory = (): History => {
  const stored = read<StoredHistory>(HISTORY_KEY);
  return {
    views: fresh<ViewEntry>(stored?.views, isId),
    searches: fresh<SearchEntry>(stored?.searches, isTerm),
    categories: fresh<ViewEntry>(stored?.categories, isId),
  };
};

const save = (history: History) => {
  const empty = !history.views.length && !history.searches.length && !history.categories.length;
  write(HISTORY_KEY, empty ? null : ({ v: 1, ...history } satisfies StoredHistory));
  notify();
};

/** Puts an entry first (one entry per key), keeping the newest MAX_HISTORY. */
const prepend = <T,>(list: T[], entry: T, same: (a: T) => boolean) => [entry, ...list.filter((e) => !same(e))].slice(0, MAX_HISTORY);

export const recordView = (productId: string) => {
  if (!UUID.test(productId)) return;
  const history = getHistory();
  save({ ...history, views: prepend(history.views, { id: productId, at: new Date().toISOString() }, (e) => e.id === productId) });
};

export const recordCategory = (categoryId: string) => {
  if (!UUID.test(categoryId)) return;
  const history = getHistory();
  save({ ...history, categories: prepend(history.categories, { id: categoryId, at: new Date().toISOString() }, (e) => e.id === categoryId) });
};

export const recordSearch = (raw: string) => {
  const term = cleanSearchTerm(raw);
  if (!term) return;
  const history = getHistory();
  save({ ...history, searches: prepend(history.searches, { term, at: new Date().toISOString() }, (e) => e.term === term) });
};

/**
 * Removes the entries the server confirmed it saved. Anything recorded on this device while the
 * merge was in flight is kept for the next one.
 */
export const removeMerged = (sent: History) => {
  const idKey = (e: ViewEntry) => `${e.id}|${e.at}`;
  const termKey = (e: SearchEntry) => `${e.term}|${e.at}`;
  const views = new Set(sent.views.map(idKey));
  const searches = new Set(sent.searches.map(termKey));
  const categories = new Set(sent.categories.map(idKey));
  const now = getHistory();
  save({
    views: now.views.filter((e) => !views.has(idKey(e))),
    searches: now.searches.filter((e) => !searches.has(termKey(e))),
    categories: now.categories.filter((e) => !categories.has(idKey(e))),
  });
};
