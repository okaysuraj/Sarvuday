import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { IconTile } from '../../components/common/Elements';
import { Action, Card, Screen } from '../../components/common/Screen';

export default function DisclaimerScreen() {
  const router = useRouter();
  return (
    <Screen title="Before you begin" subtitle="A little context about this space.">
      <Card>
        <IconTile name="information-circle-outline" size={56} />
        <Text className="text-xl font-semibold text-on-surface">
          Support for your everyday wellbeing
        </Text>
        <Text className="text-base leading-7 text-on-surface-variant">
          Sarvuday offers check-ins, reflections, and ways to connect with care. It doesn’t replace
          emergency services or professional medical treatment.
        </Text>
      </Card>
      <Action title="Continue" onPress={() => router.push('/auth/consent')} />
      <Action
        title="Get urgent support"
        variant="outline"
        onPress={() => router.push('/emergency/hub')}
      />
    </Screen>
  );
}
