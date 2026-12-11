import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppTheme} from '../../theme/ThemeContext';
import {BrandColors} from '../../theme/colors';
import {useAppState} from '../../hooks/AppStateContext';
import {CircularProgressChart} from '../../components/CircularProgressChart';
import {PrimaryButton} from '../../components/PrimaryButton';
import {BadgeIconSvg} from '../../components/BadgeIconSvg';
import {getDailyMotivation, getPhaseForDay} from '../../constants/phases';
import {EXERCISE_MAP} from '../../data/exercises';
import {RootStackParamList} from '../../navigation/types';
import {addDaysLocal, getLocalDateString, getMondayOfCurrentWeek} from '../../utils/dateUtils';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const WEEK_LABELS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export const HomeScreen: React.FC = () => {
  const {theme} = useAppTheme();
  const navigation = useNavigation<Nav>();
  const {
    programSettings,
    todayWorkout,
    isTodayCompleted,
    stats,
    achievements,
    dailyProgress,
    workoutHistory,
    togglePauseProgram,
  } = useAppState();

  const currentDay = programSettings?.currentDay ?? 1;
  const phaseInfo = getPhaseForDay(currentDay);
  const motivation = getDailyMotivation(currentDay);

  // Latest earned badge & next target
  const unlockedBadges = achievements.filter(a => a.unlocked);
  const latestBadge =
    unlockedBadges.length > 0 ? unlockedBadges[unlockedBadges.length - 1] : null;
  const nextBadge = achievements.find(a => !a.unlocked) ?? null;

  // Weekly strip active dates
  const todayStr = getLocalDateString();
  const mondayStr = getMondayOfCurrentWeek(todayStr);
  const activeDates = new Set([
    ...dailyProgress
      .filter(d => d.status === 'completed' && d.completedDate)
      .map(d => d.completedDate as string),
    ...workoutHistory.filter(h => !h.isPartial).map(h => h.date),
  ]);

  return (
    <SafeAreaView style={[styles.safe, {backgroundColor: theme.colors.background}]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{flex: 1}}>
            <Text style={[styles.greeting, {color: theme.colors.text}]}>
              Merhaba, Güçlenmeye Hazır mısın?
            </Text>
            <Text style={[styles.subGreeting, {color: theme.colors.textSecondary}]}>
              {phaseInfo.shortTitle} • {phaseInfo.title}
            </Text>
          </View>
          <View style={[styles.streakPill, {backgroundColor: BrandColors.primary}]}>
            <Text style={styles.streakText}>{stats.currentStreak} Gün Seri</Text>
          </View>
        </View>

        {/* Paused Banner */}
        {programSettings?.isPaused && (
          <View
            style={[
              styles.pausedBanner,
              {backgroundColor: '#FFF3EB', borderColor: BrandColors.orange},
            ]}>
            <View style={{flex: 1}}>
              <Text style={styles.pausedTitle}>Program Duraklatıldı</Text>
              <Text style={styles.pausedSub}>
                İstediğin zaman kaldığın günden devam edebilirsin.
              </Text>
            </View>
            <TouchableOpacity
              onPress={togglePauseProgram}
              style={styles.resumeChip}>
              <Text style={styles.resumeChipText}>Devam Et</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Circular Progress */}
        <View
          style={[
            styles.card,
            {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
          ]}>
          <CircularProgressChart
            currentDay={currentDay}
            completedDays={stats.completedDaysCount}
            completionPercent={stats.completionPercent}
            motivationText={motivation}
          />

          <View style={[styles.metricsRow, {borderTopColor: theme.colors.border}]}>
            <View style={styles.metricItem}>
              <Text style={[styles.metricValue, {color: theme.colors.text}]}>
                {stats.completedDaysCount}
              </Text>
              <Text style={[styles.metricLabel, {color: theme.colors.textSecondary}]}>
                Tamamlanan
              </Text>
            </View>
            <View style={[styles.metricDivider, {backgroundColor: theme.colors.border}]} />
            <View style={styles.metricItem}>
              <Text style={[styles.metricValue, {color: theme.colors.text}]}>
                {stats.remainingDaysCount}
              </Text>
              <Text style={[styles.metricLabel, {color: theme.colors.textSecondary}]}>
                Kalan Gün
              </Text>
            </View>
            <View style={[styles.metricDivider, {backgroundColor: theme.colors.border}]} />
            <View style={styles.metricItem}>
              <Text style={[styles.metricValue, {color: theme.colors.text}]}>
                {todayWorkout?.estimatedMinutes ?? 10} dk
              </Text>
              <Text style={[styles.metricLabel, {color: theme.colors.textSecondary}]}>
                Bugünkü Süre
              </Text>
            </View>
          </View>
        </View>

        {/* Strong Visual Today's Workout Card */}
        {todayWorkout && (
          <View
            style={[
              styles.workoutHeroCard,
              {
                backgroundColor: BrandColors.primary,
              },
            ]}>
            <View style={styles.workoutHeroTop}>
              <View
                style={[
                  styles.dayTag,
                  {
                    backgroundColor: todayWorkout.isRestDay
                      ? BrandColors.orange
                      : BrandColors.energy,
                  },
                ]}>
                <Text style={styles.dayTagText}>
                  {todayWorkout.isRestDay
                    ? `GÜN ${todayWorkout.dayNumber} • TOPARLANMA`
                    : `GÜN ${todayWorkout.dayNumber} • ANTRENMAN`}
                </Text>
              </View>
              <Text style={styles.heroDuration}>
                ~{todayWorkout.estimatedMinutes} dk • {todayWorkout.exercises.length} hareket
              </Text>
            </View>

            <Text style={styles.heroTitle}>{todayWorkout.title}</Text>
            <Text style={styles.heroSubtitle}>{todayWorkout.subtitle}</Text>

            <PrimaryButton
              title={
                isTodayCompleted
                  ? 'Bugünkü Antrenmanı Tekrar Yap'
                  : todayWorkout.isRestDay
                  ? 'Toparlanma Seansını Başlat'
                  : 'Bugünkü Antrenmana Başla'
              }
              onPress={() =>
                navigation.navigate('WorkoutSession', {
                  dayNumber: todayWorkout.dayNumber,
                })
              }
              style={styles.heroCta}
            />
          </View>
        )}

        {/* Today's Exercises Summary */}
        {todayWorkout && (
          <View
            style={[
              styles.card,
              {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
            ]}>
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionTitle, {color: theme.colors.text}]}>
                Bugünkü Hareketler
              </Text>
              <Text style={[styles.sectionMeta, {color: theme.colors.textSecondary}]}>
                {todayWorkout.focusArea}
              </Text>
            </View>

            {todayWorkout.exercises.map((item, idx) => {
              const ex = EXERCISE_MAP[item.exerciseId];
              if (!ex) {
                return null;
              }
              const targetLabel =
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
                    styles.exerciseRow,
                    idx < todayWorkout.exercises.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: theme.colors.border,
                    },
                  ]}>
                  <View
                    style={[
                      styles.indexCircle,
                      {backgroundColor: theme.colors.cardElevated},
                    ]}>
                    <Text style={[styles.indexText, {color: theme.colors.text}]}>
                      {idx + 1}
                    </Text>
                  </View>
                  <View style={{flex: 1}}>
                    <Text style={[styles.exName, {color: theme.colors.text}]}>
                      {ex.name}
                    </Text>
                    <Text style={[styles.exMuscle, {color: theme.colors.textSecondary}]}>
                      {ex.muscleGroupLabel}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.targetBadge,
                      {backgroundColor: theme.colors.cardElevated},
                    ]}>
                    <Text style={[styles.targetText, {color: theme.colors.text}]}>
                      {targetLabel}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Weekly Progress */}
        <View
          style={[
            styles.card,
            {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
          ]}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, {color: theme.colors.text}]}>
              Haftalık İlerleme
            </Text>
            <Text style={[styles.sectionMeta, {color: theme.colors.textSecondary}]}>
              {stats.weeklyCompletedCount} / 7 gün
            </Text>
          </View>
          <View style={styles.weekStrip}>
            {WEEK_LABELS.map((label, idx) => {
              const dayDate = addDaysLocal(mondayStr, idx);
              const done = activeDates.has(dayDate);
              const isToday = dayDate === todayStr;
              return (
                <View key={label} style={styles.weekDayCol}>
                  <View
                    style={[
                      styles.weekDot,
                      {
                        backgroundColor: done
                          ? BrandColors.energy
                          : theme.colors.cardElevated,
                        borderColor: isToday
                          ? BrandColors.orange
                          : theme.colors.border,
                        borderWidth: isToday ? 2 : 1,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.weekDotText,
                        {
                          color: done
                            ? BrandColors.lightText
                            : theme.colors.textMuted,
                        },
                      ]}>
                      {done ? '✓' : idx + 1}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.weekLabel,
                      {
                        color: isToday
                          ? theme.colors.text
                          : theme.colors.textSecondary,
                        fontWeight: isToday ? '800' : '600',
                      },
                    ]}>
                    {label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Latest Badge & Next Target */}
        <View
          style={[
            styles.card,
            {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
          ]}>
          <Text style={[styles.sectionTitle, {color: theme.colors.text, marginBottom: 12}]}>
            Rozetler & Sıradaki Hedef
          </Text>
          <View style={styles.badgePairRow}>
            <View style={styles.badgeBox}>
              <BadgeIconSvg
                iconKey={latestBadge?.iconKey ?? 'spark'}
                unlocked={Boolean(latestBadge)}
                size={44}
              />
              <View style={{flex: 1}}>
                <Text style={[styles.badgeCaption, {color: theme.colors.textSecondary}]}>
                  Son Kazanılan
                </Text>
                <Text style={[styles.badgeName, {color: theme.colors.text}]}>
                  {latestBadge ? latestBadge.title : 'Henüz rozet yok'}
                </Text>
              </View>
            </View>
            <View style={styles.badgeBox}>
              <BadgeIconSvg
                iconKey={nextBadge?.iconKey ?? 'trophy'}
                unlocked={false}
                size={44}
              />
              <View style={{flex: 1}}>
                <Text style={[styles.badgeCaption, {color: theme.colors.textSecondary}]}>
                  Sıradaki Hedef
                </Text>
                <Text style={[styles.badgeName, {color: theme.colors.text}]}>
                  {nextBadge
                    ? `${nextBadge.title} (${nextBadge.targetDays}. gün)`
                    : 'Tüm rozetler tamamlandı!'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1},
  scroll: {padding: 16, paddingBottom: 28, gap: 14},
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  greeting: {fontSize: 20, fontWeight: '800'},
  subGreeting: {fontSize: 13, fontWeight: '600', marginTop: 2},
  streakPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  streakText: {color: BrandColors.energy, fontSize: 12, fontWeight: '800'},
  pausedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  pausedTitle: {color: '#8C3315', fontSize: 14, fontWeight: '800'},
  pausedSub: {color: '#8C3315', fontSize: 12, marginTop: 2},
  resumeChip: {
    backgroundColor: BrandColors.orange,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  resumeChipText: {color: '#17231D', fontSize: 12, fontWeight: '800'},
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  metricItem: {flex: 1, alignItems: 'center'},
  metricValue: {fontSize: 18, fontWeight: '800'},
  metricLabel: {fontSize: 12, marginTop: 2},
  metricDivider: {width: 1, height: 28},
  workoutHeroCard: {
    borderRadius: 22,
    padding: 18,
  },
  workoutHeroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  dayTagText: {
    color: '#17231D',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  heroDuration: {
    color: '#D5E2DA',
    fontSize: 12,
    fontWeight: '600',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    marginTop: 12,
  },
  heroSubtitle: {
    color: '#D5E2DA',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
    marginBottom: 16,
  },
  heroCta: {
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {fontSize: 16, fontWeight: '800'},
  sectionMeta: {fontSize: 12, fontWeight: '600'},
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 12,
  },
  indexCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexText: {fontSize: 13, fontWeight: '800'},
  exName: {fontSize: 15, fontWeight: '700'},
  exMuscle: {fontSize: 12, marginTop: 2},
  targetBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  targetText: {fontSize: 12, fontWeight: '700'},
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  weekDayCol: {alignItems: 'center', gap: 6},
  weekDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDotText: {fontSize: 13, fontWeight: '800'},
  weekLabel: {fontSize: 11},
  badgePairRow: {gap: 12},
  badgeBox: {flexDirection: 'row', alignItems: 'center', gap: 12},
  badgeCaption: {fontSize: 11, fontWeight: '600'},
  badgeName: {fontSize: 14, fontWeight: '700', marginTop: 2},
});
