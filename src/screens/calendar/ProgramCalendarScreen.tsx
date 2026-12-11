import React, {useMemo, useState} from 'react';
import {
  FlatList,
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
import {PROGRAM_PHASES} from '../../constants/phases';
import {RootStackParamList} from '../../navigation/types';
import {DailyWorkout} from '../../models/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const ProgramCalendarScreen: React.FC = () => {
  const {theme} = useAppTheme();
  const navigation = useNavigation<Nav>();
  const {dailyWorkouts, dailyProgress, programSettings} = useAppState();
  const [selectedPhase, setSelectedPhase] = useState<number>(0); // 0 = all

  const progressMap = useMemo(() => {
    const map: Record<number, string> = {};
    for (const p of dailyProgress) {
      map[p.dayNumber] = p.status;
    }
    return map;
  }, [dailyProgress]);

  const filteredDays = useMemo(() => {
    if (selectedPhase === 0) {
      return dailyWorkouts;
    }
    return dailyWorkouts.filter(w => w.phase === selectedPhase);
  }, [dailyWorkouts, selectedPhase]);

  const currentDay = programSettings?.currentDay ?? 1;

  const renderItem = ({item}: {item: DailyWorkout}) => {
    const status = progressMap[item.dayNumber] ?? 'pending';
    const isCompleted = status === 'completed';
    const isCurrent = item.dayNumber === currentDay;

    return (
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('DayDetail', {dayNumber: item.dayNumber})
        }
        style={[
          styles.dayCard,
          {
            backgroundColor: theme.colors.card,
            borderColor: isCurrent
              ? BrandColors.primary
              : isCompleted
              ? BrandColors.energyDark
              : theme.colors.border,
            borderWidth: isCurrent ? 2 : 1,
          },
        ]}>
        <View style={styles.dayLeft}>
          <View
            style={[
              styles.dayNumBox,
              {
                backgroundColor: isCompleted
                  ? BrandColors.energy
                  : isCurrent
                  ? BrandColors.primary
                  : theme.colors.cardElevated,
              },
            ]}>
            <Text
              style={[
                styles.dayNumText,
                {
                  color: isCompleted
                    ? BrandColors.lightText
                    : isCurrent
                    ? BrandColors.energy
                    : theme.colors.text,
                },
              ]}>
              {item.dayNumber}
            </Text>
          </View>
          <View style={{flex: 1}}>
            <View style={styles.titleRow}>
              <Text style={[styles.dayTitle, {color: theme.colors.text}]}>
                {item.title}
              </Text>
              {item.isRestDay && (
                <View style={styles.restPill}>
                  <Text style={styles.restPillText}>Dinlenme</Text>
                </View>
              )}
            </View>
            <Text style={[styles.dayMeta, {color: theme.colors.textSecondary}]}>
              Aşama {item.phase} • {item.exercises.length} hareket • ~{item.estimatedMinutes} dk
            </Text>
          </View>
        </View>
        <Text
          style={[
            styles.statusLabel,
            {
              color: isCompleted
                ? theme.colors.success
                : isCurrent
                ? BrandColors.orange
                : theme.colors.textMuted,
            },
          ]}>
          {isCompleted ? 'Bitti ✓' : isCurrent ? 'Bugün' : 'Bekliyor'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, {backgroundColor: theme.colors.background}]}>
      <View style={styles.header}>
        <Text style={[styles.heading, {color: theme.colors.text}]}>
          100 Günlük Program
        </Text>
        <Text style={[styles.subheading, {color: theme.colors.textSecondary}]}>
          5 aşamalı core gelişim haritan
        </Text>
      </View>

      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[
            {phase: 0, label: 'Tümü (100)'},
            ...PROGRAM_PHASES.map(p => ({
              phase: p.phase,
              label: `${p.shortTitle} (${p.dayRange[0]}-${p.dayRange[1]})`,
            })),
          ]}
          keyExtractor={i => String(i.phase)}
          contentContainerStyle={styles.filterRow}
          renderItem={({item}) => {
            const active = selectedPhase === item.phase;
            return (
              <TouchableOpacity
                onPress={() => setSelectedPhase(item.phase)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active
                      ? BrandColors.primary
                      : theme.colors.card,
                    borderColor: active ? BrandColors.primary : theme.colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.filterText,
                    {color: active ? BrandColors.energy : theme.colors.text},
                  ]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <FlatList
        data={filteredDays}
        keyExtractor={item => String(item.dayNumber)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        initialNumToRender={14}
        windowSize={10}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1},
  header: {paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8},
  heading: {fontSize: 22, fontWeight: '800'},
  subheading: {fontSize: 13, marginTop: 2},
  filterContainer: {marginBottom: 8},
  filterRow: {paddingHorizontal: 16, gap: 8},
  filterChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  filterText: {fontSize: 12, fontWeight: '700'},
  listContent: {padding: 16, gap: 10, paddingBottom: 28},
  dayCard: {
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  dayLeft: {flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1},
  dayNumBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumText: {fontSize: 15, fontWeight: '800'},
  titleRow: {flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap'},
  dayTitle: {fontSize: 15, fontWeight: '700'},
  restPill: {
    backgroundColor: '#FFF0EA',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  restPillText: {color: '#B84722', fontSize: 10, fontWeight: '800'},
  dayMeta: {fontSize: 12, marginTop: 3},
  statusLabel: {fontSize: 12, fontWeight: '800'},
});
