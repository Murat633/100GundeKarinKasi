import {ExportBackupPayload} from '../models/types';
import {databaseService} from '../database/databaseService';
import {nativeBridge} from './nativeBridge';
import {getLocalDateString} from '../utils/dateUtils';
import {APP_IDENTITY} from '../constants/phases';

export const backupService = {
  async createBackupPayload(): Promise<ExportBackupPayload> {
    const [
      userProfile,
      programSettings,
      dailyProgress,
      workoutHistory,
      achievements,
      notificationSettings,
      appSettings,
    ] = await Promise.all([
      databaseService.getUserProfile(),
      databaseService.getProgramSettings(),
      databaseService.getDailyProgressList(),
      databaseService.getWorkoutHistory(),
      databaseService.getAchievements(),
      databaseService.getNotificationSettings(),
      databaseService.getAppSettings(),
    ]);

    return {
      schemaVersion: 1,
      appName: APP_IDENTITY.name,
      exportedAt: new Date().toISOString(),
      userProfile,
      programSettings,
      dailyProgress,
      workoutHistory,
      achievements,
      notificationSettings,
      appSettings,
    };
  },

  async exportToDevice(): Promise<{json: string; filePath: string}> {
    const payload = await this.createBackupPayload();
    const json = JSON.stringify(payload, null, 2);
    const fileName = `100_gunde_karin_kasi_yedek_${getLocalDateString()}.json`;
    const filePath = await nativeBridge.exportBackupFile(json, fileName);
    return {json, filePath};
  },

  validateBackupJson(rawJson: string): ExportBackupPayload {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      throw new Error('Geçersiz JSON formatı. Lütfen geçerli bir yedek dosyası yapıştırın.');
    }

    const obj = parsed as Partial<ExportBackupPayload>;
    if (
      !obj ||
      typeof obj !== 'object' ||
      obj.schemaVersion !== 1 ||
      !obj.userProfile ||
      !obj.programSettings ||
      !Array.isArray(obj.dailyProgress) ||
      !Array.isArray(obj.workoutHistory) ||
      !Array.isArray(obj.achievements) ||
      !obj.notificationSettings ||
      !obj.appSettings
    ) {
      throw new Error('Yedek verisi eksik veya uyumsuz.');
    }

    return obj as ExportBackupPayload;
  },

  async restoreFromJson(rawJson: string): Promise<void> {
    const payload = this.validateBackupJson(rawJson);
    await databaseService.restoreFromBackup(payload);
  },
};
