import { useCallback, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEY, ThemeContext, type Theme } from './context';
import { useSiteSettings } from '../context/siteSettings';

/** The visitor's own choice (set only when they use the toggle), if any. */
function storedChoice(): Theme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    /* localStorage unavailable */
  }
  return null;
}

function deviceTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { site } = useSiteSettings();
  const [choice, setChoice] = useState<Theme | null>(storedChoice);
  const siteDefault = site.defaultTheme === 'light' || site.defaultTheme === 'dark' ? site.defaultTheme : null;
  const theme: Theme = choice ?? siteDefault ?? deviceTheme();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const setTheme = useCallback((t: Theme) => {
    setChoice(t);
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch {
      /* ignore */
    }
  }, []);
  const toggleTheme = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [theme, setTheme]);

  const value = useMemo(() => ({ theme, toggleTheme, setTheme }), [theme, toggleTheme, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
