import React, { ReactNode } from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme } from 'context/ThemeContext';
import { commonStyles } from 'config/theme';

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: ViewStyle;
  elevated?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  style,
  elevated = true,
}) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        {
          backgroundColor: theme.surface,
          borderRadius: commonStyles.borderRadius.lg,
          padding: commonStyles.spacing.md,
          borderWidth: 1,
          borderColor: theme.border,
        },
        elevated && commonStyles.shadow,
        style,
      ]}
      className={className}
    >
      {children}
    </View>
  );
};

