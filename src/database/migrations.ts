import {SQLiteDatabase} from 'react-native-sqlite-storage';

export interface Migration {
  version: number;
  name: string;
  statements: string[];
}

export const DATABASE_NAME = 'karinkasi100.db';
export const CURRENT_DB_VERSION = 1;

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'initial_schema',
    statements: [
      `CREATE TABLE IF NOT EXISTS SchemaMigrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        appliedAt TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS Users (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        fitnessLevel TEXT NOT NULL DEFAULT 'beginner',
        dailyDurationMinutes INTEGER NOT NULL DEFAULT 15,
        workoutPreference TEXT NOT NULL DEFAULT 'balanced_core',
        equipmentStatus TEXT NOT NULL DEFAULT 'none',
        onboardingCompleted INTEGER NOT NULL DEFAULT 0,
        safetyAcceptedAt TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS ProgramSettings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        startDate TEXT NOT NULL,
        currentDay INTEGER NOT NULL DEFAULT 1,
        isPaused INTEGER NOT NULL DEFAULT 0,
        pausedAt TEXT,
        totalPausedDays INTEGER NOT NULL DEFAULT 0,
        updatedAt TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS Exercises (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        englishName TEXT NOT NULL,
        description TEXT NOT NULL,
        instructionsJson TEXT NOT NULL,
        muscleGroup TEXT NOT NULL,
        muscleGroupLabel TEXT NOT NULL,
        difficulty TEXT NOT NULL,
        mode TEXT NOT NULL,
        defaultDurationSec INTEGER NOT NULL,
        defaultReps INTEGER NOT NULL,
        restSec INTEGER NOT NULL,
        equipmentRequired TEXT NOT NULL,
        animationKey TEXT NOT NULL,
        commonMistakesJson TEXT NOT NULL,
        simplifiedAlternativeJson TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS DailyWorkouts (
        dayNumber INTEGER PRIMARY KEY,
        phase INTEGER NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        focusArea TEXT NOT NULL,
        isRestDay INTEGER NOT NULL DEFAULT 0,
        estimatedMinutes INTEGER NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS WorkoutExercises (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        dayNumber INTEGER NOT NULL,
        exerciseId TEXT NOT NULL,
        orderIndex INTEGER NOT NULL,
        targetDurationSec INTEGER NOT NULL,
        targetReps INTEGER NOT NULL,
        restSec INTEGER NOT NULL,
        sets INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY (dayNumber) REFERENCES DailyWorkouts(dayNumber) ON DELETE CASCADE,
        FOREIGN KEY (exerciseId) REFERENCES Exercises(id) ON DELETE CASCADE
      );`,
      `CREATE INDEX IF NOT EXISTS idx_workout_exercises_day ON WorkoutExercises(dayNumber, orderIndex);`,
      `CREATE TABLE IF NOT EXISTS DailyProgress (
        dayNumber INTEGER PRIMARY KEY,
        status TEXT NOT NULL DEFAULT 'pending',
        completedExercisesCount INTEGER NOT NULL DEFAULT 0,
        totalExercisesCount INTEGER NOT NULL DEFAULT 0,
        durationSeconds INTEGER NOT NULL DEFAULT 0,
        completedDate TEXT,
        updatedAt TEXT NOT NULL,
        FOREIGN KEY (dayNumber) REFERENCES DailyWorkouts(dayNumber) ON DELETE CASCADE
      );`,
      `CREATE INDEX IF NOT EXISTS idx_daily_progress_status ON DailyProgress(status);`,
      `CREATE INDEX IF NOT EXISTS idx_daily_progress_date ON DailyProgress(completedDate);`,
      `CREATE TABLE IF NOT EXISTS WorkoutHistory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        dayNumber INTEGER NOT NULL,
        date TEXT NOT NULL,
        durationSeconds INTEGER NOT NULL,
        completedExercises INTEGER NOT NULL,
        totalExercises INTEGER NOT NULL,
        isPartial INTEGER NOT NULL DEFAULT 0,
        difficultyUsed TEXT NOT NULL,
        completedAt TEXT NOT NULL
      );`,
      `CREATE INDEX IF NOT EXISTS idx_workout_history_date ON WorkoutHistory(date);`,
      `CREATE TABLE IF NOT EXISTS Achievements (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        targetDays INTEGER NOT NULL,
        iconKey TEXT NOT NULL,
        unlocked INTEGER NOT NULL DEFAULT 0,
        unlockedAt TEXT
      );`,
      `CREATE TABLE IF NOT EXISTS NotificationSettings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        enabled INTEGER NOT NULL DEFAULT 1,
        hour INTEGER NOT NULL DEFAULT 19,
        minute INTEGER NOT NULL DEFAULT 0,
        daysMask INTEGER NOT NULL DEFAULT 127,
        restDayEnabled INTEGER NOT NULL DEFAULT 1,
        soundKey TEXT NOT NULL DEFAULT 'default',
        permissionAsked INTEGER NOT NULL DEFAULT 0,
        updatedAt TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS AppSettings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        theme TEXT NOT NULL DEFAULT 'light',
        soundEffectsEnabled INTEGER NOT NULL DEFAULT 1,
        vibrationEnabled INTEGER NOT NULL DEFAULT 1,
        updatedAt TEXT NOT NULL
      );`,
    ],
  },
];

export const runMigrations = async (db: SQLiteDatabase): Promise<void> => {
  await db.executeSql('PRAGMA foreign_keys = ON;');
  await db.executeSql(
    `CREATE TABLE IF NOT EXISTS SchemaMigrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      appliedAt TEXT NOT NULL
    );`,
  );

  const [res] = await db.executeSql(
    'SELECT COALESCE(MAX(version), 0) AS currentVersion FROM SchemaMigrations;',
  );
  const currentVersion: number = res.rows.item(0).currentVersion ?? 0;

  for (const migration of MIGRATIONS) {
    if (migration.version > currentVersion) {
      await db.transaction(tx => {
        for (const stmt of migration.statements) {
          tx.executeSql(stmt);
        }
        tx.executeSql(
          'INSERT INTO SchemaMigrations (version, name, appliedAt) VALUES (?, ?, ?);',
          [migration.version, migration.name, new Date().toISOString()],
        );
      });
    }
  }
};
