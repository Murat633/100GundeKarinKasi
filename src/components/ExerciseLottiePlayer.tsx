import React, {useEffect, useRef} from 'react';
import {StyleSheet, View, ViewStyle} from 'react-native';
import LottieView from 'lottie-react-native';
import {getExerciseAnimation} from '../assets/animations';
import {useAppTheme} from '../theme/ThemeContext';

interface ExerciseLottiePlayerProps {
  animationKey: string;
  paused?: boolean;
  height?: number;
  darkSurface?: boolean;
  style?: ViewStyle;
}

export const ExerciseLottiePlayer: React.FC<ExerciseLottiePlayerProps> = ({
  animationKey,
  paused = false,
  height = 200,
  darkSurface = false,
  style,
}) => {
  const {theme, reduceMotion} = useAppTheme();
  const lottieRef = useRef<LottieView>(null);
  const source = getExerciseAnimation(animationKey);

  useEffect(() => {
    if (!lottieRef.current) {
      return;
    }
    if (paused || reduceMotion) {
      lottieRef.current.pause();
    } else {
      lottieRef.current.play();
    }
  }, [paused, reduceMotion, animationKey]);

  const bg = darkSurface
    ? '#17231D'
    : theme.isDark
    ? '#1B2A23'
    : '#EDF2EB';

  return (
    <View
      style={[
        styles.container,
        {height, backgroundColor: bg, borderColor: darkSurface ? '#283A32' : theme.colors.border},
        style,
      ]}
      accessible
      accessibilityLabel={`${animationKey} egzersiz animasyonu`}>
      <LottieView
        ref={lottieRef}
        source={source}
        autoPlay={!paused && !reduceMotion}
        loop={!reduceMotion}
        style={styles.lottie}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lottie: {
    width: '100%',
    height: '100%',
  },
});
