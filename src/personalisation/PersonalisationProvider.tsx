import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { personalisationAPI, type GuestEvent } from '../pages/lib/api';
import {
  cleanSearchTerm,
  getHistory,
  PERSONALISATION_EVENT,
  recordCategory as recordLocalCategory,
  recordSearch as recordLocalSearch,
  recordView as recordLocalView,
  removeMerged,
  type History,
} from './storage';
import { PersonalisationContext, type PersonalisationState } from './usePersonalisation';

// Guests keep their history on this device. After sign-in the device's history is sent to the
// account once; the device copy is removed only after the server confirms. All of this runs
// after sign-in has finished, and a failure only means the device copy stays for the next
// sign-in: it never blocks or undoes it.

const MERGED_KEY = 'enewa:merged-for';
const mergedThisSignIn = (userId: string) => {
  try {
    return window.sessionStorage.getItem(MERGED_KEY) === userId;
  } catch {
    return false;
  }
};
const markMerged = (userId: string | null) => {
  try {
    if (userId) window.sessionStorage.setItem(MERGED_KEY, userId);
    else window.sessionStorage.removeItem(MERGED_KEY);
  } catch {
    // sessionStorage blocked: at worst the (idempotent) merge runs again.
  }
};

// One merge per user at a time, even if the effect runs twice (React StrictMode) or remounts.
const syncing = new Map<string, Promise<void>>();

const EMPTY: History = { views: [], searches: [], categories: [] };

// Guests' events also go to the store-wide daily totals (the admin's Shopper activity tab); a
// signed-in shopper's are counted by the server when it records them. The same event again
// within this time is skipped (a quick re-render, or development mode running effects twice).
const REPEAT_MS = 2000;
const MAX_WAITING = 20;
const sendGuestEvent = (event: GuestEvent) => {
  personalisationAPI.countGuestEvent(event).catch(() => {
    // Offline or rate-limited: this one simply isn't counted.
  });
};

export default function PersonalisationProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const userId = !loading && user?.id ? String(user.id) : null;

  const [local, setLocal] = useState(getHistory);
  const [version, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((v) => v + 1), []);
  const wasSignedIn = useRef(false);

  // While sign-in is still being checked, a signed-in shopper briefly looks like a guest. Guest
  // events from that moment wait: sent once the visitor turns out to be a guest, dropped if
  // signed in (the server counts those), so nobody is counted twice.
  const checkingSignIn = useRef(loading);
  useLayoutEffect(() => {
    checkingSignIn.current = loading;
  }, [loading]);
  const waiting = useRef<GuestEvent[]>([]);
  const lastSent = useRef<{ key: string; at: number } | null>(null);
  const countGuest = useCallback((event: GuestEvent) => {
    const key = event.kind === 'search' ? `search:${event.term}` : `${event.kind}:${event.id}`;
    const now = Date.now();
    if (lastSent.current && lastSent.current.key === key && now - lastSent.current.at < REPEAT_MS) return;
    lastSent.current = { key, at: now };
    if (!checkingSignIn.current) sendGuestEvent(event);
    else if (waiting.current.length < MAX_WAITING) waiting.current.push(event);
  }, []);
  useEffect(() => {
    if (loading) return;
    const events = waiting.current.splice(0);
    if (!userId) events.forEach(sendGuestEvent);
  }, [loading, userId]);

  useEffect(() => {
    const sync = () => setLocal(getHistory());
    window.addEventListener(PERSONALISATION_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PERSONALISATION_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!userId) {
      // Signed out: the next sign-in merges again (if this device has anything new by then), and
      // lists reload from this device. A guest who was never signed in has nothing to reload.
      if (wasSignedIn.current) {
        markMerged(null);
        bump();
      }
      wasSignedIn.current = false;
      return;
    }
    wasSignedIn.current = true;
    let cancelled = false;

    let pending = syncing.get(userId);
    if (!pending) {
      pending = (async () => {
        if (mergedThisSignIn(userId)) return;
        // One attempt per sign-in: marked before sending, so a reload doesn't send it again.
        // If it fails, the device copy stays and goes with the next sign-in.
        markMerged(userId);
        const history = getHistory();
        if (history.views.length || history.searches.length || history.categories.length) {
          await personalisationAPI.merge(history);
          removeMerged(history); // only reached once the server has saved them
        }
      })()
        .catch(() => {
          // Offline or a server error: keep the device copy and try again at the next sign-in.
        })
        .finally(() => syncing.delete(userId));
      syncing.set(userId, pending);
    }
    pending.then(() => {
      if (!cancelled) bump();
    });

    return () => {
      cancelled = true;
    };
  }, [userId, loading, bump]);

  const accountBacked = Boolean(userId);

  // Signed in, the server keeps it; a failed call is simply not recorded.
  const recordView = useCallback(
    (productId: string) => {
      if (!userId) {
        recordLocalView(productId);
        countGuest({ kind: 'view', id: productId });
      } else personalisationAPI.recordView(productId).then(bump, () => undefined);
    },
    [userId, bump, countGuest],
  );
  const recordSearch = useCallback(
    (raw: string) => {
      // Terms that might be personal never leave this device.
      const term = cleanSearchTerm(raw);
      if (!term) return;
      if (!userId) {
        recordLocalSearch(term);
        countGuest({ kind: 'search', term });
      } else personalisationAPI.recordSearch(term).then(bump, () => undefined);
    },
    [userId, bump, countGuest],
  );
  const recordCategory = useCallback(
    (categoryId: string) => {
      if (!userId) {
        recordLocalCategory(categoryId);
        countGuest({ kind: 'category', id: categoryId });
      } else personalisationAPI.recordCategory(categoryId).then(bump, () => undefined);
    },
    [userId, bump, countGuest],
  );

  const value = useMemo<PersonalisationState>(
    () => ({ accountBacked, local: accountBacked ? EMPTY : local, version, recordView, recordSearch, recordCategory }),
    [accountBacked, local, version, recordView, recordSearch, recordCategory],
  );

  return <PersonalisationContext.Provider value={value}>{children}</PersonalisationContext.Provider>;
}
