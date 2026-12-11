import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {AccessibilityInfo} from 'react-native';
import {AppTheme, DarkTheme, LightTheme} from './colors';
import {ThemeMode} from '../models/types';

interface ThemeContextValue {
  theme: AppTheme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  reduceMotion: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: LightTheme,
  themeMode: 'light',
  setThemeMode: () => {},
  reduceMotion: false,
});

export const ThemeProvider: React.FC<{
  initialTheme?: ThemeMode;
  children: React.ReactNode;
}> = ({initialTheme = 'light', children}) => {
  const [themeMode, setThemeMode] = useState<ThemeMode>(initialTheme);
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);

  useEffect(() => {
    setThemeMode(initialTheme);
  }, [initialTheme]);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => {
        if (mounted) {
          setReduceMotion(enabled);
        }
      })
      .catch(() => {});

    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', enabled => {
      setReduceMotion(enabled);
    });

    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: themeMode === 'dark' ? DarkTheme : LightTheme,
      themeMode,
      setThemeMode,
      reduceMotion,
    }),
    [themeMode, reduceMotion],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useAppTheme = (): ThemeContextValue => useContext(ThemeContext);
