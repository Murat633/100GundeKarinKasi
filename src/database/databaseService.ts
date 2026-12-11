import SQLite, {SQLiteDatabase} from 'react-native-sqlite-storage';
import {
  Achievement,
  AppSettings,
  DailyProgressEntry,
  DailyWorkout,
  EquipmentStatus,
  Exercise,
  ExportBackupPayload,
  FitnessLevel,
  NotificationSettings,
  ProgramSettings,
  UserProfile,
  WorkoutExerciseItem,
  WorkoutHistoryEntry,
  WorkoutPreference,
} from '../models/types';
import {DATABASE_NAME, runMigrations} from './migrations';
import {EXERCISES} from '../data/exercises';
import {INITIAL_ACHIEVEMENTS} from '../data/achievements';
import {generateFull100DayProgram} from '../data/program100Days';
import {getLocalDateString} from '../utils/dateUtils';
import {mmkvPrefs} from '../storage/mmkvStorage';

SQLite.enablePromise(true);

class DatabaseService {
  private db: SQLiteDatabase | null = null;
  private initPromise: Promise<SQLiteDatabase> | null = null;

  async getDb(): Promise<SQLiteDatabase> {
    if (this.db) {
      return this.db;
    }
    if (!this.initPromise) {
      this.initPromise = this.initInternal();
    }
    return this.initPromise;
  }

  private async initInternal(): Promise<SQLiteDatabase> {
    const db = await SQLite.openDatabase({
      name: DATABASE_NAME,
      location: 'default',
    });
    await runMigrations(db);
    await this.seedIfNeeded(db);
    this.db = db;
    return db;
  }

