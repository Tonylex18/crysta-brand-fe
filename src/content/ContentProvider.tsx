import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'react-toastify';
import { contentAPI } from '../pages/lib/api';
import { DEFAULT_SECTIONS, DEFAULT_SETTINGS } from './defaults';
import { SiteContentContext } from './context';
import { PREVIEW_CHANGED_EVENT, previewToken as previewStore } from './preview';
import type { HomeSection, SiteSettings } from './types';

/**
 * Loads the storefront settings and homepage sections once. Until they arrive, and whenever the
 * API is unreachable or a part hasn't been published yet, the built-in defaults are used, so the
 * site always renders.
 */
export function ContentProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => previewStore.get());
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [sections, setSections] = useState<HomeSection[]>(DEFAULT_SECTIONS);
  const [previewing, setPreviewing] = useState(false);

  useEffect(() => {
    const sync = () => setToken(previewStore.get());
    window.addEventListener(PREVIEW_CHANGED_EVENT, sync);
    return () => window.removeEventListener(PREVIEW_CHANGED_EVENT, sync);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([contentAPI.getSettings(token), contentAPI.getHomeSections(token)]).then(([settingsResult, sectionsResult]) => {
      if (cancelled) return;
      if (settingsResult.status === 'fulfilled') {
        // Per group: a published value replaces the default; unpublished groups keep the default.
        setSettings({ ...DEFAULT_SETTINGS, ...settingsResult.value.data });
      }
      if (sectionsResult.status === 'fulfilled') {
        const list = sectionsResult.value.data;
        setSections(Array.isArray(list) && list.length > 0 ? list : DEFAULT_SECTIONS);
      }
      const confirmed = settingsResult.status === 'fulfilled' && settingsResult.value.preview;
      setPreviewing(Boolean(token) && confirmed);
      // The server no longer accepts the token (expired, or the admin signed out).
      if (token && settingsResult.status === 'fulfilled' && !confirmed) {
        previewStore.clear();
        toast.info('The draft preview has ended. You are seeing the live site.');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [token]);

  // Browser tab title and icon follow the store settings.
  useEffect(() => {
    if (settings.store.name) document.title = settings.store.name;
    if (settings.store.faviconUrl) {
      let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.removeAttribute('type');
      link.href = settings.store.faviconUrl;
    }
  }, [settings.store.name, settings.store.faviconUrl]);

  const exitPreview = useCallback(() => previewStore.clear(), []);

  const value = useMemo(
    () => ({ settings, sections, previewToken: token, previewing, exitPreview }),
    [settings, sections, token, previewing, exitPreview],
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}
