export const Colors = {
  primary: '#008080', // Teal
  primaryHover: '#006666',
  primaryLight: '#e0f2f2',
  white: '#ffffff',
  gray50: '#f9fafb',
  gray100: '#f3f4f6',
  gray200: '#e5e7eb',
  gray300: '#d1d5db',
  gray400: '#9ca3af',
  gray500: '#6b7280',
  gray600: '#4b5563',
  gray700: '#374151',
  gray800: '#1f2937',
  gray900: '#111827',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  background: '#ffffff',
  text: '#1f2937',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Typography = {
  h1: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: Colors.gray900,
  },
  h2: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.gray900,
  },
  body: {
    fontSize: 16,
    color: Colors.gray600,
  },
  caption: {
    fontSize: 14,
    color: Colors.gray500,
  },
};

export default {
  Colors,
  Spacing,
  Typography,
};
