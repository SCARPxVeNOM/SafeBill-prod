// Reusable Card component

import React from 'react';
import { View, ViewStyle } from 'react-native';
import { COLORS, SHADOWS } from '../constants';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  shadow?: 'sm' | 'base' | 'lg' | 'xl';
  padding?: 'sm' | 'md' | 'lg';
}

const Card: React.FC<CardProps> = ({
  children,
  style,
  shadow = 'base',
  padding = 'md',
}) => {
  const getCardStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      backgroundColor: COLORS.white,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: COLORS.gray[100],
    };

    const paddingStyles: Record<string, ViewStyle> = {
      sm: { padding: 12 },
      md: { padding: 16 },
      lg: { padding: 24 },
    };

    return {
      ...baseStyle,
      ...SHADOWS[shadow],
      ...paddingStyles[padding],
      ...style,
    };
  };

  return <View style={getCardStyle()}>{children}</View>;
};

export default Card;

