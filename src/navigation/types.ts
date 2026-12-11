import {NavigatorScreenParams} from '@react-navigation/native';
import {
  EquipmentStatus,
  FitnessLevel,
  WorkoutPreference,
} from '../models/types';

export type OnboardingStackParamList = {
  Welcome: undefined;
  ProfileSetup: undefined;
  SafetyDisclaimer: {
    fitnessLevel: FitnessLevel;
    dailyDurationMinutes: number;
    workoutPreference: WorkoutPreference;
    equipmentStatus: EquipmentStatus;
    startDate: string;
    reminderEnabled: boolean;
    reminderHour: number;
    reminderMinute: number;
  };
};

export type MainTabParamList = {
  HomeTab: undefined;
  ProgramTab: undefined;
  ExercisesTab: undefined;
  ProgressTab: undefined;
  SettingsTab: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  WorkoutSession: {dayNumber: number};
  ExerciseDetail: {exerciseId: string};
  DayDetail: {dayNumber: number};
};
