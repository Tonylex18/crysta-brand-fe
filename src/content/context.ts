import { createContext, useContext } from 'react';
import { DEFAULT_SECTIONS, DEFAULT_SETTINGS } from './defaults';
import type { HomeSection, SiteSettings } from './types';

export type SiteContent = {
  settings: SiteSettings;
  sections: HomeSection[];
  /** The preview token in use, if an admin is previewing drafts. */
  previewToken: string | null;
  /** True once the server has confirmed the preview token. */
  previewing: boolean;
  exitPreview: () => void;
};

export const SiteContentContext = createContext<SiteContent>({
  settings: DEFAULT_SETTINGS,
  sections: DEFAULT_SECTIONS,
  previewToken: null,
  previewing: false,
  exitPreview: () => undefined,
});

export const useSiteContent = () => useContext(SiteContentContext);

/** "{year}" in the copyright line becomes the current year. */
export const withYear = (text: string) => text.split('{year}').join(String(new Date().getFullYear()));

/** Internal links stay in the app; everything else is a normal link (https, mailto, tel). */
export const isInternalLink = (url: string) => url.startsWith('/') && !url.startsWith('//');
