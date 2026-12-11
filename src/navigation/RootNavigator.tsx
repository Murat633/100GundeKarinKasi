import React from 'react';
import {ActivityIndicator, View} from 'react-native';
import {
  NavigationContainer,
  createNavigationContainerRef,
  useIsFocused,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Svg, {Circle, Path, Rect} from 'react-native-svg';
import {useAppState} from '../hooks/AppStateContext';
import {useAppTheme} from '../theme/ThemeContext';
import {BrandColors} from '../theme/colors';
import {AdBanner} from '../components/AdBanner';
import {
  MainTabParamList,
  OnboardingStackParamList,
  RootStackParamList,
} from './types';

import {WelcomeScreen} from '../screens/onboarding/WelcomeScreen';
import {ProfileSetupScreen} from '../screens/onboarding/ProfileSetupScreen';
import {SafetyDisclaimerScreen} from '../screens/onboarding/SafetyDisclaimerScreen';
import {HomeScreen} from '../screens/home/HomeScreen';
import {ProgramCalendarScreen} from '../screens/calendar/ProgramCalendarScreen';
import {DayDetailScreen} from '../screens/calendar/DayDetailScreen';
import {ExerciseLibraryScreen} from '../screens/exercises/ExerciseLibraryScreen';
import {ExerciseDetailScreen} from '../screens/exercises/ExerciseDetailScreen';
import {ProgressScreen} from '../screens/progress/ProgressScreen';
import {SettingsScreen} from '../screens/settings/SettingsScreen';
import {WorkoutSessionScreen} from '../screens/workout/WorkoutSessionScreen';

const OnboardingStack = createNativeStackNavigator<OnboardingStackParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

const TabIcon: React.FC<{name: keyof MainTabParamList; color: string}> = ({
  name,
  color,
}) => {
  switch (name) {
    case 'HomeTab':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 10.5L12 3L21 10.5V20C21 20.6 20.6 21 20 21H4C3.4 21 3 20.6 3 20V10.5Z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'ProgramTab':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Rect x={3} y={4} width={18} height={17} rx={3} stroke={color} strokeWidth={2} />
          <Path d="M8 2V6M16 2V6M3 10H21" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
    case 'ExercisesTab':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6 8V16M18 8V16M2 10V14M22 10V14M6 12H18"
            stroke={color}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'ProgressTab':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 20V14M10 20V9M16 20V12M22 20V5"
            stroke={color}
            strokeWidth={2.3}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'SettingsTab':
    default:
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={12} r={3.5} stroke={color} strokeWidth={2} />
          <Path
            d="M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7 7M17 17L19.1 19.1M19.1 4.9L17 7M7 17L4.9 19.1"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
      );
  }
};

const MainTabsNavigator: React.FC = () => {
  const {theme} = useAppTheme();
  const isFocused = useIsFocused();

  return (
    <View style={{flex: 1, backgroundColor: theme.colors.background}}>
      <AdBanner visible={isFocused} />
      <Tab.Navigator
        screenOptions={({route}) => ({
          headerShown: false,
          tabBarActiveTintColor: theme.isDark ? BrandColors.energy : BrandColors.primary,
          tabBarInactiveTintColor: theme.colors.textMuted,
          tabBarStyle: {
            backgroundColor: theme.colors.tabBar,
            borderTopColor: theme.colors.border,
            height: 62,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '700',
          },
          tabBarIcon: ({color}) => <TabIcon name={route.name} color={color} />,
        })}>
        <Tab.Screen name="HomeTab" component={HomeScreen} options={{title: 'Ana Sayfa'}} />
        <Tab.Screen name="ProgramTab" component={ProgramCalendarScreen} options={{title: 'Program'}} />
        <Tab.Screen name="ExercisesTab" component={ExerciseLibraryScreen} options={{title: 'Egzersizler'}} />
        <Tab.Screen name="ProgressTab" component={ProgressScreen} options={{title: 'İlerleme'}} />
        <Tab.Screen name="SettingsTab" component={SettingsScreen} options={{title: 'Ayarlar'}} />
      </Tab.Navigator>
    </View>
  );
};

export const RootNavigator: React.FC<{initialOpenScreen?: string}> = ({
  initialOpenScreen,
}) => {
  const {loading, userProfile, todayWorkout} = useAppState();
  const {theme} = useAppTheme();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <ActivityIndicator size="large" color={BrandColors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        if (
          userProfile?.onboardingCompleted &&
          initialOpenScreen === 'today_workout' &&
          todayWorkout &&
          navigationRef.isReady()
        ) {
          navigationRef.navigate('WorkoutSession', {
            dayNumber: todayWorkout.dayNumber,
          });
        }
      }}>
      {!userProfile?.onboardingCompleted ? (
        <OnboardingStack.Navigator screenOptions={{headerShown: false}}>
          <OnboardingStack.Screen name="Welcome" component={WelcomeScreen} />
          <OnboardingStack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
          <OnboardingStack.Screen
            name="SafetyDisclaimer"
            component={SafetyDisclaimerScreen}
          />
        </OnboardingStack.Navigator>
      ) : (
        <RootStack.Navigator
          screenOptions={{
            headerStyle: {backgroundColor: theme.colors.card},
            headerTintColor: theme.colors.text,
            headerShadowVisible: false,
          }}>
          <RootStack.Screen
            name="MainTabs"
            component={MainTabsNavigator}
            options={{headerShown: false}}
          />
          <RootStack.Screen
            name="WorkoutSession"
            component={WorkoutSessionScreen}
            options={{headerShown: false, presentation: 'fullScreenModal'}}
          />
          <RootStack.Screen
            name="ExerciseDetail"
            component={ExerciseDetailScreen}
            options={{title: 'Egzersiz Detayı'}}
          />
          <RootStack.Screen
            name="DayDetail"
            component={DayDetailScreen}
            options={{title: 'Gün Detayı'}}
          />
        </RootStack.Navigator>
      )}
    </NavigationContainer>
  );
};
