import { useEffect, useState } from 'react';
import { getConsent, getRecentlyViewed, PERSONALISATION_EVENT, type ConsentChoice } from './storage';

type State = { consent: ConsentChoice | null; recentlyViewed: string[] };

const snapshot = (): State => ({ consent: getConsent(), recentlyViewed: getRecentlyViewed() });

/** Consent and recently viewed ids, kept in sync across components and other open tabs. */
export function usePersonalisation(): State {
  const [state, setState] = useState<State>(snapshot);

  useEffect(() => {
    const sync = () => setState(snapshot());
    window.addEventListener(PERSONALISATION_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PERSONALISATION_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return state;
}
