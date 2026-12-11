import {MMKV} from 'react-native-mmkv';
import {ThemeMode} from '../models/types';

export const appMMKV = new MMKV({
  id: 'karinkasi_100_prefs',
});

const KEYS = {
  THEME: 'ui_theme',
  ONBOARDING_DONE: 'onboarding_done',
  LAST_WIDGET_SYNC: 'last_widget_sync',
};

export const mmkvPrefs = {
  getTheme(): ThemeMode {
    const val = appMMKV.getString(KEYS.THEME);
    return val === 'dark' ? 'dark' : 'light';
  },
  setTheme(mode: ThemeMode): void {
    appMMKV.set(KEYS.THEME, mode);
  },
  isOnboardingDone(): boolean {
    return appMMKV.getBoolean(KEYS.ONBOARDING_DONE) ?? false;
  },
  setOnboardingDone(done: boolean): void {
    appMMKV.set(KEYS.ONBOARDING_DONE, done);
  },
  setLastWidgetSync(iso: string): void {
    appMMKV.set(KEYS.LAST_WIDGET_SYNC, iso);
  },
  clearAll(): void {
    appMMKV.clearAll();
  },
};
