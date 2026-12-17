import { createContext, useContext } from 'react';
import type { ConsentChoice } from './storage';

export type PersonalisationState = {
  /** Granted, denied, or null when we should ask. Signed in, the account's setting decides. */
  consent: ConsentChoice | null;
  /** True once a signed-in shopper's history comes from the account instead of this device. */
  accountBacked: boolean;
  /** Recently viewed ids on this device (guests). Empty when accountBacked. */
  localIds: string[];
  /** Changes whenever the account history may have changed, so lists can reload. */
  version: number;
  allow: () => Promise<void>;
  decline: () => void;
  /** Turns personalisation off on this device and, signed in, on the account (deletes the history). */
  turnOff: () => Promise<void>;
  clear: () => Promise<void>;
  recordView: (productId: string) => void;
};

export const PersonalisationContext = createContext<PersonalisationState | undefined>(undefined);

/** Consent, recently viewed and the actions on them, shared by the whole storefront. */
export function usePersonalisation(): PersonalisationState {
  const context = useContext(PersonalisationContext);
  if (!context) throw new Error('usePersonalisation must be used within a PersonalisationProvider');
  return context;
}
