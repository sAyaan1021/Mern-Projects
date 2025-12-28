// Theme configuration - Easy to change colors from one place
export type AppType = 'school' | 'institute';

export interface ThemeColors {
  primary: string;
  primaryDark: string;
  primaryLight: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
  success: string;
  warning: string;
  gradient: string[];
}

export const themes: Record<AppType, ThemeColors> = {
  school: {
    primary: '#2563eb', // Bright blue
    primaryDark: '#1e40af',
    primaryLight: '#60a5fa',
    secondary: '#A073E5', // Purple accent
    background: '#ffffff',
    surface: '#f8fafc',
    text: '#1e293b',
    textSecondary: '#64748b',
    border: '#e2e8f0',
    error: '#ef4444',
    success: '#10b981',
    warning: '#f59e0b',
    gradient: ['#2563eb', '#60a5fa', '#93c5fd'], // Bright blue gradient
  },
  institute: {
    primary: '#6b21a8', // Dark purple
    primaryDark: '#7c3aed',
    primaryLight: '#a855f7',
    secondary: '#8b5cf6',
    background: '#ffffff',
    surface: '#faf5ff',
    text: '#1e293b',
    textSecondary: '#64748b',
    border: '#e9d5ff',
    error: '#ef4444',
    success: '#10b981',
    warning: '#f59e0b',
    gradient: ['#6b21a8', '#a855f7', '#c084fc'], // Dark purple gradient
  },
};

export const getTheme = (appType: AppType): ThemeColors => {
  return themes[appType];
};

// Common styles
export const commonStyles = {
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  shadowLarge: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
};

