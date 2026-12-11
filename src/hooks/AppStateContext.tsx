import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  Achievement,
  AppSettings,
  DailyProgressEntry,
  DailyWorkout,
  EquipmentStatus,
  Exercise,
  FitnessLevel,
  NotificationSettings,
  ProgramSettings,
  ProgressStats,
  ThemeMode,
  UserProfile,
  WorkoutHistoryEntry,
  WorkoutPreference,
} from '../models/types';
import {databaseService} from '../database/databaseService';
import {buildWidgetSummary, computeProgressStats} from '../services/progressService';
import {nativeBridge} from '../services/nativeBridge';
import {ThemeProvider} from '../theme/ThemeContext';
import {mmkvPrefs} from '../storage/mmkvStorage';

interface AppStateContextValue {
  loading: boolean;
  userProfile: UserProfile | null;
  programSettings: ProgramSettings | null;
  appSettings: AppSettings | null;
  notificationSettings: NotificationSettings | null;
  exercises: Exercise[];
  dailyWorkouts: DailyWorkout[];
  dailyProgress: DailyProgressEntry[];
  workoutHistory: WorkoutHistoryEntry[];
  achievements: Achievement[];
  stats: ProgressStats;
  todayWorkout: DailyWorkout | null;
  isTodayCompleted: boolean;
  refreshAll: () => Promise<void>;
  completeOnboarding: (params: {
    fitnessLevel: FitnessLevel;
    dailyDurationMinutes: number;
    workoutPreference: WorkoutPreference;
    equipmentStatus: EquipmentStatus;
    startDate: string;
    reminderEnabled: boolean;
    reminderHour: number;
    reminderMinute: number;
  }) => Promise<void>;
  recordWorkout: (params: {
    dayNumber: number;
    completedExercises: number;
    totalExercises: number;
    durationSeconds: number;
    isPartial: boolean;
  }) => Promise<Achievement[]>;
  updateTheme: (theme: ThemeMode) => Promise<void>;
  updateLevelAndDuration: (
    level: FitnessLevel,
    durationMinutes: number,
  ) => Promise<void>;
  updateNotifications: (
    partial: Partial<Omit<NotificationSettings, 'id' | 'updatedAt'>>,
  ) => Promise<void>;
  togglePauseProgram: () => Promise<void>;
  restartProgram: () => Promise<void>;
  deleteAllData: () => Promise<void>;
}

const DEFAULT_STATS: ProgressStats = {
  completedDaysCount: 0,
  remainingDaysCount: 100,
  completionPercent: 0,
  totalCompletedExercises: 0,
  totalDurationSeconds: 0,
  weeklyCompletedCount: 0,
  weeklySuccessPercent: 0,
  monthlyCompletedCount: 0,
  monthlySuccessPercent: 0,
  longestStreak: 0,
  currentStreak: 0,
};

const AppStateContext = createContext<AppStateContextValue>({
  loading: true,
  userProfile: null,
  programSettings: null,
  appSettings: null,
  notificationSettings: null,
  exercises: [],
  dailyWorkouts: [],
  dailyProgress: [],
  workoutHistory: [],
  achievements: [],
  stats: DEFAULT_STATS,
  todayWorkout: null,
  isTodayCompleted: false,
  refreshAll: async () => {},
  completeOnboarding: async () => {},
  recordWorkout: async () => [],
  updateTheme: async () => {},
  updateLevelAndDuration: async () => {},
  updateNotifications: async () => {},
  togglePauseProgram: async () => {},
  restartProgram: async () => {},
  deleteAllData: async () => {},
});

