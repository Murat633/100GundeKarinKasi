import React, {useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppTheme} from '../../theme/ThemeContext';
import {BrandColors} from '../../theme/colors';
import {
  EquipmentStatus,
  FitnessLevel,
  WorkoutPreference,
} from '../../models/types';
import {PrimaryButton} from '../../components/PrimaryButton';
import {OnboardingStackParamList} from '../../navigation/types';
import {addDaysLocal, formatTurkishDate, getLocalDateString} from '../../utils/dateUtils';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'ProfileSetup'>;

const LEVELS: {key: FitnessLevel; label: string; desc: string}[] = [
  {key: 'beginner', label: 'Başlangıç', desc: 'Temel formlar, düşük yoğunluk'},
  {key: 'intermediate', label: 'Orta', desc: 'Dengeli süre ve tekrarlar'},
  {key: 'advanced', label: 'İleri', desc: 'Yüksek core kontrolü ve direnç'},
];

const DURATIONS = [10, 15, 20, 30];

const PREFERENCES: {key: WorkoutPreference; label: string}[] = [
  {key: 'balanced_core', label: 'Dengeli Core'},
  {key: 'strength_endurance', label: 'Güç & Dayanıklılık'},
  {key: 'fat_burn_conditioning', label: 'Kondisyon & Tempo'},
  {key: 'mobility_recovery', label: 'Mobilite & Duruş'},
];

const EQUIPMENTS: {key: EquipmentStatus; label: string}[] = [
  {key: 'none', label: 'Ekipmansız (Sadece Vücut Ağırlığı)'},
  {key: 'mat', label: 'Egzersiz Matım Var'},
  {key: 'mat_light', label: 'Mat + Hafif Ekipman'},
];

