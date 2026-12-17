import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { personalisationAPI } from '../pages/lib/api';
import {
  clearHistory,
  forgetWithdrawnConsent,
  getConsent,
  getConsentTime,
  getRecentlyViewed,
  getViewsToMerge,
  PERSONALISATION_EVENT,
  recordView as recordLocalView,
  removeMergedViews,
  setConsent as setLocalConsent,
} from './storage';
import { PersonalisationContext, type PersonalisationState } from './usePersonalisation';

// Guests keep their history on this device. After sign-in, if this device allowed it, the
// choice is saved on the account and the device's history is sent to it once; the device copy
// is removed only after the server confirms. All of this runs after sign-in has finished, and
// a failure only means the device copy stays for the next sign-in: it never blocks or undoes it.

type Account = { userId: string; consent: boolean } | null;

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

// One sync per user at a time, even if the effect runs twice (React StrictMode) or remounts.
const syncing = new Map<string, Promise<void>>();

const readLocal = () => ({ consent: getConsent(), ids: getRecentlyViewed() });

export default function PersonalisationProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const userId = !loading && user?.id ? String(user.id) : null;

  const [local, setLocal] = useState(readLocal);
  const [account, setAccount] = useState<Account>(null);
  const [version, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((v) => v + 1), []);
  const wasSignedIn = useRef(false);

  useEffect(() => {
    const sync = () => setLocal(readLocal());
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
      setAccount(null);
      // Signed out: the next sign-in merges again (if this device has anything new by then).
      if (wasSignedIn.current) markMerged(null);
      wasSignedIn.current = false;
      bump();
      return;
    }
    wasSignedIn.current = true;
    let cancelled = false;

    const run = async () => {
      let settings = await personalisationAPI.getSettings();
      if (!settings.consent && getConsent() === 'granted') {
        const withdrawnAt = settings.withdrawnAt ? Date.parse(settings.withdrawnAt) : NaN;
        const allowedAt = getConsentTime() ?? 0;
        if (Number.isFinite(withdrawnAt) && withdrawnAt >= allowedAt) {
          // Turned off on the account after this device said "Allow": the withdrawal wins.
          // Forget this device's choice and history; the notice asks again.
          forgetWithdrawnConsent();
        } else {
          // Never asked on the account, or this device's "Allow" is the newer choice: save it there too.
          settings = await personalisationAPI.setConsent(true);
        }
      }
      if (!cancelled) setAccount({ userId, consent: settings.consent });

      if (settings.consent && !mergedThisSignIn(userId)) {
        // One attempt per sign-in: marked before sending, so a reload doesn't send it again.
        // If it fails, the device copy stays and goes with the next sign-in.
        markMerged(userId);
        const views = getViewsToMerge();
        if (views.length > 0) {
          await personalisationAPI.merge(views);
          removeMergedViews(views); // only reached once the server has saved them
        }
      }
    };

    let pending = syncing.get(userId);
    if (!pending) {
      pending = run()
        .catch(() => {
          // Offline or a server error: keep the device copy and try again at the next sign-in.
        })
        .finally(() => syncing.delete(userId));
      syncing.set(userId, pending);
    } else {
      // A second mount while the first sync runs: just read the account state.
      pending.then(() => personalisationAPI.getSettings()).then((s) => {
        if (!cancelled) setAccount({ userId, consent: s.consent });
      }).catch(() => undefined);
    }
    pending.then(() => {
      if (!cancelled) bump();
    });

    return () => {
      cancelled = true;
    };
  }, [userId, loading, bump]);

  const accountBacked = Boolean(userId && account?.userId === userId && account.consent);

  // Signed in, the account's setting decides; until it's known (or if it's off) this device's choice shows.
  const consent = accountBacked ? 'granted' : local.consent;

  const allow = useCallback(async () => {
    setLocalConsent('granted');
    if (!userId) return;
    try {
      const settings = await personalisationAPI.setConsent(true);
      setAccount({ userId, consent: settings.consent });
      bump();
    } catch {
      // Kept on this device; the next sign-in saves it on the account.
    }
  }, [userId, bump]);

  const decline = useCallback(() => setLocalConsent('denied'), []);

  const turnOff = useCallback(async () => {
    setLocalConsent('denied');
    if (!userId) return;
    await personalisationAPI.setConsent(false);
    setAccount({ userId, consent: false });
    bump();
  }, [userId, bump]);

  const clear = useCallback(async () => {
    clearHistory();
    if (!userId) return;
    await personalisationAPI.clear();
    bump();
  }, [userId, bump]);

  const recordView = useCallback(
    (productId: string) => {
      if (!userId) {
        recordLocalView(productId);
        return;
      }
      // Signed in: the server keeps it, and refuses it unless the account allows it.
      if (account?.userId === userId && !account.consent) return;
      personalisationAPI.recordView(productId).then(bump, () => undefined);
    },
    [userId, account, bump],
  );

  const value = useMemo<PersonalisationState>(
    () => ({ consent, accountBacked, localIds: accountBacked ? [] : local.ids, version, allow, decline, turnOff, clear, recordView }),
    [consent, accountBacked, local.ids, version, allow, decline, turnOff, clear, recordView],
  );

  return <PersonalisationContext.Provider value={value}>{children}</PersonalisationContext.Provider>;
}
