import React from 'react';
import { ActivityIndicator, Text } from 'react-native';
import { useDesign } from '../../design/theme';
import { Touch } from '../common/Touch';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'destructive';
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
  textClassName?: string;
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  className = '',
  textClassName = '',
}) => {
  const { colors } = useDesign();
  const styles = {
    primary: { button: 'bg-primary', text: 'text-on-primary' },
    secondary: { button: 'bg-secondary-container', text: 'text-primary' },
    outline: { button: 'bg-surface border border-outline', text: 'text-primary' },
    destructive: { button: 'bg-error', text: 'text-on-error' },
  }[variant];
  const inactive = disabled || isLoading;

  return (
    <Touch
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: isLoading }}
      onPress={onPress}
      disabled={inactive}
      className={`min-h-14 py-4 px-6 rounded-2xl items-center justify-center ${styles.button} ${className}`}
    >
      {isLoading ? (
        <ActivityIndicator
          accessibilityLabel={title}
          color={variant === 'primary' ? colors.onPrimary : colors.primary}
        />
      ) : (
        <Text className={`text-base font-semibold text-center ${styles.text} ${textClassName}`}>
          {title}
        </Text>
      )}
    </Touch>
  );
};
