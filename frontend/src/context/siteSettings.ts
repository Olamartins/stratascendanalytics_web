import { createContext, useContext } from 'react';

export type DefaultTheme = 'light' | 'dark' | 'system';

/** Site-wide settings edited in Admin → Settings (stored in the `settings` table, one row per section). */
export interface SiteSettings {
  site: {
    name: string;
    tagline: string;
    defaultTheme: DefaultTheme;
    contactEmail: string;
    phone: string;
    address: string;
    socials: { facebook: string; twitter: string; youtube: string };
  };
  header: { ctaLabel: string; ctaHref: string };
  footer: { copyright: string };
  paystack: { publicKey: string; currency: string };
}

export type SettingsSection = keyof SiteSettings;

/** Used until the API answers, and for any value the database does not have. */
export const DEFAULT_SETTINGS: SiteSettings = {
  site: {
    name: 'Stratascend Analytics',
    tagline: 'Elevating Strategy, Empowering Growth',
    defaultTheme: 'system',
    contactEmail: 'hello@stratascendanalytics.com',
    phone: '+2349014506008',
    address: '3, Daniella Close, Elikpokwuodu, Port Harcourt, Nigeria',
    socials: { facebook: '', twitter: '', youtube: '' },
  },
  header: { ctaLabel: 'Get a Quote', ctaHref: '/contact' },
  footer: { copyright: 'Stratascend Analytics' },
  paystack: { publicKey: '', currency: 'NGN' },
};

/** localStorage key the pre-paint script in index.html reads, so the default theme applies without a flash. */
export const DEFAULT_THEME_KEY = 'strat-default-theme';

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Overlay stored values on the defaults (two levels deep), keeping only known keys' types sane. */
export function mergeSettings(stored: Partial<Record<SettingsSection, unknown>>): SiteSettings {
  const out = structuredClone(DEFAULT_SETTINGS) as unknown as Record<string, Record<string, unknown>>;
  for (const section of Object.keys(DEFAULT_SETTINGS) as SettingsSection[]) {
    const value = stored[section];
    if (!isObj(value)) continue;
    for (const [k, v] of Object.entries(value)) {
      const def = out[section][k];
      if (isObj(def) && isObj(v)) out[section][k] = { ...def, ...v };
      else if (v !== null && v !== undefined) out[section][k] = v;
    }
  }
  return out as unknown as SiteSettings;
}

export const SiteSettingsContext = createContext<SiteSettings>(DEFAULT_SETTINGS);

export function useSiteSettings(): SiteSettings {
  return useContext(SiteSettingsContext);
}

/** "+234 901 450 6008" -> "tel:+2349014506008" */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

/** "+2349014506008" -> "+234 901 450 6008" (Nigerian numbers; anything else is shown as typed). */
export function formatPhone(phone: string): string {
  const d = phone.replace(/[^\d+]/g, '');
  const m = /^\+234(\d{3})(\d{3})(\d{4})$/.exec(d);
  return m ? `+234 ${m[1]} ${m[2]} ${m[3]}` : phone;
}
