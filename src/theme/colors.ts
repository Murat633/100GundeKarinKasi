export const BrandColors = {
  primary: '#173D32',
  primaryLight: '#215446',
  energy: '#B9F35A',
  energyDark: '#9AD938',
  orange: '#FF855E',
  lightBg: '#F5F7F3',
  lightCard: '#FFFFFF',
  lightBorder: '#E2E7E0',
  lightText: '#17231D',
  secondaryText: '#5F6D65', // WCAG AA >= 4.5:1 on #FFFFFF and #F5F7F3
  mutedText: '#728078',
  darkBg: '#0D1713',
  darkCard: '#17231D',
  darkCardElevated: '#1F2E27',
  darkBorder: '#273830',
  darkText: '#F4F7F2',
  darkSecondaryText: '#A8B5AD',
  success: '#2E8B57',
  warning: '#E59524',
  danger: '#D94B4B',
  white: '#FFFFFF',
};

export interface AppTheme {
  isDark: boolean;
  colors: {
    background: string;
    card: string;
    cardElevated: string;
    border: string;
    primary: string;
    accent: string;
    accentText: string;
    orange: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    success: string;
    warning: string;
    danger: string;
    tabBar: string;
    statusBar: 'dark-content' | 'light-content';
  };
}

export const LightTheme: AppTheme = {
  isDark: false,
  colors: {
    background: BrandColors.lightBg,
    card: BrandColors.lightCard,
    cardElevated: '#EDF1EB',
    border: BrandColors.lightBorder,
    primary: BrandColors.primary,
    accent: BrandColors.energy,
    accentText: BrandColors.lightText,
    orange: BrandColors.orange,
    text: BrandColors.lightText,
    textSecondary: BrandColors.secondaryText,
    textMuted: BrandColors.mutedText,
    success: BrandColors.success,
    warning: BrandColors.warning,
    danger: BrandColors.danger,
    tabBar: BrandColors.lightCard,
    statusBar: 'dark-content',
  },
};

export const DarkTheme: AppTheme = {
  isDark: true,
  colors: {
    background: BrandColors.darkBg,
    card: BrandColors.darkCard,
    cardElevated: BrandColors.darkCardElevated,
    border: BrandColors.darkBorder,
    primary: BrandColors.energy,
    accent: BrandColors.energy,
    accentText: BrandColors.lightText,
    orange: BrandColors.orange,
    text: BrandColors.darkText,
    textSecondary: BrandColors.darkSecondaryText,
    textMuted: '#8B9A91',
    success: '#56C282',
    warning: '#F0AD4E',
    danger: '#EF6C6C',
    tabBar: BrandColors.darkCard,
    statusBar: 'light-content',
  },
};
