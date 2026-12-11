import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Svg, {Rect, Text as SvgText} from 'react-native-svg';
import {useAppTheme} from '../../theme/ThemeContext';
import {BrandColors} from '../../theme/colors';
import {useAppState} from '../../hooks/AppStateContext';
import {BadgeIconSvg} from '../../components/BadgeIconSvg';
import {
  addDaysLocal,
  formatTotalMinutesLabel,
  formatTurkishDate,
  getLocalDateString,
  getMondayOfCurrentWeek,
} from '../../utils/dateUtils';

const WEEK_DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export const ProgressScreen: React.FC = () => {
  const {theme} = useAppTheme();
  const {stats, achievements, workoutHistory} = useAppState();

  // Compute weekly minutes per day (Mon-Sun)
  const mondayStr = getMondayOfCurrentWeek(getLocalDateString());
  const weeklyMinutes = WEEK_DAYS.map((_, idx) => {
    const dStr = addDaysLocal(mondayStr, idx);
    const sec = workoutHistory
      .filter(h => h.date === dStr)
      .reduce((sum, h) => sum + h.durationSeconds, 0);
    return Math.round(sec / 60);
  });
  const maxMin = Math.max(15, ...weeklyMinutes);

  const statCards = [
    {label: 'Tamamlanan Gün', value: `${stats.completedDaysCount} / 100`},
    {label: 'Tamamlanan Hareket', value: `${stats.totalCompletedExercises}`},
    {label: 'Toplam Süre', value: formatTotalMinutesLabel(stats.totalDurationSeconds)},
    {label: 'Haftalık Başarı', value: `%${stats.weeklySuccessPercent}`},
    {label: 'Aylık İlerleme', value: `%${stats.monthlySuccessPercent}`},
    {label: 'En Uzun Seri', value: `${stats.longestStreak} gün`},
  ];

  return (
    <SafeAreaView style={[styles.safe, {backgroundColor: theme.colors.background}]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.heading, {color: theme.colors.text}]}>
          İlerleme & Başarılar
        </Text>
        <Text style={[styles.subheading, {color: theme.colors.textSecondary}]}>
          Kaçırdığın günler seni geriye götürmez; her tamamladığın antrenman hanene yazılır.
        </Text>

        {/* 6 Stat Cards */}
        <View style={styles.statsGrid}>
          {statCards.map(card => (
            <View
              key={card.label}
              style={[
                styles.statCard,
                {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
              ]}>
              <Text style={[styles.statVal, {color: theme.colors.primary}]}>
                {card.value}
              </Text>
              <Text style={[styles.statLbl, {color: theme.colors.textSecondary}]}>
                {card.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Weekly Minutes SVG Chart */}
        <View
          style={[
            styles.card,
            {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
          ]}>
          <Text style={[styles.sectionTitle, {color: theme.colors.text}]}>
            Haftalık Antrenman Süresi (dk)
          </Text>
          <Svg width="100%" height={140} viewBox="0 0 320 140">
            {weeklyMinutes.map((mins, idx) => {
              const barH = Math.max(6, Math.round((mins / maxMin) * 86));
              const x = 16 + idx * 43;
              const y = 104 - barH;
              return (
                <React.Fragment key={WEEK_DAYS[idx]}>
                  <Rect
                    x={x}
                    y={y}
                    width={24}
                    height={barH}
                    rx={6}
                    fill={mins > 0 ? BrandColors.energy : theme.isDark ? '#25352D' : '#E3EAE1'}
                  />
                  {mins > 0 && (
                    <SvgText
                      x={x + 12}
                      y={y - 5}
                      fontSize="10"
                      fontWeight="700"
                      fill={theme.colors.text}
                      textAnchor="middle">
                      {mins}
                    </SvgText>
                  )}
                  <SvgText
                    x={x + 12}
                    y={126}
                    fontSize="11"
                    fontWeight="600"
                    fill={theme.colors.textSecondary}
                    textAnchor="middle">
                    {WEEK_DAYS[idx]}
                  </SvgText>
                </React.Fragment>
              );
            })}
          </Svg>
        </View>

        {/* Achievements */}
        <View
          style={[
            styles.card,
            {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
          ]}>
          <Text style={[styles.sectionTitle, {color: theme.colors.text}]}>
            Başarı Rozetleri ({achievements.filter(a => a.unlocked).length} / {achievements.length})
          </Text>

          <View style={styles.badgeList}>
            {achievements.map(ach => {
              const ratio = Math.min(1, stats.completedDaysCount / ach.targetDays);
              return (
                <View
                  key={ach.id}
                  style={[
                    styles.badgeRow,
                    {
                      backgroundColor: ach.unlocked
                        ? theme.colors.cardElevated
                        : 'transparent',
                      borderColor: theme.colors.border,
                    },
                  ]}>
                  <BadgeIconSvg iconKey={ach.iconKey} unlocked={ach.unlocked} size={46} />
                  <View style={{flex: 1}}>
                    <Text style={[styles.badgeTitle, {color: theme.colors.text}]}>
                      {ach.title}
                    </Text>
                    <Text style={[styles.badgeDesc, {color: theme.colors.textSecondary}]}>
                      {ach.description}
                    </Text>
                    {ach.unlocked && ach.unlockedAt ? (
                      <Text style={[styles.unlockedDate, {color: theme.colors.success}]}>
                        Kazanıldı • {formatTurkishDate(ach.unlockedAt.slice(0, 10))}
                      </Text>
                    ) : (
                      <View style={styles.miniProgressWrap}>
                        <View
                          style={[
                            styles.miniTrack,
                            {backgroundColor: theme.colors.border},
                          ]}>
                          <View
                            style={[
                              styles.miniFill,
                              {width: `${Math.round(ratio * 100)}%`},
                            ]}
                          />
                        </View>
                        <Text style={[styles.miniLabel, {color: theme.colors.textMuted}]}>
                          {stats.completedDaysCount}/{ach.targetDays} gün
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1},
  scroll: {padding: 16, paddingBottom: 28, gap: 14},
  heading: {fontSize: 22, fontWeight: '800'},
  subheading: {fontSize: 13, lineHeight: 19},
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  statVal: {fontSize: 20, fontWeight: '800'},
  statLbl: {fontSize: 12, marginTop: 3, fontWeight: '600'},
  card: {borderRadius: 18, borderWidth: 1, padding: 16, gap: 10},
  sectionTitle: {fontSize: 16, fontWeight: '800'},
  badgeList: {gap: 10},
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  badgeTitle: {fontSize: 15, fontWeight: '700'},
  badgeDesc: {fontSize: 12, marginTop: 2},
  unlockedDate: {fontSize: 11, fontWeight: '700', marginTop: 4},
  miniProgressWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  miniTrack: {flex: 1, height: 6, borderRadius: 999, overflow: 'hidden'},
  miniFill: {height: '100%', backgroundColor: BrandColors.energyDark},
  miniLabel: {fontSize: 11, fontWeight: '700'},
});
