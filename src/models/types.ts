export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';

export type WorkoutPreference =
  | 'balanced_core'
  | 'fat_burn_conditioning'
  | 'strength_endurance'
  | 'mobility_recovery';

export type EquipmentStatus = 'none' | 'mat' | 'mat_light';

export type MuscleGroup =
  | 'upper_abs'
  | 'lower_abs'
  | 'obliques'
  | 'deep_core'
  | 'full_core'
  | 'mobility_recovery';

export type ExerciseMode = 'timed' | 'reps';

export type ThemeMode = 'light' | 'dark';

export type NotificationSoundKey = 'default' | 'soft_chime' | 'energetic' | 'silent';

export interface UserProfile {
  id: number;
  fitnessLevel: FitnessLevel;
  dailyDurationMinutes: number;
  workoutPreference: WorkoutPreference;
  equipmentStatus: EquipmentStatus;
  onboardingCompleted: boolean;
  safetyAcceptedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProgramSettings {
  id: number;
  startDate: string; // YYYY-MM-DD (local)
  currentDay: number; // 1..100
  isPaused: boolean;
  pausedAt: string | null;
  totalPausedDays: number;
  updatedAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  englishName: string;
  description: string;
  instructions: string[];
  muscleGroup: MuscleGroup;
  muscleGroupLabel: string;
  difficulty: FitnessLevel;
  mode: ExerciseMode;
  defaultDurationSec: number; // for timed or estimated time
  defaultReps: number; // for reps mode
  restSec: number;
  equipmentRequired: 'none' | 'mat';
  animationKey: string;
  commonMistakes: string[];
  simplifiedAlternative: {
    name: string;
    description: string;
  };
}

export interface WorkoutExerciseItem {
  id?: number;
  dayNumber: number;
  exerciseId: string;
  orderIndex: number;
  targetDurationSec: number;
  targetReps: number;
  restSec: number;
  sets: number;
}

export interface DailyWorkout {
  dayNumber: number;
  phase: 1 | 2 | 3 | 4 | 5;
  title: string;
  subtitle: string;
  focusArea: string;
  isRestDay: boolean;
  estimatedMinutes: number;
  exercises: WorkoutExerciseItem[];
}

export interface DailyProgressEntry {
  dayNumber: number;
  status: 'pending' | 'in_progress' | 'completed';
  completedExercisesCount: number;
  totalExercisesCount: number;
  durationSeconds: number;
  completedDate: string | null; // YYYY-MM-DD local
  updatedAt: string;
}

export interface WorkoutHistoryEntry {
  id?: number;
  dayNumber: number;
  date: string; // YYYY-MM-DD local
  durationSeconds: number;
  completedExercises: number;
  totalExercises: number;
  isPartial: boolean;
  difficultyUsed: FitnessLevel;
  completedAt: string; // ISO timestamp
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  targetDays: number;
  iconKey: string;
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface NotificationSettings {
  id: number;
  enabled: boolean;
  hour: number;
  minute: number;
  daysMask: number; // 7-bit bitmask: bit 0=Mon .. bit 6=Sun (default 127 = all days)
  restDayEnabled: boolean;
  soundKey: NotificationSoundKey;
  permissionAsked: boolean;
  updatedAt: string;
}

export interface AppSettings {
  id: number;
  theme: ThemeMode;
  soundEffectsEnabled: boolean;
  vibrationEnabled: boolean;
  updatedAt: string;
}

export interface ProgressStats {
  completedDaysCount: number;
  remainingDaysCount: number;
  completionPercent: number;
  totalCompletedExercises: number;
  totalDurationSeconds: number;
  weeklyCompletedCount: number;
  weeklySuccessPercent: number;
  monthlyCompletedCount: number;
  monthlySuccessPercent: number;
  longestStreak: number;
  currentStreak: number;
}

export interface WidgetSummaryPayload {
  currentDay: number;
  totalDays: number;
  completedDays: number;
  completionPercent: number;
  todayTitle: string;
  todayDurationMin: number;
  isRestDay: boolean;
  isTodayCompleted: boolean;
  todayExercises: string[];
  streakDays: number;
  updatedAt: string;
}

export interface ExportBackupPayload {
  schemaVersion: number;
  appName: string;
  exportedAt: string;
  userProfile: UserProfile;
  programSettings: ProgramSettings;
  dailyProgress: DailyProgressEntry[];
  workoutHistory: WorkoutHistoryEntry[];
  achievements: Achievement[];
  notificationSettings: NotificationSettings;
  appSettings: AppSettings;
}
