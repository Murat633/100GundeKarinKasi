import React, {useEffect} from 'react';
import {StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import Svg, {Circle} from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {useAppTheme} from '../theme/ThemeContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CircularProgressChartProps {
  currentDay: number;
  completedDays: number;
  completionPercent: number;
  motivationText: string;
}

export const CircularProgressChart: React.FC<CircularProgressChartProps> = ({
  currentDay,
  completedDays,
  completionPercent,
  motivationText,
}) => {
  const {theme, reduceMotion} = useAppTheme();
  const {width} = useWindowDimensions();

  const size = Math.min(228, Math.max(176, Math.round(width * 0.56)));
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const progress = useSharedValue(reduceMotion ? completionPercent / 100 : 0);

  useEffect(() => {
    const target = Math.max(0, Math.min(1, completionPercent / 100));
    if (reduceMotion) {
      progress.value = target;
    } else {
      progress.value = withTiming(target, {
        duration: 750,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [completionPercent, reduceMotion, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  return (
    <View
      style={styles.wrapper}
      accessible
      accessibilityLabel={`Gün ${currentDay} / 100. Yüzde ${completionPercent} tamamlandı. ${completedDays} gün bitti.`}>
      <View style={[styles.ringContainer, {width: size, height: size}]}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={theme.isDark ? '#24352D' : '#E3EAE1'}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <AnimatedCircle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={theme.colors.accent}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            animatedProps={animatedProps}
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
        <View style={styles.centerLabel}>
          <Text
            style={[styles.dayCounter, {color: theme.colors.text}]}
            maxFontSizeMultiplier={1.3}>
            GÜN {currentDay} / 100
          </Text>
          <View
            style={[
              styles.percentPill,
              {
                backgroundColor: theme.isDark
                  ? '#24352D'
                  : theme.colors.primary,
              },
            ]}>
            <Text style={styles.percentText} maxFontSizeMultiplier={1.2}>
              %{completionPercent} TAMAMLANDI
            </Text>
          </View>
        </View>
      </View>
      <Text
        style={[styles.motivation, {color: theme.colors.textSecondary}]}
        maxFontSizeMultiplier={1.4}>
        "{motivationText}"
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  ringContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  dayCounter: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  percentPill: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  percentText: {
    color: '#B9F35A',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  motivation: {
    marginTop: 14,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: 16,
    fontStyle: 'italic',
  },
});
