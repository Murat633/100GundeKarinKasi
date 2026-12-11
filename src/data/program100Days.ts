import {
  DailyWorkout,
  FitnessLevel,
  WorkoutExerciseItem,
} from '../models/types';
import {EXERCISE_MAP} from './exercises';
import {getPhaseForDay} from '../constants/phases';

interface DayTemplate {
  title: string;
  subtitle: string;
  focusArea: string;
  isRestDay: boolean;
  exerciseIds: string[];
}

const RECOVERY_TEMPLATE: DayTemplate = {
  title: 'Aktif Toparlanma & Mobilite',
  subtitle: 'Omurga esnekliği ve nefesle kasları yenileme günü',
  focusArea: 'Esneklik & Toparlanma',
  isRestDay: true,
  exerciseIds: ['cat_cow', 'cobra_stretch', 'glute_bridge', 'child_pose_breathing'],
};

const PHASE_1_TEMPLATES: DayTemplate[] = [
  {
    title: 'Core Temeli & Denge',
    subtitle: 'Derin karın kaslarını uyandır ve duruşunu hizala',
    focusArea: 'Derin Core & Üst Karın',
    isRestDay: false,
    exerciseIds: ['dead_bug', 'modified_plank', 'crunch', 'glute_bridge'],
  },
  {
    title: 'Stabilite & Yan Karın',
    subtitle: 'Bel dostu hareketlerle oblik aktivasyonu',
    focusArea: 'Oblik & Denge',
    isRestDay: false,
    exerciseIds: ['bird_dog', 'heel_touch', 'plank', 'cat_cow'],
  },
  {
    title: 'Alt Karın Başlangıç',
    subtitle: 'Kontrollü nefesle alt karın farkındalığı',
    focusArea: 'Alt Karın & Core',
    isRestDay: false,
    exerciseIds: ['glute_bridge', 'reverse_crunch', 'dead_bug', 'modified_plank'],
  },
];

const PHASE_2_TEMPLATES: DayTemplate[] = [
  {
    title: 'Dayanıklılık Akışı',
    subtitle: 'Süreleri kontrollü artırarak core direncini geliştir',
    focusArea: 'Tüm Core & Dayanıklılık',
    isRestDay: false,
    exerciseIds: ['plank', 'crunch', 'heel_touch', 'bird_dog', 'flutter_kicks'],
  },
  {
    title: 'Dinamik Core & Nabız',
    subtitle: 'Koordinasyon ve ritmik karın çalışması',
    focusArea: 'Kondisyon & Oblik',
    isRestDay: false,
    exerciseIds: ['mountain_climber', 'bicycle_crunch', 'glute_bridge', 'side_plank', 'dead_bug'],
  },
  {
    title: 'Alt & Yan Karın Dengesi',
    subtitle: 'Kas gruplarını aşırı yüklemeden dengeli güçlendirme',
    focusArea: 'Alt Karın & Oblik',
    isRestDay: false,
    exerciseIds: ['reverse_crunch', 'russian_twist', 'plank', 'heel_touch', 'cobra_stretch'],
  },
];

const PHASE_3_TEMPLATES: DayTemplate[] = [
  {
    title: 'Güçlü Core Devresi',
    subtitle: 'Çok yönlü core kuvveti ve sıkı kontrol',
    focusArea: 'Üst & Alt Karın',
    isRestDay: false,
    exerciseIds: ['plank', 'bicycle_crunch', 'leg_raise', 'side_plank', 'mountain_climber'],
  },
  {
    title: 'Oblik & Rotasyon Gücü',
    subtitle: 'Yan karın ve gövde stabilitesini bir üst seviyeye taşı',
    focusArea: 'Oblik & Derin Core',
    isRestDay: false,
    exerciseIds: ['side_plank', 'russian_twist', 'heel_touch', 'dead_bug', 'reverse_crunch'],
  },
  {
    title: 'Alt Karın & İzometrik',
    subtitle: 'Yavaş inişlerle maksimum kas gerilimi',
    focusArea: 'Alt Karın & İzometrik',
    isRestDay: false,
    exerciseIds: ['flutter_kicks', 'leg_raise', 'hollow_hold', 'glute_bridge', 'plank'],
  },
];

const PHASE_4_TEMPLATES: DayTemplate[] = [
  {
    title: 'Kontrol & Eksantrik Odak',
    subtitle: 'Her tekrarda yavaş ve bilinçli kas hakimiyeti',
    focusArea: 'Tam Core Kontrolü',
    isRestDay: false,
    exerciseIds: ['hollow_hold', 'leg_raise', 'bicycle_crunch', 'side_plank', 'bird_dog', 'plank'],
  },
  {
    title: 'Yüksek Performans Core',
    subtitle: 'Dinamik ve izometrik hareketlerin dengeli birleşimi',
    focusArea: 'Performans & Kondisyon',
    isRestDay: false,
    exerciseIds: ['mountain_climber', 'russian_twist', 'flutter_kicks', 'reverse_crunch', 'crunch', 'side_plank'],
  },
  {
    title: 'Derin Stabilite Testi',
    subtitle: 'Gövde sabitliğini koruyarak yüksek direnç',
    focusArea: 'Derin Core & Oblik',
    isRestDay: false,
    exerciseIds: ['dead_bug', 'hollow_hold', 'heel_touch', 'leg_raise', 'plank', 'glute_bridge'],
  },
];

