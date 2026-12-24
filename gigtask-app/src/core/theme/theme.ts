import { MD3LightTheme, MD3Theme } from 'react-native-paper';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const palette = {
  primary: '#1565C0',
  primaryLight: '#E3F2FD',
  secondary: '#00897B',
  secondaryLight: '#E0F2F1',
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceVariant: '#EBF0F7',
  textPrimary: '#1A202C',
  textSecondary: '#5A6577',
  textMuted: '#8893A5',
  border: '#DCE2EC',
  success: '#2E7D32',
  successBg: '#E8F5E9',
  warning: '#E65100',
  warningBg: '#FFF3E0',
  danger: '#C62828',
  dangerBg: '#FFEBEE',
  priorityHigh: '#D32F2F',
  priorityHighBg: '#FFEBEE',
  priorityMedium: '#ED6C02',
  priorityMediumBg: '#FFF4E5',
  priorityLow: '#2E7D32',
  priorityLowBg: '#E8F5E9',
} as const;

export const appTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: 12,
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.primary,
    onPrimary: '#FFFFFF',
    primaryContainer: palette.primaryLight,
    onPrimaryContainer: '#0D47A1',
    secondary: palette.secondary,
    onSecondary: '#FFFFFF',
    secondaryContainer: palette.secondaryLight,
    onSecondaryContainer: '#004D40',
    background: palette.background,
    surface: palette.surface,
    surfaceVariant: palette.surfaceVariant,
    onSurface: palette.textPrimary,
    onSurfaceVariant: palette.textSecondary,
    outline: palette.border,
    error: palette.danger,
    onError: '#FFFFFF',
    errorContainer: palette.dangerBg,
    onErrorContainer: palette.danger,
  },
};
