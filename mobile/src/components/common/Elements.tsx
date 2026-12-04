import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Text, View } from 'react-native';
import { useDesign } from '../../design/theme';
import { Touch } from './Touch';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

export function IconTile({
  name,
  tone = 'green',
  size = 44,
}: {
  name: IconName;
  tone?: 'green' | 'blue' | 'lavender' | 'pink';
  size?: number;
}) {
  const { colors } = useDesign();
  const background = {
    green: colors.soft,
    blue: colors.blueSoft,
    lavender: colors.lavender,
    pink: colors.pink,
  }[tone];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        backgroundColor: background,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons
        name={name}
        size={size * 0.48}
        color={tone === 'blue' ? colors.secondary : colors.primary}
      />
    </View>
  );
}

export function SectionTitle({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View className="flex-row items-center justify-between gap-3 mt-3 mb-1">
      <Text
        accessibilityRole="header"
        className="text-xl font-bold tracking-tight text-on-surface flex-1"
      >
        {title}
      </Text>
      {action && onPress && (
        <Touch onPress={onPress} className="min-h-11 justify-center">
          <Text className="text-primary text-sm font-semibold">{action}</Text>
        </Touch>
      )}
    </View>
  );
}

export function SettingRow({
  title,
  subtitle,
  icon,
  tone,
  onPress,
  last = false,
  destructive = false,
}: {
  title: string;
  subtitle?: string;
  icon: IconName;
  tone?: 'green' | 'blue' | 'lavender' | 'pink';
  onPress: () => void;
  last?: boolean;
  destructive?: boolean;
}) {
  const { colors } = useDesign();
  return (
    <Touch onPress={onPress} accessibilityLabel={title} className="px-4">
      <View className={`flex-row items-center gap-3 py-4 ${last ? '' : 'border-b border-outline'}`}>
        <IconTile name={icon} tone={tone} size={36} />
        <View className="flex-1">
          <Text
            className={`text-base font-medium ${destructive ? 'text-error' : 'text-on-surface'}`}
          >
            {title}
          </Text>
          {subtitle && <Text className="text-sm text-on-surface-variant mt-1">{subtitle}</Text>}
        </View>
        <Ionicons name="chevron-forward" size={17} color={colors.muted} />
      </View>
    </Touch>
  );
}

export function EmptyState({
  icon,
  title,
  message,
}: {
  icon: IconName;
  title: string;
  message: string;
}) {
  return (
    <View className="items-center px-5 py-8 gap-3">
      <IconTile name={icon} size={56} />
      <Text className="text-lg font-semibold text-on-surface text-center">{title}</Text>
      <Text className="text-base leading-6 text-on-surface-variant text-center max-w-sm">
        {message}
      </Text>
    </View>
  );
}
