import { createContext, useContext } from 'react';
import type { History } from './storage';

export type PersonalisationState = {
  /** True when signed in: the history comes from the account instead of this device. */
  accountBacked: boolean;
  /** This device's history (guests). Empty lists when accountBacked. */
  local: History;
  /** Changes whenever the account history may have changed, so lists can reload. */
  version: number;
  recordView: (productId: string) => void;
  recordSearch: (term: string) => void;
  recordCategory: (categoryId: string) => void;
};

export const PersonalisationContext = createContext<PersonalisationState | undefined>(undefined);

/** The shopper's history (recently viewed, searches, categories) and recording into it. */
export function usePersonalisation(): PersonalisationState {
  const context = useContext(PersonalisationContext);
  if (!context) throw new Error('usePersonalisation must be used within a PersonalisationProvider');
  return context;
}