export const ProfileSetupScreen: React.FC<Props> = ({navigation}) => {
  const {theme} = useAppTheme();

  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>('beginner');
  const [dailyDurationMinutes, setDailyDurationMinutes] = useState<number>(15);
  const [workoutPreference, setWorkoutPreference] =
    useState<WorkoutPreference>('balanced_core');
  const [equipmentStatus, setEquipmentStatus] = useState<EquipmentStatus>('none');
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(true);
  const [reminderHour, setReminderHour] = useState<number>(19);
  const [reminderMinute, setReminderMinute] = useState<number>(0);

  const todayStr = getLocalDateString();
  const tomorrowStr = addDaysLocal(todayStr, 1);
  const [startDate, setStartDate] = useState<string>(todayStr);

  const adjustTime = (deltaMinutes: number) => {
    const total = (reminderHour * 60 + reminderMinute + deltaMinutes + 1440) % 1440;
    setReminderHour(Math.floor(total / 60));
    setReminderMinute(total % 60);
  };

  const formattedTime = `${String(reminderHour).padStart(2, '0')}:${String(
    reminderMinute,
  ).padStart(2, '0')}`;

  return (
    <SafeAreaView style={[styles.safe, {backgroundColor: theme.colors.background}]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <Text style={[styles.heading, {color: theme.colors.text}]}>
          Programını Kişiselleştir
        </Text>
        <Text style={[styles.subheading, {color: theme.colors.textSecondary}]}>
          Üyelik veya kişisel bilgi gerekmez. Tüm tercihlerin yalnızca cihazında saklanır.
        </Text>

        {/* Fitness Level */}
        <Text style={[styles.sectionTitle, {color: theme.colors.text}]}>
          1. Fitness Seviyen
        </Text>
        <View style={styles.optionColumn}>
          {LEVELS.map(lv => {
            const selected = fitnessLevel === lv.key;
            return (
              <TouchableOpacity
                key={lv.key}
                onPress={() => setFitnessLevel(lv.key)}
                accessibilityRole="radio"
                accessibilityState={{selected}}
                style={[
                  styles.optionCard,
                  {
                    backgroundColor: theme.colors.card,
                    borderColor: selected ? BrandColors.primary : theme.colors.border,
                    borderWidth: selected ? 2 : 1,
                  },
                ]}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.optionTitle, {color: theme.colors.text}]}>
                    {lv.label}
                  </Text>
                  <View
                    style={[
                      styles.radioDot,
                      {
                        borderColor: selected ? BrandColors.primary : theme.colors.border,
                        backgroundColor: selected ? BrandColors.energy : 'transparent',
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.optionDesc, {color: theme.colors.textSecondary}]}>
                  {lv.desc}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Daily Duration */}
        <Text style={[styles.sectionTitle, {color: theme.colors.text}]}>
          2. Günlük Ayırabileceğin Süre
        </Text>
        <View style={styles.chipRow}>
          {DURATIONS.map(min => {
            const selected = dailyDurationMinutes === min;
            return (
              <TouchableOpacity
                key={min}
                onPress={() => setDailyDurationMinutes(min)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected
                      ? BrandColors.primary
                      : theme.colors.card,
                    borderColor: selected ? BrandColors.primary : theme.colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    {color: selected ? BrandColors.energy : theme.colors.text},
                  ]}>
                  {min} dk
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Workout Preference */}
        <Text style={[styles.sectionTitle, {color: theme.colors.text}]}>
          3. Egzersiz Tercihin
        </Text>
        <View style={styles.chipWrap}>
          {PREFERENCES.map(pref => {
            const selected = workoutPreference === pref.key;
            return (
              <TouchableOpacity
                key={pref.key}
                onPress={() => setWorkoutPreference(pref.key)}
                style={[
                  styles.chipWide,
                  {
                    backgroundColor: selected
                      ? BrandColors.primary
                      : theme.colors.card,
                    borderColor: selected ? BrandColors.primary : theme.colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    {color: selected ? BrandColors.energy : theme.colors.text},
                  ]}>
                  {pref.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Equipment */}
        <Text style={[styles.sectionTitle, {color: theme.colors.text}]}>
          4. Ekipman Durumu
        </Text>
        <View style={styles.optionColumn}>
          {EQUIPMENTS.map(eq => {
            const selected = equipmentStatus === eq.key;
            return (
              <TouchableOpacity
                key={eq.key}
                onPress={() => setEquipmentStatus(eq.key)}
                style={[
                  styles.optionCardCompact,
                  {
                    backgroundColor: theme.colors.card,
                    borderColor: selected ? BrandColors.primary : theme.colors.border,
                    borderWidth: selected ? 2 : 1,
                  },
                ]}>
                <Text style={[styles.optionTitle, {color: theme.colors.text}]}>
                  {eq.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Start Date */}
        <Text style={[styles.sectionTitle, {color: theme.colors.text}]}>
          5. Program Başlangıç Tarihi
        </Text>
        <View style={styles.chipRow}>
          {[
            {label: `Bugün (${formatTurkishDate(todayStr)})`, val: todayStr},
            {label: `Yarın (${formatTurkishDate(tomorrowStr)})`, val: tomorrowStr},
          ].map(item => {
            const selected = startDate === item.val;
            return (
              <TouchableOpacity
                key={item.val}
                onPress={() => setStartDate(item.val)}
                style={[
                  styles.chipWide,
                  {
                    backgroundColor: selected
                      ? BrandColors.primary
                      : theme.colors.card,
                    borderColor: selected ? BrandColors.primary : theme.colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    {color: selected ? BrandColors.energy : theme.colors.text},
                  ]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Reminder Time */}
        <View
          style={[
            styles.reminderCard,
            {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
          ]}>
          <View style={styles.rowBetween}>
            <View style={{flex: 1, paddingRight: 12}}>
              <Text style={[styles.optionTitle, {color: theme.colors.text}]}>
                Günlük Hatırlatma
              </Text>
              <Text style={[styles.optionDesc, {color: theme.colors.textSecondary}]}>
                İnternetsiz cihaz bildirimi ile seni motive edelim
              </Text>
            </View>
            <Switch
              value={reminderEnabled}
              onValueChange={setReminderEnabled}
              trackColor={{false: '#C5CDC4', true: BrandColors.primary}}
              thumbColor={reminderEnabled ? BrandColors.energy : '#F4F4F4'}
            />
          </View>

          {reminderEnabled && (
            <View style={styles.timePickerRow}>
              <TouchableOpacity
                onPress={() => adjustTime(-15)}
                style={[styles.timeBtn, {borderColor: theme.colors.border}]}>
                <Text style={[styles.timeBtnText, {color: theme.colors.text}]}>
                  -15 dk
                </Text>
              </TouchableOpacity>
              <Text style={[styles.timeValue, {color: theme.colors.text}]}>
                {formattedTime}
              </Text>
              <TouchableOpacity
                onPress={() => adjustTime(15)}
                style={[styles.timeBtn, {borderColor: theme.colors.border}]}>
                <Text style={[styles.timeBtnText, {color: theme.colors.text}]}>
                  +15 dk
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <PrimaryButton
          title="Devam Et"
          onPress={() =>
            navigation.navigate('SafetyDisclaimer', {
              fitnessLevel,
              dailyDurationMinutes,
              workoutPreference,
              equipmentStatus,
              startDate,
              reminderEnabled,
              reminderHour,
              reminderMinute,
            })
          }
          style={styles.cta}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1},
  scroll: {padding: 20, paddingBottom: 32},
  heading: {fontSize: 24, fontWeight: '800'},
  subheading: {fontSize: 14, lineHeight: 20, marginTop: 6, marginBottom: 18},
  sectionTitle: {fontSize: 16, fontWeight: '700', marginTop: 14, marginBottom: 10},
  optionColumn: {gap: 10},
  optionCard: {borderRadius: 16, padding: 14},
  optionCardCompact: {borderRadius: 14, padding: 14},
  rowBetween: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  optionTitle: {fontSize: 15, fontWeight: '700'},
  optionDesc: {fontSize: 13, marginTop: 4},
  radioDot: {width: 20, height: 20, borderRadius: 10, borderWidth: 2},
  chipRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 10},
  chipWrap: {flexDirection: 'row', flexWrap: 'wrap', gap: 10},
  chip: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  chipWide: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  chipText: {fontSize: 14, fontWeight: '700'},
  reminderCard: {
    marginTop: 18,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  timePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  timeBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  timeBtnText: {fontSize: 14, fontWeight: '700'},
  timeValue: {fontSize: 24, fontWeight: '800', letterSpacing: 1},
  cta: {marginTop: 24},
});