  private async seedIfNeeded(db: SQLiteDatabase): Promise<void> {
    const nowIso = new Date().toISOString();
    const todayLocal = getLocalDateString();

    const [userRes] = await db.executeSql('SELECT COUNT(*) AS cnt FROM Users;');
    const userCount = userRes.rows.item(0).cnt as number;

    if (userCount === 0) {
      const fullProgram = generateFull100DayProgram('beginner', 15);
      await db.transaction(tx => {
        tx.executeSql(
          `INSERT INTO Users (id, fitnessLevel, dailyDurationMinutes, workoutPreference, equipmentStatus, onboardingCompleted, safetyAcceptedAt, createdAt, updatedAt)
           VALUES (1, 'beginner', 15, 'balanced_core', 'none', 0, NULL, ?, ?);`,
          [nowIso, nowIso],
        );
        tx.executeSql(
          `INSERT INTO ProgramSettings (id, startDate, currentDay, isPaused, pausedAt, totalPausedDays, updatedAt)
           VALUES (1, ?, 1, 0, NULL, 0, ?);`,
          [todayLocal, nowIso],
        );
        tx.executeSql(
          `INSERT INTO NotificationSettings (id, enabled, hour, minute, daysMask, restDayEnabled, soundKey, permissionAsked, updatedAt)
           VALUES (1, 1, 19, 0, 127, 1, 'default', 0, ?);`,
          [nowIso],
        );
        tx.executeSql(
          `INSERT INTO AppSettings (id, theme, soundEffectsEnabled, vibrationEnabled, updatedAt)
           VALUES (1, 'light', 1, 1, ?);`,
          [nowIso],
        );

        for (const ex of EXERCISES) {
          tx.executeSql(
            `INSERT INTO Exercises (id, name, englishName, description, instructionsJson, muscleGroup, muscleGroupLabel, difficulty, mode, defaultDurationSec, defaultReps, restSec, equipmentRequired, animationKey, commonMistakesJson, simplifiedAlternativeJson)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
            [
              ex.id,
              ex.name,
              ex.englishName,
              ex.description,
              JSON.stringify(ex.instructions),
              ex.muscleGroup,
              ex.muscleGroupLabel,
              ex.difficulty,
              ex.mode,
              ex.defaultDurationSec,
              ex.defaultReps,
              ex.restSec,
              ex.equipmentRequired,
              ex.animationKey,
              JSON.stringify(ex.commonMistakes),
              JSON.stringify(ex.simplifiedAlternative),
            ],
          );
        }

        for (const day of fullProgram) {
          tx.executeSql(
            `INSERT INTO DailyWorkouts (dayNumber, phase, title, subtitle, focusArea, isRestDay, estimatedMinutes)
             VALUES (?, ?, ?, ?, ?, ?, ?);`,
            [
              day.dayNumber,
              day.phase,
              day.title,
              day.subtitle,
              day.focusArea,
              day.isRestDay ? 1 : 0,
              day.estimatedMinutes,
            ],
          );
          for (const item of day.exercises) {
            tx.executeSql(
              `INSERT INTO WorkoutExercises (dayNumber, exerciseId, orderIndex, targetDurationSec, targetReps, restSec, sets)
               VALUES (?, ?, ?, ?, ?, ?, ?);`,
              [
                item.dayNumber,
                item.exerciseId,
                item.orderIndex,
                item.targetDurationSec,
                item.targetReps,
                item.restSec,
                item.sets,
              ],
            );
          }
          tx.executeSql(
            `INSERT INTO DailyProgress (dayNumber, status, completedExercisesCount, totalExercisesCount, durationSeconds, completedDate, updatedAt)
             VALUES (?, 'pending', 0, ?, 0, NULL, ?);`,
            [day.dayNumber, day.exercises.length, nowIso],
          );
        }

        for (const ach of INITIAL_ACHIEVEMENTS) {
          tx.executeSql(
            `INSERT INTO Achievements (id, title, description, targetDays, iconKey, unlocked, unlockedAt)
             VALUES (?, ?, ?, ?, ?, 0, NULL);`,
            [ach.id, ach.title, ach.description, ach.targetDays, ach.iconKey],
          );
        }
      });
    }
  }

  async getUserProfile(): Promise<UserProfile> {
    const db = await this.getDb();
    const [res] = await db.executeSql('SELECT * FROM Users WHERE id = 1;');
    const row = res.rows.item(0);
    return {
      id: row.id,
      fitnessLevel: row.fitnessLevel,
      dailyDurationMinutes: row.dailyDurationMinutes,
      workoutPreference: row.workoutPreference,
      equipmentStatus: row.equipmentStatus,
      onboardingCompleted: row.onboardingCompleted === 1,
      safetyAcceptedAt: row.safetyAcceptedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  async getProgramSettings(): Promise<ProgramSettings> {
    const db = await this.getDb();
    const [res] = await db.executeSql('SELECT * FROM ProgramSettings WHERE id = 1;');
    const row = res.rows.item(0);
    return {
      id: row.id,
      startDate: row.startDate,
      currentDay: row.currentDay,
      isPaused: row.isPaused === 1,
      pausedAt: row.pausedAt,
      totalPausedDays: row.totalPausedDays,
      updatedAt: row.updatedAt,
    };
  }

  async getAppSettings(): Promise<AppSettings> {
    const db = await this.getDb();
    const [res] = await db.executeSql('SELECT * FROM AppSettings WHERE id = 1;');
    const row = res.rows.item(0);
    return {
      id: row.id,
      theme: row.theme,
      soundEffectsEnabled: row.soundEffectsEnabled === 1,
      vibrationEnabled: row.vibrationEnabled === 1,
      updatedAt: row.updatedAt,
    };
  }

  async getNotificationSettings(): Promise<NotificationSettings> {
    const db = await this.getDb();
    const [res] = await db.executeSql('SELECT * FROM NotificationSettings WHERE id = 1;');
    const row = res.rows.item(0);
    return {
      id: row.id,
      enabled: row.enabled === 1,
      hour: row.hour,
      minute: row.minute,
      daysMask: row.daysMask,
      restDayEnabled: row.restDayEnabled === 1,
      soundKey: row.soundKey,
      permissionAsked: row.permissionAsked === 1,
      updatedAt: row.updatedAt,
    };
  }

  async getAllExercises(): Promise<Exercise[]> {
    const db = await this.getDb();
    const [res] = await db.executeSql('SELECT * FROM Exercises ORDER BY name ASC;');
    const list: Exercise[] = [];
    for (let i = 0; i < res.rows.length; i++) {
      const row = res.rows.item(i);
      list.push({
        id: row.id,
        name: row.name,
        englishName: row.englishName,
        description: row.description,
        instructions: JSON.parse(row.instructionsJson),
        muscleGroup: row.muscleGroup,
        muscleGroupLabel: row.muscleGroupLabel,
        difficulty: row.difficulty,
        mode: row.mode,
        defaultDurationSec: row.defaultDurationSec,
        defaultReps: row.defaultReps,
        restSec: row.restSec,
        equipmentRequired: row.equipmentRequired,
        animationKey: row.animationKey,
        commonMistakes: JSON.parse(row.commonMistakesJson),
        simplifiedAlternative: JSON.parse(row.simplifiedAlternativeJson),
      });
    }
    return list;
  }

  async getAllDailyWorkouts(): Promise<DailyWorkout[]> {
    const db = await this.getDb();
    const [dayRes] = await db.executeSql(
      'SELECT * FROM DailyWorkouts ORDER BY dayNumber ASC;',
    );
    const [exRes] = await db.executeSql(
      'SELECT * FROM WorkoutExercises ORDER BY dayNumber ASC, orderIndex ASC;',
    );

    const exByDay: Record<number, WorkoutExerciseItem[]> = {};
    for (let i = 0; i < exRes.rows.length; i++) {
      const row = exRes.rows.item(i);
      if (!exByDay[row.dayNumber]) {
        exByDay[row.dayNumber] = [];
      }
      exByDay[row.dayNumber].push({
        id: row.id,
        dayNumber: row.dayNumber,
        exerciseId: row.exerciseId,
        orderIndex: row.orderIndex,
        targetDurationSec: row.targetDurationSec,
        targetReps: row.targetReps,
        restSec: row.restSec,
        sets: row.sets,
      });
    }

    const workouts: DailyWorkout[] = [];
    for (let i = 0; i < dayRes.rows.length; i++) {
      const row = dayRes.rows.item(i);
      workouts.push({
        dayNumber: row.dayNumber,
        phase: row.phase,
        title: row.title,
        subtitle: row.subtitle,
        focusArea: row.focusArea,
        isRestDay: row.isRestDay === 1,
        estimatedMinutes: row.estimatedMinutes,
        exercises: exByDay[row.dayNumber] ?? [],
      });
    }
    return workouts;
  }

  async getDailyProgressList(): Promise<DailyProgressEntry[]> {
    const db = await this.getDb();
    const [res] = await db.executeSql(
      'SELECT * FROM DailyProgress ORDER BY dayNumber ASC;',
    );
    const list: DailyProgressEntry[] = [];
    for (let i = 0; i < res.rows.length; i++) {
      const row = res.rows.item(i);
      list.push({
        dayNumber: row.dayNumber,
        status: row.status,
        completedExercisesCount: row.completedExercisesCount,
        totalExercisesCount: row.totalExercisesCount,
        durationSeconds: row.durationSeconds,
        completedDate: row.completedDate,
        updatedAt: row.updatedAt,
      });
    }
    return list;
  }

  async getWorkoutHistory(): Promise<WorkoutHistoryEntry[]> {
    const db = await this.getDb();
    const [res] = await db.executeSql(
      'SELECT * FROM WorkoutHistory ORDER BY completedAt DESC;',
    );
    const list: WorkoutHistoryEntry[] = [];
    for (let i = 0; i < res.rows.length; i++) {
      const row = res.rows.item(i);
      list.push({
        id: row.id,
        dayNumber: row.dayNumber,
        date: row.date,
        durationSeconds: row.durationSeconds,
        completedExercises: row.completedExercises,
        totalExercises: row.totalExercises,
        isPartial: row.isPartial === 1,
        difficultyUsed: row.difficultyUsed,
        completedAt: row.completedAt,
      });
    }
    return list;
  }

  async getAchievements(): Promise<Achievement[]> {
    const db = await this.getDb();
    const [res] = await db.executeSql(
      'SELECT * FROM Achievements ORDER BY targetDays ASC;',
    );
    const list: Achievement[] = [];
    for (let i = 0; i < res.rows.length; i++) {
      const row = res.rows.item(i);
      list.push({
        id: row.id,
        title: row.title,
        description: row.description,
        targetDays: row.targetDays,
        iconKey: row.iconKey,
        unlocked: row.unlocked === 1,
        unlockedAt: row.unlockedAt,
      });
    }
    return list;
  }

  async completeOnboarding(params: {
    fitnessLevel: FitnessLevel;
    dailyDurationMinutes: number;
    workoutPreference: WorkoutPreference;
    equipmentStatus: EquipmentStatus;
    startDate: string;
    reminderEnabled: boolean;
    reminderHour: number;
    reminderMinute: number;
  }): Promise<void> {
    const db = await this.getDb();
    const nowIso = new Date().toISOString();
    const scaledProgram = generateFull100DayProgram(
      params.fitnessLevel,
      params.dailyDurationMinutes,
    );

    await db.transaction(tx => {
      tx.executeSql(
        `UPDATE Users
         SET fitnessLevel = ?, dailyDurationMinutes = ?, workoutPreference = ?, equipmentStatus = ?,
             onboardingCompleted = 1, safetyAcceptedAt = ?, updatedAt = ?
         WHERE id = 1;`,
        [
          params.fitnessLevel,
          params.dailyDurationMinutes,
          params.workoutPreference,
          params.equipmentStatus,
          nowIso,
          nowIso,
        ],
      );
      tx.executeSql(
        `UPDATE ProgramSettings SET startDate = ?, currentDay = 1, isPaused = 0, updatedAt = ? WHERE id = 1;`,
        [params.startDate, nowIso],
      );
      tx.executeSql(
        `UPDATE NotificationSettings SET enabled = ?, hour = ?, minute = ?, updatedAt = ? WHERE id = 1;`,
        [params.reminderEnabled ? 1 : 0, params.reminderHour, params.reminderMinute, nowIso],
      );

      for (const day of scaledProgram) {
        tx.executeSql(
          `UPDATE DailyWorkouts SET estimatedMinutes = ? WHERE dayNumber = ?;`,
          [day.estimatedMinutes, day.dayNumber],
        );
        for (const item of day.exercises) {
          tx.executeSql(
            `UPDATE WorkoutExercises
             SET targetDurationSec = ?, targetReps = ?, restSec = ?
             WHERE dayNumber = ? AND orderIndex = ?;`,
            [
              item.targetDurationSec,
              item.targetReps,
              item.restSec,
              item.dayNumber,
              item.orderIndex,
            ],
          );
        }
      }
    });

    mmkvPrefs.setOnboardingDone(true);
  }

  async updateDifficultyAndDuration(
    fitnessLevel: FitnessLevel,
    dailyDurationMinutes: number,
  ): Promise<void> {
    const db = await this.getDb();
    const nowIso = new Date().toISOString();
    const scaledProgram = generateFull100DayProgram(
      fitnessLevel,
      dailyDurationMinutes,
    );

    await db.transaction(tx => {
      tx.executeSql(
        `UPDATE Users SET fitnessLevel = ?, dailyDurationMinutes = ?, updatedAt = ? WHERE id = 1;`,
        [fitnessLevel, dailyDurationMinutes, nowIso],
      );
      for (const day of scaledProgram) {
        tx.executeSql(
          `UPDATE DailyWorkouts SET estimatedMinutes = ? WHERE dayNumber = ?;`,
          [day.estimatedMinutes, day.dayNumber],
        );
        for (const item of day.exercises) {
          tx.executeSql(
            `UPDATE WorkoutExercises
             SET targetDurationSec = ?, targetReps = ?, restSec = ?
             WHERE dayNumber = ? AND orderIndex = ?;`,
            [
              item.targetDurationSec,
              item.targetReps,
              item.restSec,
              item.dayNumber,
              item.orderIndex,
            ],
          );
        }
      }
    });
  }

  async recordWorkoutProgress(params: {
    dayNumber: number;
    completedExercises: number;
    totalExercises: number;
    durationSeconds: number;
    isPartial: boolean;
    difficultyUsed: FitnessLevel;
  }): Promise<Achievement[]> {
    const db = await this.getDb();
    const nowIso = new Date().toISOString();
    const todayLocal = getLocalDateString();

    await db.transaction(tx => {
      tx.executeSql(
        `INSERT INTO WorkoutHistory (dayNumber, date, durationSeconds, completedExercises, totalExercises, isPartial, difficultyUsed, completedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          params.dayNumber,
          todayLocal,
          params.durationSeconds,
          params.completedExercises,
          params.totalExercises,
          params.isPartial ? 1 : 0,
          params.difficultyUsed,
          nowIso,
        ],
      );

      if (params.isPartial) {
        tx.executeSql(
          `UPDATE DailyProgress
           SET status = CASE WHEN status = 'completed' THEN 'completed' ELSE 'in_progress' END,
               completedExercisesCount = MAX(completedExercisesCount, ?),
               durationSeconds = durationSeconds + ?,
               updatedAt = ?
           WHERE dayNumber = ?;`,
          [params.completedExercises, params.durationSeconds, nowIso, params.dayNumber],
        );
      } else {
        tx.executeSql(
          `UPDATE DailyProgress
           SET status = 'completed',
               completedExercisesCount = ?,
               totalExercisesCount = ?,
               durationSeconds = ?,
               completedDate = COALESCE(completedDate, ?),
               updatedAt = ?
           WHERE dayNumber = ?;`,
          [
            params.totalExercises,
            params.totalExercises,
            params.durationSeconds,
            todayLocal,
            nowIso,
            params.dayNumber,
          ],
        );

        // Advance currentDay if user completed currentDay (no punishment for missed days!)
        tx.executeSql(
          `UPDATE ProgramSettings
           SET currentDay = CASE
             WHEN currentDay <= ? AND currentDay < 100 THEN ? + 1
             ELSE currentDay
           END,
           updatedAt = ?
           WHERE id = 1;`,
          [params.dayNumber, params.dayNumber, nowIso],
        );
      }
    });

    // Check and unlock achievements
    const newlyUnlocked: Achievement[] = [];
    if (!params.isPartial) {
      const [cntRes] = await db.executeSql(
        "SELECT COUNT(*) AS completedCount FROM DailyProgress WHERE status = 'completed';",
      );
      const completedCount = (cntRes.rows.item(0).completedCount as number) ?? 0;
      const achievements = await this.getAchievements();

      await db.transaction(tx => {
        for (const ach of achievements) {
          if (!ach.unlocked && completedCount >= ach.targetDays) {
            tx.executeSql(
              `UPDATE Achievements SET unlocked = 1, unlockedAt = ? WHERE id = ?;`,
              [nowIso, ach.id],
            );
            newlyUnlocked.push({...ach, unlocked: true, unlockedAt: nowIso});
          }
        }
      });
    }

    return newlyUnlocked;
  }

  async setProgramPaused(paused: boolean): Promise<void> {
    const db = await this.getDb();
    const nowIso = new Date().toISOString();
    await db.executeSql(
      `UPDATE ProgramSettings SET isPaused = ?, pausedAt = ?, updatedAt = ? WHERE id = 1;`,
      [paused ? 1 : 0, paused ? nowIso : null, nowIso],
    );
  }

  async restartProgram(): Promise<void> {
    const db = await this.getDb();
    const nowIso = new Date().toISOString();
    const todayLocal = getLocalDateString();
    await db.transaction(tx => {
      tx.executeSql(
        `UPDATE ProgramSettings SET startDate = ?, currentDay = 1, isPaused = 0, pausedAt = NULL, updatedAt = ? WHERE id = 1;`,
        [todayLocal, nowIso],
      );
      tx.executeSql(
        `UPDATE DailyProgress SET status = 'pending', completedExercisesCount = 0, durationSeconds = 0, completedDate = NULL, updatedAt = ?;`,
        [nowIso],
      );
      tx.executeSql('DELETE FROM WorkoutHistory;');
      tx.executeSql('UPDATE Achievements SET unlocked = 0, unlockedAt = NULL;');
    });
  }

  async updateNotificationSettings(
    partial: Partial<Omit<NotificationSettings, 'id' | 'updatedAt'>>,
  ): Promise<NotificationSettings> {
    const current = await this.getNotificationSettings();
    const merged: NotificationSettings = {
      ...current,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    const db = await this.getDb();
    await db.executeSql(
      `UPDATE NotificationSettings
       SET enabled = ?, hour = ?, minute = ?, daysMask = ?, restDayEnabled = ?, soundKey = ?, permissionAsked = ?, updatedAt = ?
       WHERE id = 1;`,
      [
        merged.enabled ? 1 : 0,
        merged.hour,
        merged.minute,
        merged.daysMask,
        merged.restDayEnabled ? 1 : 0,
        merged.soundKey,
        merged.permissionAsked ? 1 : 0,
        merged.updatedAt,
      ],
    );
    return merged;
  }

  async updateAppSettings(
    partial: Partial<Omit<AppSettings, 'id' | 'updatedAt'>>,
  ): Promise<AppSettings> {
    const current = await this.getAppSettings();
    const merged: AppSettings = {
      ...current,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    const db = await this.getDb();
    await db.executeSql(
      `UPDATE AppSettings SET theme = ?, soundEffectsEnabled = ?, vibrationEnabled = ?, updatedAt = ? WHERE id = 1;`,
      [
        merged.theme,
        merged.soundEffectsEnabled ? 1 : 0,
        merged.vibrationEnabled ? 1 : 0,
        merged.updatedAt,
      ],
    );
    mmkvPrefs.setTheme(merged.theme);
    return merged;
  }

  async restoreFromBackup(payload: ExportBackupPayload): Promise<void> {
    const db = await this.getDb();
    const nowIso = new Date().toISOString();

    await db.transaction(tx => {
      const u = payload.userProfile;
      tx.executeSql(
        `UPDATE Users
         SET fitnessLevel = ?, dailyDurationMinutes = ?, workoutPreference = ?, equipmentStatus = ?,
             onboardingCompleted = ?, safetyAcceptedAt = ?, updatedAt = ?
         WHERE id = 1;`,
        [
          u.fitnessLevel,
          u.dailyDurationMinutes,
          u.workoutPreference,
          u.equipmentStatus,
          u.onboardingCompleted ? 1 : 0,
          u.safetyAcceptedAt,
          nowIso,
        ],
      );

      const p = payload.programSettings;
      tx.executeSql(
        `UPDATE ProgramSettings
         SET startDate = ?, currentDay = ?, isPaused = ?, pausedAt = ?, totalPausedDays = ?, updatedAt = ?
         WHERE id = 1;`,
        [
          p.startDate,
          p.currentDay,
          p.isPaused ? 1 : 0,
          p.pausedAt,
          p.totalPausedDays,
          nowIso,
        ],
      );

      for (const dp of payload.dailyProgress) {
        tx.executeSql(
          `UPDATE DailyProgress
           SET status = ?, completedExercisesCount = ?, totalExercisesCount = ?, durationSeconds = ?, completedDate = ?, updatedAt = ?
           WHERE dayNumber = ?;`,
          [
            dp.status,
            dp.completedExercisesCount,
            dp.totalExercisesCount,
            dp.durationSeconds,
            dp.completedDate,
            dp.updatedAt,
            dp.dayNumber,
          ],
        );
      }

      tx.executeSql('DELETE FROM WorkoutHistory;');
      for (const h of payload.workoutHistory) {
        tx.executeSql(
          `INSERT INTO WorkoutHistory (dayNumber, date, durationSeconds, completedExercises, totalExercises, isPartial, difficultyUsed, completedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
          [
            h.dayNumber,
            h.date,
            h.durationSeconds,
            h.completedExercises,
            h.totalExercises,
            h.isPartial ? 1 : 0,
            h.difficultyUsed,
            h.completedAt,
          ],
        );
      }

      for (const a of payload.achievements) {
        tx.executeSql(
          `UPDATE Achievements SET unlocked = ?, unlockedAt = ? WHERE id = ?;`,
          [a.unlocked ? 1 : 0, a.unlockedAt, a.id],
        );
      }

      const n = payload.notificationSettings;
      tx.executeSql(
        `UPDATE NotificationSettings
         SET enabled = ?, hour = ?, minute = ?, daysMask = ?, restDayEnabled = ?, soundKey = ?, permissionAsked = ?, updatedAt = ?
         WHERE id = 1;`,
        [
          n.enabled ? 1 : 0,
          n.hour,
          n.minute,
          n.daysMask,
          n.restDayEnabled ? 1 : 0,
          n.soundKey,
          n.permissionAsked ? 1 : 0,
          nowIso,
        ],
      );

      const s = payload.appSettings;
      tx.executeSql(
        `UPDATE AppSettings SET theme = ?, soundEffectsEnabled = ?, vibrationEnabled = ?, updatedAt = ? WHERE id = 1;`,
        [
          s.theme,
          s.soundEffectsEnabled ? 1 : 0,
          s.vibrationEnabled ? 1 : 0,
          nowIso,
        ],
      );
    });

    mmkvPrefs.setTheme(payload.appSettings.theme);
    mmkvPrefs.setOnboardingDone(payload.userProfile.onboardingCompleted);
  }

  async deleteAllData(): Promise<void> {
    const db = await this.getDb();
    const nowIso = new Date().toISOString();
    const todayLocal = getLocalDateString();

    await db.transaction(tx => {
      tx.executeSql(
        `UPDATE Users
         SET fitnessLevel = 'beginner', dailyDurationMinutes = 15, workoutPreference = 'balanced_core',
             equipmentStatus = 'none', onboardingCompleted = 0, safetyAcceptedAt = NULL, updatedAt = ?
         WHERE id = 1;`,
        [nowIso],
      );
      tx.executeSql(
        `UPDATE ProgramSettings SET startDate = ?, currentDay = 1, isPaused = 0, pausedAt = NULL, totalPausedDays = 0, updatedAt = ? WHERE id = 1;`,
        [todayLocal, nowIso],
      );
      tx.executeSql(
        `UPDATE DailyProgress SET status = 'pending', completedExercisesCount = 0, durationSeconds = 0, completedDate = NULL, updatedAt = ?;`,
        [nowIso],
      );
      tx.executeSql('DELETE FROM WorkoutHistory;');
      tx.executeSql('UPDATE Achievements SET unlocked = 0, unlockedAt = NULL;');
      tx.executeSql(
        `UPDATE NotificationSettings SET enabled = 1, hour = 19, minute = 0, daysMask = 127, restDayEnabled = 1, soundKey = 'default', permissionAsked = 0, updatedAt = ? WHERE id = 1;`,
        [nowIso],
      );
      tx.executeSql(
        `UPDATE AppSettings SET theme = 'light', soundEffectsEnabled = 1, vibrationEnabled = 1, updatedAt = ? WHERE id = 1;`,
        [nowIso],
      );
    });

    mmkvPrefs.clearAll();
  }
}

export const databaseService = new DatabaseService();
