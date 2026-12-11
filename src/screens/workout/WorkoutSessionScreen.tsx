import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import LottieView from 'lottie-react-native';
import {RootStackParamList} from '../../navigation/types';
import {useAppState} from '../../hooks/AppStateContext';
import {EXERCISE_MAP} from '../../data/exercises';
import {BrandColors} from '../../theme/colors';
import {ExerciseLottiePlayer} from '../../components/ExerciseLottiePlayer';
import {CELEBRATION_ANIMATION} from '../../assets/animations';
import {Achievement} from '../../models/types';
import {formatSecondsMMSS} from '../../utils/dateUtils';
import {BadgeIconSvg} from '../../components/BadgeIconSvg';

type Props = NativeStackScreenProps<RootStackParamList, 'WorkoutSession'>;

type PhaseMode = 'exercise' | 'rest' | 'completed';

export const WorkoutSessionScreen: React.FC<Props> = ({route, navigation}) => {
  const {dayNumber} = route.params;
  const {dailyWorkouts, recordWorkout} = useAppState();

  const workout = useMemo(
    () => dailyWorkouts.find(w => w.dayNumber === dayNumber) ?? dailyWorkouts[0],
    [dailyWorkouts, dayNumber],
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [phaseMode, setPhaseMode] = useState<PhaseMode>('exercise');
  const [paused, setPaused] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    const first = workout?.exercises[0];
    return first ? first.targetDurationSec : 30;
  });
  const [elapsedTotalSec, setElapsedTotalSec] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [unlockedBadges, setUnlockedBadges] = useState<Achievement[]>([]);
  const [showTips, setShowTips] = useState(false);

  const hasSavedCompletion = useRef(false);

  const items = workout?.exercises ?? [];
  const currentItem = items[currentIndex];
  const currentExercise = currentItem ? EXERCISE_MAP[currentItem.exerciseId] : null;
  const nextItem = items[currentIndex + 1];
  const nextExercise = nextItem ? EXERCISE_MAP[nextItem.exerciseId] : null;

  // Main 1-second workout timer
  useEffect(() => {
    if (paused || phaseMode === 'completed') {
      return;
    }

    const timer = setInterval(() => {
      setElapsedTotalSec(prev => prev + 1);

      if (phaseMode === 'rest') {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            // Move to next exercise
            const nextIdx = currentIndex + 1;
            if (nextIdx < items.length) {
              setCurrentIndex(nextIdx);
              setPhaseMode('exercise');
              setShowTips(false);
              return items[nextIdx].targetDurationSec;
            }
            return 0;
          }
          return prev - 1;
        });
      } else if (phaseMode === 'exercise' && currentExercise?.mode === 'timed') {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            handleCompleteCurrentExercise();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, phaseMode, currentIndex, currentExercise?.id]);

  const finishSession = async (finalCompletedCount: number, isPartial: boolean) => {
    if (hasSavedCompletion.current) {
      return;
    }
    hasSavedCompletion.current = true;
    const unlocked = await recordWorkout({
      dayNumber: workout.dayNumber,
      completedExercises: finalCompletedCount,
      totalExercises: items.length,
      durationSeconds: Math.max(1, elapsedTotalSec),
      isPartial,
    });
    setUnlockedBadges(unlocked);
    if (!isPartial) {
      setPhaseMode('completed');
    } else {
      navigation.goBack();
    }
  };

  const handleCompleteCurrentExercise = () => {
    const newCompleted = Math.max(completedCount, currentIndex + 1);
    setCompletedCount(newCompleted);

    if (currentIndex + 1 >= items.length) {
      finishSession(items.length, false);
    } else {
      setPhaseMode('rest');
      setSecondsLeft(currentItem?.restSec ?? 15);
    }
  };

  const handleSkipRest = () => {
    const nextIdx = currentIndex + 1;
    if (nextIdx < items.length) {
      setCurrentIndex(nextIdx);
      setPhaseMode('exercise');
      setShowTips(false);
      setSecondsLeft(items[nextIdx].targetDurationSec);
    }
  };

  const handleFinishEarly = () => {
    Alert.alert(
      'Antrenmanı Bitir',
      'Şimdi çıkarsan şimdiye kadarki ilerlemen kaydedilecek. Çıkmak istiyor musun?',
      [
        {text: 'Devam Et', style: 'cancel'},
        {
          text: 'Kaydet ve Çık',
          style: 'destructive',
          onPress: () => finishSession(completedCount, true),
        },
      ],
    );
  };

  if (!workout || !currentExercise) {
    return null;
  }

  // Celebration Screen
  if (phaseMode === 'completed') {
    return (
      <SafeAreaView style={styles.darkSafe}>
        <StatusBar barStyle="light-content" backgroundColor={BrandColors.darkBg} />
        <ScrollView contentContainerStyle={styles.celebrationScroll}>
          <View style={styles.celebrationLottieBox}>
            <LottieView
              source={CELEBRATION_ANIMATION}
              autoPlay
              loop={false}
              style={styles.celebrationLottie}
            />
          </View>
          <Text style={styles.celebrationTag}>GÜN {workout.dayNumber} TAMAMLANDI</Text>
          <Text style={styles.celebrationTitle}>Harika İş Çıkardın!</Text>
          <Text style={styles.celebrationSub}>
            Her gün biraz daha güçlü. Bugünkü hedefini başarıyla tamamladın.
          </Text>

          <View style={styles.summaryCard}>
            <View style={styles.summaryCol}>
              <Text style={styles.summaryVal}>{formatSecondsMMSS(elapsedTotalSec)}</Text>
              <Text style={styles.summaryLbl}>Toplam Süre</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryCol}>
              <Text style={styles.summaryVal}>{items.length}</Text>
              <Text style={styles.summaryLbl}>Hareket</Text>
            </View>
          </View>

          {unlockedBadges.length > 0 && (
            <View style={styles.unlockedCard}>
              <Text style={styles.unlockedTitle}>Yeni Rozet Kazandın!</Text>
              {unlockedBadges.map(badge => (
                <View key={badge.id} style={styles.badgeRow}>
                  <BadgeIconSvg iconKey={badge.iconKey} unlocked size={42} />
                  <View style={{flex: 1}}>
                    <Text style={styles.badgeTitle}>{badge.title}</Text>
                    <Text style={styles.badgeDesc}>{badge.description}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.doneBtn}>
            <Text style={styles.doneBtnText}>Ana Sayfaya Dön</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const progressFraction = (currentIndex + (phaseMode === 'rest' ? 1 : 0)) / Math.max(1, items.length);

  return (
    <SafeAreaView style={styles.darkSafe}>
      <StatusBar barStyle="light-content" backgroundColor={BrandColors.darkBg} />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={handleFinishEarly} style={styles.topBtn}>
          <Text style={styles.topBtnText}>Bitir</Text>
        </TouchableOpacity>

        <View style={styles.topCenter}>
          <Text style={styles.topDay}>
            GÜN {workout.dayNumber} • {currentIndex + 1} / {items.length}
          </Text>
          <Text style={styles.topElapsed}>{formatSecondsMMSS(elapsedTotalSec)}</Text>
        </View>

        <TouchableOpacity
          onPress={() => setPaused(p => !p)}
          style={[styles.topBtn, paused && {backgroundColor: BrandColors.orange}]}>
          <Text style={[styles.topBtnText, paused && {color: '#17231D'}]}>
            {paused ? 'Devam' : 'Duraklat'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {width: `${Math.round(progressFraction * 100)}%`},
          ]}
        />
      </View>

      {phaseMode === 'rest' ? (
        /* Distinct Rest Screen */
        <View style={styles.restContainer}>
          <View style={styles.restBadge}>
            <Text style={styles.restBadgeText}>DİNLENME ZAMANI</Text>
          </View>
          <Text style={styles.restTimer}>{secondsLeft}</Text>
          <Text style={styles.restUnit}>saniye</Text>

          <View style={styles.restActions}>
            <TouchableOpacity
              onPress={() => setSecondsLeft(s => s + 10)}
              style={styles.restSecondaryBtn}>
              <Text style={styles.restSecondaryText}>+10 sn Ekle</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSkipRest} style={styles.restPrimaryBtn}>
              <Text style={styles.restPrimaryText}>Dinlenmeyi Atla →</Text>
            </TouchableOpacity>
          </View>

          {nextExercise && (
            <View style={styles.nextPreviewCard}>
              <Text style={styles.nextLabel}>SIRADAKİ HAREKET</Text>
              <Text style={styles.nextName}>{nextExercise.name}</Text>
              <Text style={styles.nextMeta}>
                {nextExercise.muscleGroupLabel} •{' '}
                {nextExercise.mode === 'timed'
                  ? `${nextItem.targetDurationSec} sn`
                  : `${nextItem.targetReps} tekrar`}
              </Text>
            </View>
          )}
        </View>
      ) : (
        /* Active Exercise Screen */
        <ScrollView contentContainerStyle={styles.exerciseScroll}>
          <ExerciseLottiePlayer
            animationKey={currentExercise.animationKey}
            paused={paused}
            height={210}
            darkSurface
          />

          <View style={styles.exHeader}>
            <Text style={styles.exMuscle}>{currentExercise.muscleGroupLabel.toUpperCase()}</Text>
            <Text style={styles.exTitle}>{currentExercise.name.toUpperCase()}</Text>
            <Text style={styles.exDesc}>"{currentExercise.description}"</Text>
          </View>

          {/* Timer or Rep Counter */}
          <View style={styles.counterCard}>
            {currentExercise.mode === 'timed' ? (
              <>
                <Text style={styles.bigCounter}>{formatSecondsMMSS(secondsLeft)}</Text>
                <Text style={styles.counterSub}>
                  {paused ? 'Duraklatıldı' : 'Kalan Süre'}
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.bigCounter}>×{currentItem.targetReps}</Text>
                <Text style={styles.counterSub}>Hedef Tekrar</Text>
              </>
            )}
          </View>

          {/* Expandable Form Tips */}
          <TouchableOpacity
            onPress={() => setShowTips(t => !t)}
            style={styles.tipsToggle}>
            <Text style={styles.tipsToggleText}>
              {showTips ? 'Form İpuçlarını Gizle ▲' : 'Form İpuçları & Kolay Alternatif ▼'}
            </Text>
          </TouchableOpacity>

          {showTips && (
            <View style={styles.tipsCard}>
              {currentExercise.instructions.map((inst, idx) => (
                <Text key={idx} style={styles.tipItem}>
                  {idx + 1}. {inst}
                </Text>
              ))}
              <Text style={styles.altHint}>
                Kolay Alternatif: {currentExercise.simplifiedAlternative.name} —{' '}
                {currentExercise.simplifiedAlternative.description}
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.controlsRow}>
            <TouchableOpacity
              onPress={() => setPaused(p => !p)}
              style={styles.controlSecondary}>
              <Text style={styles.controlSecondaryText}>
                {paused ? 'Devam Et' : 'Duraklat'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCompleteCurrentExercise}
              style={styles.controlPrimary}>
              <Text style={styles.controlPrimaryText}>
                {currentIndex + 1 >= items.length
                  ? 'Antrenmanı Tamamla ✓'
                  : currentExercise.mode === 'reps'
                  ? 'Tamamladım →'
                  : 'Sonraki Harekete Geç →'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  darkSafe: {
    flex: 1,
    backgroundColor: BrandColors.darkBg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  topBtn: {
    backgroundColor: BrandColors.darkCard,
    borderWidth: 1,
    borderColor: BrandColors.darkBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  topBtnText: {
    color: BrandColors.darkText,
    fontSize: 13,
    fontWeight: '700',
  },
  topCenter: {alignItems: 'center'},
  topDay: {color: BrandColors.energy, fontSize: 12, fontWeight: '800'},
  topElapsed: {color: BrandColors.darkSecondaryText, fontSize: 12, marginTop: 2},
  progressTrack: {
    height: 5,
    backgroundColor: BrandColors.darkCard,
    marginHorizontal: 16,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: BrandColors.energy,
  },
  exerciseScroll: {
    padding: 16,
    paddingBottom: 30,
    gap: 14,
  },
  exHeader: {alignItems: 'center', gap: 4},
  exMuscle: {
    color: BrandColors.orange,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  exTitle: {
    color: BrandColors.darkText,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  exDesc: {
    color: BrandColors.darkSecondaryText,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  counterCard: {
    backgroundColor: BrandColors.darkCard,
    borderColor: BrandColors.darkBorder,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 18,
    alignItems: 'center',
  },
  bigCounter: {
    color: BrandColors.energy,
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: 1,
  },
  counterSub: {
    color: BrandColors.darkSecondaryText,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  tipsToggle: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  tipsToggleText: {
    color: BrandColors.darkSecondaryText,
    fontSize: 13,
    fontWeight: '700',
  },
  tipsCard: {
    backgroundColor: BrandColors.darkCard,
    borderColor: BrandColors.darkBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  tipItem: {color: BrandColors.darkText, fontSize: 13, lineHeight: 19},
  altHint: {
    color: BrandColors.energy,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  controlSecondary: {
    flex: 1,
    backgroundColor: BrandColors.darkCard,
    borderColor: BrandColors.darkBorder,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
  },
  controlSecondaryText: {
    color: BrandColors.darkText,
    fontSize: 14,
    fontWeight: '700',
  },
  controlPrimary: {
    flex: 2,
    backgroundColor: BrandColors.energy,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
  },
  controlPrimaryText: {
    color: BrandColors.lightText,
    fontSize: 15,
    fontWeight: '800',
  },
  restContainer: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  restBadge: {
    backgroundColor: '#331F18',
    borderColor: BrandColors.orange,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  restBadgeText: {
    color: BrandColors.orange,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  restTimer: {
    color: BrandColors.darkText,
    fontSize: 72,
    fontWeight: '900',
  },
  restUnit: {
    color: BrandColors.darkSecondaryText,
    fontSize: 15,
    marginTop: -10,
  },
  restActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  restSecondaryBtn: {
    backgroundColor: BrandColors.darkCard,
    borderColor: BrandColors.darkBorder,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  restSecondaryText: {color: BrandColors.darkText, fontSize: 14, fontWeight: '700'},
  restPrimaryBtn: {
    backgroundColor: BrandColors.orange,
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  restPrimaryText: {color: '#17231D', fontSize: 14, fontWeight: '800'},
  nextPreviewCard: {
    width: '100%',
    backgroundColor: BrandColors.darkCard,
    borderColor: BrandColors.darkBorder,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    marginTop: 16,
    alignItems: 'center',
  },
  nextLabel: {color: BrandColors.energy, fontSize: 11, fontWeight: '800'},
  nextName: {color: BrandColors.darkText, fontSize: 18, fontWeight: '800', marginTop: 4},
  nextMeta: {color: BrandColors.darkSecondaryText, fontSize: 13, marginTop: 2},
  celebrationScroll: {
    flexGrow: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  celebrationLottieBox: {width: 180, height: 140},
  celebrationLottie: {width: '100%', height: '100%'},
  celebrationTag: {
    color: BrandColors.energy,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  celebrationTitle: {
    color: BrandColors.darkText,
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
  },
  celebrationSub: {
    color: BrandColors.darkSecondaryText,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  summaryCard: {
    width: '100%',
    backgroundColor: BrandColors.darkCard,
    borderColor: BrandColors.darkBorder,
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryCol: {flex: 1, alignItems: 'center'},
  summaryVal: {color: BrandColors.energy, fontSize: 22, fontWeight: '800'},
  summaryLbl: {color: BrandColors.darkSecondaryText, fontSize: 12, marginTop: 2},
  summaryDivider: {width: 1, height: 32, backgroundColor: BrandColors.darkBorder},
  unlockedCard: {
    width: '100%',
    backgroundColor: BrandColors.darkCard,
    borderColor: BrandColors.energy,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  unlockedTitle: {color: BrandColors.energy, fontSize: 14, fontWeight: '800'},
  badgeRow: {flexDirection: 'row', alignItems: 'center', gap: 12},
  badgeTitle: {color: BrandColors.darkText, fontSize: 15, fontWeight: '700'},
  badgeDesc: {color: BrandColors.darkSecondaryText, fontSize: 12, marginTop: 2},
  doneBtn: {
    width: '100%',
    backgroundColor: BrandColors.energy,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  doneBtnText: {color: BrandColors.lightText, fontSize: 16, fontWeight: '800'},
});
