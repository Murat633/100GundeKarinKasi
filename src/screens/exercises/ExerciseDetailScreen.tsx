import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppTheme} from '../../theme/ThemeContext';
import {BrandColors} from '../../theme/colors';
import {RootStackParamList} from '../../navigation/types';
import {EXERCISE_MAP} from '../../data/exercises';
import {ExerciseLottiePlayer} from '../../components/ExerciseLottiePlayer';

type Props = NativeStackScreenProps<RootStackParamList, 'ExerciseDetail'>;

export const ExerciseDetailScreen: React.FC<Props> = ({route}) => {
  const {exerciseId} = route.params;
  const {theme} = useAppTheme();
  const exercise = EXERCISE_MAP[exerciseId];

  if (!exercise) {
    return null;
  }

  return (
    <SafeAreaView style={[styles.safe, {backgroundColor: theme.colors.background}]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ExerciseLottiePlayer animationKey={exercise.animationKey} height={220} />

        <View
          style={[
            styles.card,
            {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
          ]}>
          <Text style={[styles.muscleLabel, {color: theme.colors.primary}]}>
            {exercise.muscleGroupLabel.toUpperCase()} •{' '}
            {exercise.equipmentRequired === 'none' ? 'EKİPMANSIZ' : 'MAT'}
          </Text>
          <Text style={[styles.title, {color: theme.colors.text}]}>
            {exercise.name}
          </Text>
          <Text style={[styles.desc, {color: theme.colors.textSecondary}]}>
            {exercise.description}
          </Text>

          <View style={styles.pillRow}>
            <View style={[styles.pill, {backgroundColor: theme.colors.cardElevated}]}>
              <Text style={[styles.pillText, {color: theme.colors.text}]}>
                {exercise.mode === 'timed'
                  ? `Süre: ${exercise.defaultDurationSec} sn`
                  : `Tekrar: ${exercise.defaultReps}`}
              </Text>
            </View>
            <View style={[styles.pill, {backgroundColor: theme.colors.cardElevated}]}>
              <Text style={[styles.pillText, {color: theme.colors.text}]}>
                Dinlenme: {exercise.restSec} sn
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.card,
            {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
          ]}>
          <Text style={[styles.sectionTitle, {color: theme.colors.text}]}>
            Doğru Uygulama Talimatları
          </Text>
          {exercise.instructions.map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>{i + 1}</Text>
              </View>
              <Text style={[styles.stepText, {color: theme.colors.textSecondary}]}>
                {step}
              </Text>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.card,
            {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
          ]}>
          <Text style={[styles.sectionTitle, {color: BrandColors.orange}]}>
            Yaygın Yapılan Hatalar
          </Text>
          {exercise.commonMistakes.map((mistake, i) => (
            <Text key={i} style={[styles.bulletText, {color: theme.colors.textSecondary}]}>
              • {mistake}
            </Text>
          ))}
        </View>

        <View
          style={[
            styles.card,
            {backgroundColor: theme.colors.cardElevated, borderColor: theme.colors.border},
          ]}>
          <Text style={[styles.sectionTitle, {color: theme.colors.text}]}>
            Kolaylaştırılmış Alternatif
          </Text>
          <Text style={[styles.altName, {color: theme.colors.primary}]}>
            {exercise.simplifiedAlternative.name}
          </Text>
          <Text style={[styles.bulletText, {color: theme.colors.textSecondary}]}>
            {exercise.simplifiedAlternative.description}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1},
  scroll: {padding: 16, paddingBottom: 32, gap: 14},
  card: {borderRadius: 18, borderWidth: 1, padding: 16, gap: 8},
  muscleLabel: {fontSize: 11, fontWeight: '800', letterSpacing: 0.6},
  title: {fontSize: 22, fontWeight: '800'},
  desc: {fontSize: 14, lineHeight: 21},
  pillRow: {flexDirection: 'row', gap: 10, marginTop: 4},
  pill: {borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6},
  pillText: {fontSize: 12, fontWeight: '700'},
  sectionTitle: {fontSize: 16, fontWeight: '800', marginBottom: 4},
  stepRow: {flexDirection: 'row', gap: 10, alignItems: 'flex-start'},
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: BrandColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepBadgeText: {color: BrandColors.energy, fontSize: 12, fontWeight: '800'},
  stepText: {flex: 1, fontSize: 14, lineHeight: 20},
  bulletText: {fontSize: 14, lineHeight: 20},
  altName: {fontSize: 15, fontWeight: '700'},
});