export const AppStateProvider: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [programSettings, setProgramSettings] =
    useState<ProgramSettings | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings | null>(null);
  const [notificationSettings, setNotificationSettings] =
    useState<NotificationSettings | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [dailyWorkouts, setDailyWorkouts] = useState<DailyWorkout[]>([]);
  const [dailyProgress, setDailyProgress] = useState<DailyProgressEntry[]>([]);
  const [workoutHistory, setWorkoutHistory] = useState<WorkoutHistoryEntry[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  const syncNativeSystems = useCallback(
    async (
      prog: ProgramSettings,
      workouts: DailyWorkout[],
      progressList: DailyProgressEntry[],
      history: WorkoutHistoryEntry[],
      notif: NotificationSettings,
    ) => {
      const stats = computeProgressStats(progressList, history);
      const todayW =
        workouts.find(w => w.dayNumber === prog.currentDay) ?? workouts[0];
      if (!todayW) {
        return;
      }
      const todayProg = progressList.find(p => p.dayNumber === prog.currentDay);
      const isDone = todayProg?.status === 'completed';

      const widgetPayload = buildWidgetSummary(
        prog.currentDay,
        todayW,
        isDone,
        stats,
      );
      await nativeBridge.syncWidgets(widgetPayload);
      await nativeBridge.syncNotificationSchedule(notif, todayW.isRestDay);
    },
    [],
  );

  const refreshAll = useCallback(async () => {
    const [
      user,
      prog,
      appSet,
      notifSet,
      exList,
      workouts,
      progressList,
      history,
      achList,
    ] = await Promise.all([
      databaseService.getUserProfile(),
      databaseService.getProgramSettings(),
      databaseService.getAppSettings(),
      databaseService.getNotificationSettings(),
      databaseService.getAllExercises(),
      databaseService.getAllDailyWorkouts(),
      databaseService.getDailyProgressList(),
      databaseService.getWorkoutHistory(),
      databaseService.getAchievements(),
    ]);

    setUserProfile(user);
    setProgramSettings(prog);
    setAppSettings(appSet);
    setNotificationSettings(notifSet);
    setExercises(exList);
    setDailyWorkouts(workouts);
    setDailyProgress(progressList);
    setWorkoutHistory(history);
    setAchievements(achList);

    mmkvPrefs.setTheme(appSet.theme);
    mmkvPrefs.setOnboardingDone(user.onboardingCompleted);

    await syncNativeSystems(prog, workouts, progressList, history, notifSet);
  }, [syncNativeSystems]);

  useEffect(() => {
    let mounted = true;
    refreshAll()
      .catch(() => {})
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, [refreshAll]);

  const stats = useMemo(
    () => computeProgressStats(dailyProgress, workoutHistory),
    [dailyProgress, workoutHistory],
  );

  const todayWorkout = useMemo(() => {
    if (!programSettings || dailyWorkouts.length === 0) {
      return null;
    }
    return (
      dailyWorkouts.find(w => w.dayNumber === programSettings.currentDay) ??
      dailyWorkouts[0]
    );
  }, [programSettings, dailyWorkouts]);

  const isTodayCompleted = useMemo(() => {
    if (!programSettings) {
      return false;
    }
    return (
      dailyProgress.find(p => p.dayNumber === programSettings.currentDay)
        ?.status === 'completed'
    );
  }, [programSettings, dailyProgress]);

  const completeOnboarding = useCallback(
    async (params: {
      fitnessLevel: FitnessLevel;
      dailyDurationMinutes: number;
      workoutPreference: WorkoutPreference;
      equipmentStatus: EquipmentStatus;
      startDate: string;
      reminderEnabled: boolean;
      reminderHour: number;
      reminderMinute: number;
    }) => {
      await databaseService.completeOnboarding(params);
      await refreshAll();
    },
    [refreshAll],
  );

  const recordWorkout = useCallback(
    async (params: {
      dayNumber: number;
      completedExercises: number;
      totalExercises: number;
      durationSeconds: number;
      isPartial: boolean;
    }): Promise<Achievement[]> => {
      const level = userProfile?.fitnessLevel ?? 'beginner';
      const unlocked = await databaseService.recordWorkoutProgress({
        ...params,
        difficultyUsed: level,
      });
      await refreshAll();
      return unlocked;
    },
    [userProfile, refreshAll],
  );

  const updateTheme = useCallback(
    async (theme: ThemeMode) => {
      const updated = await databaseService.updateAppSettings({theme});
      setAppSettings(updated);
    },
    [],
  );

  const updateLevelAndDuration = useCallback(
    async (level: FitnessLevel, durationMinutes: number) => {
      await databaseService.updateDifficultyAndDuration(level, durationMinutes);
      await refreshAll();
    },
    [refreshAll],
  );

  const updateNotifications = useCallback(
    async (
      partial: Partial<Omit<NotificationSettings, 'id' | 'updatedAt'>>,
    ) => {
      const updated = await databaseService.updateNotificationSettings(partial);
      setNotificationSettings(updated);
      await nativeBridge.syncNotificationSchedule(
        updated,
        todayWorkout?.isRestDay ?? false,
      );
    },
    [todayWorkout],
  );

  const togglePauseProgram = useCallback(async () => {
    if (!programSettings) {
      return;
    }
    await databaseService.setProgramPaused(!programSettings.isPaused);
    await refreshAll();
  }, [programSettings, refreshAll]);

  const restartProgram = useCallback(async () => {
    await databaseService.restartProgram();
    await refreshAll();
  }, [refreshAll]);

  const deleteAllData = useCallback(async () => {
    await databaseService.deleteAllData();
    await nativeBridge.cancelNotifications();
    await refreshAll();
  }, [refreshAll]);

  const value = useMemo<AppStateContextValue>(
    () => ({
      loading,
      userProfile,
      programSettings,
      appSettings,
      notificationSettings,
      exercises,
      dailyWorkouts,
      dailyProgress,
      workoutHistory,
      achievements,
      stats,
      todayWorkout,
      isTodayCompleted,
      refreshAll,
      completeOnboarding,
      recordWorkout,
      updateTheme,
      updateLevelAndDuration,
      updateNotifications,
      togglePauseProgram,
      restartProgram,
      deleteAllData,
    }),
    [
      loading,
      userProfile,
      programSettings,
      appSettings,
      notificationSettings,
      exercises,
      dailyWorkouts,
      dailyProgress,
      workoutHistory,
      achievements,
      stats,
      todayWorkout,
      isTodayCompleted,
      refreshAll,
      completeOnboarding,
      recordWorkout,
      updateTheme,
      updateLevelAndDuration,
      updateNotifications,
      togglePauseProgram,
      restartProgram,
      deleteAllData,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>
      <ThemeProvider initialTheme={appSettings?.theme ?? mmkvPrefs.getTheme()}>
        {children}
      </ThemeProvider>
    </AppStateContext.Provider>
  );
};

export const useAppState = (): AppStateContextValue => useContext(AppStateContext);
