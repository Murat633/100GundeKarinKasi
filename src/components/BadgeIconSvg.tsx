import React from 'react';
import {View, StyleSheet} from 'react-native';
import Svg, {Circle, Path, Polygon} from 'react-native-svg';
import {BrandColors} from '../theme/colors';

interface BadgeIconSvgProps {
  iconKey: string;
  unlocked: boolean;
  size?: number;
}

export const BadgeIconSvg: React.FC<BadgeIconSvgProps> = ({
  iconKey,
  unlocked,
  size = 48,
}) => {
  const bg = unlocked ? BrandColors.primary : '#D7DFD5';
  const stroke = unlocked ? BrandColors.energy : '#8D9992';
  const innerFill = unlocked ? BrandColors.orange : '#A9B4AD';

  const renderGlyph = () => {
    switch (iconKey) {
      case 'spark':
        return (
          <Path
            d="M24 10 L27 21 L38 24 L27 27 L24 38 L21 27 L10 24 L21 21 Z"
            fill={stroke}
          />
        );
      case 'flame':
        return (
          <Path
            d="M24 10 C29 16 33 21 33 27 C33 32 29 36 24 36 C19 36 15 32 15 27 C15 22 18 18 21 15 C21 19 23 20 24 10 Z"
            fill={innerFill}
          />
        );
      case 'week':
        return (
          <Path
            d="M15 16 H33 V33 H15 Z M19 24 L22 27 L29 20"
            stroke={stroke}
            strokeWidth={2.5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      case 'shield':
        return (
          <Path
            d="M24 11 L34 15 V24 C34 30 29 34 24 36 C19 34 14 30 14 24 V15 Z"
            stroke={stroke}
            strokeWidth={2.5}
            fill="none"
          />
        );
      case 'medal':
        return (
          <>
            <Circle cx={24} cy={27} r={7} stroke={stroke} strokeWidth={2.5} fill="none" />
            <Path d="M19 12 L22 20 M29 12 L26 20" stroke={innerFill} strokeWidth={2.5} strokeLinecap="round" />
          </>
        );
      case 'star':
        return (
          <Polygon
            points="24,11 28,19 37,20 30,26 32,35 24,31 16,35 18,26 11,20 20,19"
            fill={stroke}
          />
        );
      case 'crown':
        return (
          <Path
            d="M13 31 L15 17 L21 23 L24 14 L27 23 L33 17 L35 31 Z"
            fill={stroke}
          />
        );
      case 'trophy':
      default:
        return (
          <Path
            d="M16 14 H32 V21 C32 26 28 29 24 29 C20 29 16 26 16 21 Z M24 29 V34 M19 34 H29"
            stroke={stroke}
            strokeWidth={2.6}
            fill="none"
            strokeLinecap="round"
          />
        );
    }
  };

  return (
    <View style={[styles.wrap, {width: size, height: size}]}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Circle cx={24} cy={24} r={22} fill={bg} />
        <Circle
          cx={24}
          cy={24}
          r={19}
          stroke={stroke}
          strokeWidth={1.5}
          strokeDasharray="3 3"
          fill="none"
        />
        {renderGlyph()}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
