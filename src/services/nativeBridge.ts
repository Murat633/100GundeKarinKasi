import {NativeModules, PermissionsAndroid, Platform} from 'react-native';
import {NotificationSettings, WidgetSummaryPayload} from '../models/types';
import {mmkvPrefs} from '../storage/mmkvStorage';

interface KarinKasiNativeInterface {
  syncWidgetData(jsonPayload: string): Promise<boolean>;
  scheduleDailyNotification(
    hour: number,
    minute: number,
    daysMask: number,
    soundKey: string,
    restDayEnabled: boolean,
    isRestDayToday: boolean,
    enabled: boolean,
  ): Promise<boolean>;
  cancelNotifications(): Promise<boolean>;
  checkNotificationPermission(): Promise<boolean>;
  exportBackupToDownloads(jsonContent: string, fileName: string): Promise<string>;
}

const NativeBridge: KarinKasiNativeInterface | undefined =
  NativeModules.KarinKasiModule;

export const nativeBridge = {
  async syncWidgets(payload: WidgetSummaryPayload): Promise<void> {
    try {
      if (Platform.OS === 'android' && NativeBridge?.syncWidgetData) {
        await NativeBridge.syncWidgetData(JSON.stringify(payload));
        mmkvPrefs.setLastWidgetSync(payload.updatedAt);
      }
    } catch {
      // Widget sync failure must never crash the app
    }
  },

  async syncNotificationSchedule(
    settings: NotificationSettings,
    isRestDayToday: boolean,
  ): Promise<void> {
    try {
      if (Platform.OS !== 'android' || !NativeBridge) {
        return;
      }
      if (!settings.enabled) {
        await NativeBridge.cancelNotifications();
        return;
      }
      await NativeBridge.scheduleDailyNotification(
        settings.hour,
        settings.minute,
        settings.daysMask,
        settings.soundKey,
        settings.restDayEnabled,
        isRestDayToday,
        settings.enabled,
      );
    } catch {
      // Never crash if alarm scheduling fails
    }
  },

  async cancelNotifications(): Promise<void> {
    try {
      if (Platform.OS === 'android' && NativeBridge?.cancelNotifications) {
        await NativeBridge.cancelNotifications();
      }
    } catch {
      // Ignore
    }
  },

  async hasNotificationPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return true;
    }
    if (Platform.Version < 33) {
      return true;
    }
    try {
      if (NativeBridge?.checkNotificationPermission) {
        return await NativeBridge.checkNotificationPermission();
      }
      return await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
    } catch {
      return false;
    }
  },

  async requestNotificationPermission(): Promise<boolean> {
    if (Platform.OS !== 'android' || Platform.Version < 33) {
      return true;
    }
    try {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      return result === PermissionsAndroid.RESULTS.GRANTED;
    } catch {
      return false;
    }
  },

  async exportBackupFile(jsonContent: string, fileName: string): Promise<string> {
    if (Platform.OS === 'android' && NativeBridge?.exportBackupToDownloads) {
      return await NativeBridge.exportBackupToDownloads(jsonContent, fileName);
    }
    throw new Error('Yerel dosya dışa aktarma yalnızca Android üzerinde desteklenir.');
  },
};
