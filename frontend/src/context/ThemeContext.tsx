import React, { createContext, useContext, useEffect, useState } from 'react';
import { sfx } from '../lib/sfx';

interface ThemeCtx {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  soundOn: boolean;
  toggleSound: () => void;
}

const Context = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Default to crisp Warm Paper Light Mode (human editorial aesthetic)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('eq_theme_v2');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [soundOn, setSoundOn] = useState<boolean>(() => localStorage.getItem('eq_sound') !== 'off');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('eq_theme_v2', theme);
  }, [theme]);

  useEffect(() => {
    sfx.enabled = soundOn;
    localStorage.setItem('eq_sound', soundOn ? 'on' : 'off');
  }, [soundOn]);

  return (
    <Context.Provider
      value={{
        theme,
        toggleTheme: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
        soundOn,
        toggleSound: () => setSoundOn((s) => !s),
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
