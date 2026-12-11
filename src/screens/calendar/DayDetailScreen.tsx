import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppTheme} from '../../theme/ThemeContext';
import {useAppState} from '../../hooks/AppStateContext';
import {RootStackParamList} from '../../navigation/types';
import {EXERCISE_MAP} from '../../data/exercises';
import {getPhaseForDay} from '../../constants/phases';
import {PrimaryButton} from '../../components/PrimaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'DayDetail'>;

export const DayDetailScreen: React.FC<Props> = ({route, navigation}) => {
  const {dayNumber} = route.params;
  const {theme} = useAppTheme();
  const {dailyWorkouts, dailyProgress} = useAppState();

  const workout = dailyWorkouts.find(w => w.dayNumber === dayNumber);
  const progress = dailyProgress.find(p => p.dayNumber === dayNumber);
  const phase = getPhaseForDay(dayNumber);

  if (!workout) {
    return null;
  }

  return (
    <SafeAreaView style={[styles.safe, {backgroundColor: theme.colors.background}]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View
          style={[
            styles.headerCard,
            {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
          ]}>
          <Text style={[styles.phaseLabel, {color: theme.colors.primary}]}>
            GÜN {workout.dayNumber} • {phase.title.toUpperCase()}
          </Text>
          <Text style={[styles.title, {color: theme.colors.text}]}>
            {workout.title}
          </Text>
          <Text style={[styles.subtitle, {color: theme.colors.textSecondary}]}>
            {workout.subtitle}
          </Text>
          <Text style={[styles.meta, {color: theme.colors.textSecondary}]}>
            Odak: {workout.focusArea} • ~{workout.estimatedMinutes} dakika •{' '}
            {progress?.status === 'completed' ? 'Tamamlandı ✓' : 'Tamamlanmadı'}
          </Text>
        </View>

        <Text style={[styles.sectionTitle, {color: theme.colors.text}]}>
          Egzersiz Planı ({workout.exercises.length} Hareket)
        </Text>

        {workout.exercises.map((item, idx) => {
          const ex = EXERCISE_MAP[item.exerciseId];
          if (!ex) {
            return null;
          }
          const target =
            ex.mode === 'timed'
              ? `${item.targetDurationSec} sn`
              : `${item.targetReps} tekrar`;
          return (
            <TouchableOpacity
              key={`${item.exerciseId}-${idx}`}
              onPress={() =>
                navigation.navigate('ExerciseDetail', {exerciseId: ex.id})
              }
              style={[
                styles.exCard,
                {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
              ]}>
              <View style={{flex: 1}}>
                <Text style={[styles.exName, {color: theme.colors.text}]}>
                  {idx + 1}. {ex.name}
                </Text>
                <Text style={[styles.exMeta, {color: theme.colors.textSecondary}]}>
                  {ex.muscleGroupLabel} • Dinlenme: {item.restSec} sn
                </Text>
              </View>
              <Text style={[styles.exTarget, {color: theme.colors.primary}]}>
                {target}
              </Text>
            </TouchableOpacity>
          );
        })}

        <PrimaryButton
          title={
            progress?.status === 'completed'
              ? 'Bu Günü Tekrar Çalış'
              : 'Bu Günün Antrenmanını Başlat'
          }
          onPress={() =>
            navigation.navigate('WorkoutSession', {dayNumber: workout.dayNumber})
          }
          style={styles.cta}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1},
  scroll: {padding: 16, paddingBottom: 32, gap: 12},
  headerCard: {borderRadius: 18, borderWidth: 1, padding: 16},
  phaseLabel: {fontSize: 11, fontWeight: '800', letterSpacing: 0.6},
  title: {fontSize: 22, fontWeight: '800', marginTop: 6},
  subtitle: {fontSize: 14, lineHeight: 20, marginTop: 4},
  meta: {fontSize: 12, fontWeight: '600', marginTop: 10},
  sectionTitle: {fontSize: 16, fontWeight: '800', marginTop: 4},
  exCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exName: {fontSize: 15, fontWeight: '700'},
  exMeta: {fontSize: 12, marginTop: 3},
  exTarget: {fontSize: 14, fontWeight: '800'},
  cta: {marginTop: 10},
});
