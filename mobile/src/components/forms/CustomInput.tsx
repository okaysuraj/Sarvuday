import React, { useState } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';
import { useDesign } from '../../design/theme';

interface CustomInputProps extends TextInputProps {
  label: string;
  error?: string;
  containerClassName?: string;
}

export const CustomInput: React.FC<CustomInputProps> = ({
  label,
  error,
  containerClassName = '',
  accessibilityLabel = label,
  onFocus,
  onBlur,
  className = '',
  style,
  ...props
}) => {
  const [focused, setFocused] = useState(false);
  const { colors } = useDesign();
  return (
    <View className={`w-full ${containerClassName}`}>
      <Text className="text-on-surface text-sm font-medium mb-2">{label}</Text>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        className={`w-full min-h-14 bg-surface px-4 py-4 rounded-2xl border text-base text-on-surface ${className}`}
        style={[
          { borderColor: error ? colors.error : focused ? colors.primary : colors.line },
          style,
        ]}
        placeholderTextColor={colors.muted}
        selectionColor={colors.primary}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        {...props}
      />
      {error ? (
        <Text accessibilityRole="alert" className="text-error text-xs font-label-md mt-1">
          {error}
        </Text>
      ) : null}
    </View>
  );
};
