import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { IconTile } from '../../components/common/Elements';
import { Action, Card, Screen } from '../../components/common/Screen';

export default function AboutScreen() {
  const router = useRouter();
  return (
    <Screen
      title="About SarvUday"
      subtitle="A quiet digital space for mental wellness and licensed care."
    >
      <Card>
        <Text className="text-lg font-semibold text-on-surface">Why SarvUday exists</Text>
        <Text className="text-base leading-6 text-on-surface-variant">
          Navigating emotional distress is often accompanied by isolation and unnecessary friction.
          SarvUday brings private tele-counselling, a supportive 24/7 AI companion, and daily mood
          tracking into one calm workspace.
        </Text>
      </Card>
      <Card>
        <IconTile name="heart-outline" />
        <Text className="text-base font-semibold text-on-surface">Deep empathy</Text>
        <Text className="text-sm leading-6 text-on-surface-variant">
          Every check-in prompt, reflection view, and session screen is designed with gentleness and
          respect.
        </Text>
      </Card>
      <Card>
        <IconTile name="lock-closed-outline" tone="blue" />
        <Text className="text-base font-semibold text-on-surface">Privacy first</Text>
        <Text className="text-sm leading-6 text-on-surface-variant">
          Your records stay scoped to your account and encrypted in transit.
        </Text>
      </Card>
      <Card>
        <IconTile name="shield-checkmark-outline" />
        <Text className="text-base font-semibold text-on-surface">Clinical integrity</Text>
        <Text className="text-sm leading-6 text-on-surface-variant">
          Tools are grounded in evidence-informed principles and paired with verified counsellors.
        </Text>
      </Card>
      <Action title="Contact our team" onPress={() => router.push('/info/contact')} />
    </Screen>
  );
}
