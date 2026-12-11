import {
  DailyProgressEntry,
  DailyWorkout,
  ProgressStats,
  WidgetSummaryPayload,
  WorkoutHistoryEntry,
} from '../models/types';
import {EXERCISE_MAP} from '../data/exercises';
import {
  addDaysLocal,
  diffDaysLocal,
  getLocalDateString,
  getMondayOfCurrentWeek,
} from '../utils/dateUtils';

export const computeProgressStats = (
  dailyProgress: DailyProgressEntry[],
  history: WorkoutHistoryEntry[],
  todayDateStr: string = getLocalDateString(),
): ProgressStats => {
  const completedEntries = dailyProgress.filter(d => d.status === 'completed');
  const completedDaysCount = completedEntries.length;
  const remainingDaysCount = Math.max(0, 100 - completedDaysCount);
  const completionPercent = Math.min(100, Math.round((completedDaysCount / 100) * 100));

  const totalCompletedExercises = history.reduce(
    (sum, h) => sum + (h.completedExercises || 0),
    0,
  );
  const totalDurationSeconds = history.reduce(
    (sum, h) => sum + (h.durationSeconds || 0),
    0,
  );

  // Unique local dates where user completed at least one workout (or partial session >= 1 exercise)
  const activeDatesSet = new Set(
    completedEntries
      .map(d => d.completedDate)
      .filter((d): d is string => Boolean(d)),
  );
  for (const h of history) {
    if (!h.isPartial && h.date) {
      activeDatesSet.add(h.date);
    }
  }

  // Weekly stats (Monday..Sunday of current week)
  const monday = getMondayOfCurrentWeek(todayDateStr);
  let weeklyCompletedCount = 0;
  for (let i = 0; i < 7; i++) {
    const dStr = addDaysLocal(monday, i);
    if (activeDatesSet.has(dStr)) {
      weeklyCompletedCount++;
    }
  }
  const weeklySuccessPercent = Math.min(100, Math.round((weeklyCompletedCount / 7) * 100));

  // Monthly stats (last 30 days)
  let monthlyCompletedCount = 0;
  for (let i = 0; i < 30; i++) {
    const dStr = addDaysLocal(todayDateStr, -i);
    if (activeDatesSet.has(dStr)) {
      monthlyCompletedCount++;
    }
  }
  const monthlySuccessPercent = Math.min(100, Math.round((monthlyCompletedCount / 30) * 100));

  // Longest & current streak (never punishes missed days, purely counts consecutive active days)
  const sortedDates = Array.from(activeDatesSet).sort();
  let longestStreak = 0;
  let running = 0;
  for (let i = 0; i < sortedDates.length; i++) {
    if (i === 0) {
      running = 1;
    } else {
      const diff = diffDaysLocal(sortedDates[i - 1], sortedDates[i]);
      running = diff === 1 ? running + 1 : 1;
    }
    if (running > longestStreak) {
      longestStreak = running;
    }
  }

  let currentStreak = 0;
  if (activeDatesSet.has(todayDateStr)) {
    let cursor = todayDateStr;
    while (activeDatesSet.has(cursor)) {
      currentStreak++;
      cursor = addDaysLocal(cursor, -1);
    }
  } else {
    const yesterday = addDaysLocal(todayDateStr, -1);
    if (activeDatesSet.has(yesterday)) {
      let cursor = yesterday;
      while (activeDatesSet.has(cursor)) {
        currentStreak++;
        cursor = addDaysLocal(cursor, -1);
      }
    }
  }

  return {
    completedDaysCount,
    remainingDaysCount,
    completionPercent,
    totalCompletedExercises,
    totalDurationSeconds,
    weeklyCompletedCount,
    weeklySuccessPercent,
    monthlyCompletedCount,
    monthlySuccessPercent,
    longestStreak,
    currentStreak,
  };
};

export const buildWidgetSummary = (
  currentDay: number,
  todayWorkout: DailyWorkout,
  isTodayCompleted: boolean,
  stats: ProgressStats,
): WidgetSummaryPayload => {
  const exerciseNames = todayWorkout.exercises
    .slice(0, 4)
    .map(item => EXERCISE_MAP[item.exerciseId]?.name ?? item.exerciseId);

  return {
    currentDay,
    totalDays: 100,
    completedDays: stats.completedDaysCount,
    completionPercent: stats.completionPercent,
    todayTitle: todayWorkout.title,
    todayDurationMin: todayWorkout.estimatedMinutes,
    isRestDay: todayWorkout.isRestDay,
    isTodayCompleted,
    todayExercises: exerciseNames,
    streakDays: stats.currentStreak,
    updatedAt: new Date().toISOString(),
  };
};
