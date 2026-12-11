import { useEffect, useState } from 'react';
import { get } from '../lib/catalog';
import { DEFAULT_SETTINGS, DEFAULT_THEME_KEY, mergeSettings, SiteSettingsContext, type SiteSettings } from './siteSettings';

/** Loads public settings once (GET /api/settings); falls back to DEFAULT_SETTINGS if the API is down. */
export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let cancelled = false;
    get<Record<string, unknown>>('/api/settings', {}).then((stored) => {
      if (cancelled) return;
      const merged = mergeSettings(stored);
      setSettings(merged);
      try {
        localStorage.setItem(DEFAULT_THEME_KEY, merged.site.defaultTheme);
      } catch {
        /* ignore */
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return <SiteSettingsContext.Provider value={settings}>{children}</SiteSettingsContext.Provider>;
}
