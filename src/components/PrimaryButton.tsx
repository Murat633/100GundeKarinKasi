import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import {useAppTheme} from '../theme/ThemeContext';
import {BrandColors} from '../theme/colors';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'accent' | 'primary' | 'outline' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  onPress,
  variant = 'accent',
  disabled = false,
  loading = false,
  style,
  accessibilityHint,
}) => {
  const {theme} = useAppTheme();

  const getBg = () => {
    if (disabled) {
      return theme.isDark ? '#25332C' : '#D5DDD3';
    }
    switch (variant) {
      case 'accent':
        return BrandColors.energy;
      case 'primary':
        return BrandColors.primary;
      case 'danger':
        return BrandColors.danger;
      case 'outline':
      default:
        return 'transparent';
    }
  };

  const getTextColor = () => {
    if (disabled) {
      return theme.colors.textMuted;
    }
    switch (variant) {
      case 'accent':
        return BrandColors.lightText;
      case 'primary':
      case 'danger':
        return BrandColors.white;
      case 'outline':
      default:
        return theme.colors.text;
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled || loading}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      style={[
        styles.btn,
        {
          backgroundColor: getBg(),
          borderColor:
            variant === 'outline' ? theme.colors.border : 'transparent',
          borderWidth: variant === 'outline' ? 1.5 : 0,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Text
          style={[styles.label, {color: getTextColor()}]}
          maxFontSizeMultiplier={1.3}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {
    minHeight: 52,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
});
