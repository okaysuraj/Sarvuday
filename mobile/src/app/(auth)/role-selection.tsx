import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { IconTile } from '../../components/common/Elements';
import { Action, Screen } from '../../components/common/Screen';
import { Touch } from '../../components/common/Touch';
import { useDesign } from '../../design/theme';

export default function RoleSelectionScreen() {
  const router = useRouter();
  const { colors } = useDesign();
  const [role, setRole] = useState<'patient' | 'therapist' | null>(null);
  return (
    <Screen title="What brings you here?" subtitle="Let’s make this space feel right for you.">
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Your account type"
        className="gap-4 py-3"
      >
        {(
          [
            {
              value: 'patient',
              title: 'I’m looking for support',
              description: 'Care, connection, and tools for your everyday wellbeing.',
              icon: 'heart-outline',
            },
            {
              value: 'therapist',
              title: 'I’m here to provide care',
              description: 'Connect with people and support their wellbeing.',
              icon: 'medkit-outline',
            },
          ] as const
        ).map((option) => (
          <Touch
            key={option.value}
            onPress={() => setRole(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: role === option.value }}
            className={
              'p-5 rounded-3xl gap-4 border ' +
              (role === option.value
                ? 'bg-secondary-container border-primary'
                : 'bg-surface border-transparent')
            }
          >
            <View className="flex-row items-center justify-between">
              <IconTile name={option.icon} size={52} />
              <Ionicons
                name={role === option.value ? 'checkmark-circle' : 'ellipse-outline'}
                size={24}
                color={role === option.value ? colors.primary : colors.muted}
              />
            </View>
            <Text className="text-xl font-semibold tracking-tight text-on-surface">
              {option.title}
            </Text>
            <Text className="text-base leading-6 text-on-surface-variant">
              {option.description}
            </Text>
          </Touch>
        ))}
      </View>
      <Action
        title="Continue"
        disabled={!role}
        onPress={() => {
          if (role) router.push({ pathname: '/(auth)/sign-up', params: { role } });
        }}
      />
    </Screen>
  );
}