const PHASE_5_TEMPLATES: DayTemplate[] = [
  {
    title: 'Şampiyon Core Serisi',
    subtitle: '100 günlük birikimi güçlü ve akıcı bir rutine dönüştür',
    focusArea: 'Tüm Core & Dayanıklılık',
    isRestDay: false,
    exerciseIds: ['plank', 'hollow_hold', 'bicycle_crunch', 'leg_raise', 'mountain_climber', 'side_plank'],
  },
  {
    title: 'Tam Vücut Core Senkronu',
    subtitle: 'Üst, alt, yan ve derin core tam uyumda',
    focusArea: 'Komple Core',
    isRestDay: false,
    exerciseIds: ['russian_twist', 'flutter_kicks', 'reverse_crunch', 'bird_dog', 'crunch', 'plank'],
  },
  {
    title: 'Final Dayanıklılık Akışı',
    subtitle: 'Güçlü duruş, düzenli nefes ve yüksek kontrol',
    focusArea: 'Zirve Kontrol',
    isRestDay: false,
    exerciseIds: ['side_plank', 'leg_raise', 'mountain_climber', 'heel_touch', 'hollow_hold', 'cobra_stretch'],
  },
];

const LEVEL_MULTIPLIER: Record<FitnessLevel, number> = {
  beginner: 0.85,
  intermediate: 1.0,
  advanced: 1.25,
};

const isRestDayForNumber = (dayNumber: number): boolean => {
  if (dayNumber === 1 || dayNumber === 100) {
    return false;
  }
  // Every 4th day in Phase 1, every 5th day in Phase 2-5
  if (dayNumber <= 14) {
    return dayNumber % 4 === 0;
  }
  return dayNumber % 5 === 0;
};

const getTemplateForDay = (dayNumber: number): DayTemplate => {
  if (isRestDayForNumber(dayNumber)) {
    return RECOVERY_TEMPLATE;
  }
  const phase = getPhaseForDay(dayNumber).phase;
  let pool: DayTemplate[];
  switch (phase) {
    case 1:
      pool = PHASE_1_TEMPLATES;
      break;
    case 2:
      pool = PHASE_2_TEMPLATES;
      break;
    case 3:
      pool = PHASE_3_TEMPLATES;
      break;
    case 4:
      pool = PHASE_4_TEMPLATES;
      break;
    default:
      pool = PHASE_5_TEMPLATES;
  }
  return pool[(dayNumber - 1) % pool.length];
};

export const buildWorkoutForDay = (
  dayNumber: number,
  level: FitnessLevel = 'beginner',
  dailyDurationMinutes: number = 15,
): DailyWorkout => {
  const safeDay = Math.max(1, Math.min(100, dayNumber));
  const phaseInfo = getPhaseForDay(safeDay);
  const template = getTemplateForDay(safeDay);

  const phaseScale = 1 + (phaseInfo.phase - 1) * 0.12;
  const levelScale = LEVEL_MULTIPLIER[level];
  const durationScale = dailyDurationMinutes >= 25 ? 1.2 : dailyDurationMinutes <= 10 ? 0.8 : 1.0;

  const exercises: WorkoutExerciseItem[] = template.exerciseIds.map((exId, index) => {
    const ex = EXERCISE_MAP[exId] ?? EXERCISE_MAP.plank;
    const rawDuration = Math.round(ex.defaultDurationSec * phaseScale * levelScale * durationScale);
    const rawReps =
      ex.mode === 'reps'
        ? Math.max(8, Math.round(ex.defaultReps * phaseScale * levelScale * durationScale))
        : 0;
    const restSec = template.isRestDay
      ? 10
      : level === 'beginner'
      ? ex.restSec + 5
      : level === 'advanced'
      ? Math.max(10, ex.restSec - 5)
      : ex.restSec;

    return {
      dayNumber: safeDay,
      exerciseId: ex.id,
      orderIndex: index,
      targetDurationSec: Math.max(20, Math.min(75, rawDuration)),
      targetReps: rawReps,
      restSec,
      sets: 1,
    };
  });

  const totalSec = exercises.reduce(
    (sum, item) => sum + item.targetDurationSec + item.restSec,
    0,
  );

  return {
    dayNumber: safeDay,
    phase: phaseInfo.phase,
    title:
      safeDay === 100
        ? '100. Gün Büyük Final!'
        : safeDay === 1
        ? '1. Gün: İlk Adım'
        : template.title,
    subtitle: template.subtitle,
    focusArea: template.focusArea,
    isRestDay: template.isRestDay,
    estimatedMinutes: Math.max(5, Math.round(totalSec / 60)),
    exercises,
  };
};

export const generateFull100DayProgram = (
  level: FitnessLevel = 'beginner',
  dailyDurationMinutes: number = 15,
): DailyWorkout[] => {
  const days: DailyWorkout[] = [];
  for (let day = 1; day <= 100; day++) {
    days.push(buildWorkoutForDay(day, level, dailyDurationMinutes));
  }
  return days;
};
