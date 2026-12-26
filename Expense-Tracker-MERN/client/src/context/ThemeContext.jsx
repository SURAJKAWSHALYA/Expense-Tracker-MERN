import React, { createContext, useContext, useEffect, useState } from 'react';
import { syncNativeStatusBar } from '../native/mobileRuntime';

const ThemeContext = createContext();

const VALID_MODES = ['light', 'dark', 'system'];

function getSystemTheme() {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark';
}

export function ThemeProvider({ children }) {
  // Persisted preference: 'light' | 'dark' | 'system' (defaults to 'dark')
  const [themeMode, setThemeModeState] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (VALID_MODES.includes(saved)) return saved;
    }
    return 'dark';
  });

  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => setSystemTheme(e.matches ? 'dark' : 'light');

    setSystemTheme(mediaQuery.matches ? 'dark' : 'light');
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  // Resolved active visual theme: 'light' | 'dark'
  const theme = themeMode === 'system' ? systemTheme : themeMode;

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    root.dataset.themeMode = themeMode;
    localStorage.setItem('theme', themeMode);

    const themeColorMeta = window.document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', theme === 'dark' ? '#0d0714' : '#F5F6FA');
    }
    syncNativeStatusBar(theme);
  }, [theme, themeMode]);

  const setThemeMode = (mode) => {
    if (VALID_MODES.includes(mode)) {
      setThemeModeState(mode);
    }
  };

  useEffect(() => {
    const handleSyncTheme = (event) => {
      const nextMode = event?.detail;
      if (VALID_MODES.includes(nextMode)) {
        setThemeModeState(nextMode);
      }
    };
    window.addEventListener('coinkeeper:sync-theme', handleSyncTheme);
    return () => window.removeEventListener('coinkeeper:sync-theme', handleSyncTheme);
  }, []);

  const toggleTheme = () => {
    setThemeModeState((prev) => {
      const resolvedPrev = prev === 'system' ? systemTheme : prev;
      return resolvedPrev === 'dark' ? 'light' : 'dark';
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, themeMode, setThemeMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
