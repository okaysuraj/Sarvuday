import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { IconTile } from '../../components/common/Elements';
import { Action, Card, Screen } from '../../components/common/Screen';

export default function CommunityGuidelinesScreen() {
  const router = useRouter();
  return (
    <Screen title="A kinder space" subtitle="A few things that help us look after each other.">
      <Card>
        <IconTile name="people-outline" size={56} />
        <Text className="text-xl font-semibold text-on-surface">Everyone deserves respect.</Text>
        <Text className="text-base leading-7 text-on-surface-variant">
          Share your own experiences. Listen with care. Different experiences and perspectives are
          welcome.
        </Text>
      </Card>
      <Card>
        <Text className="text-lg font-semibold text-on-surface">Protect each other’s privacy</Text>
        <Text className="text-base leading-7 text-on-surface-variant">
          Keep personal contact details, identifying information, and other people’s private stories
          out of your posts.
        </Text>
      </Card>
      <Card>
        <Text className="text-lg font-semibold text-on-surface">Give people a choice</Text>
        <Text className="text-base leading-7 text-on-surface-variant">
          Use a content warning for sensitive topics. Avoid harassment, threats, or telling others
          what medication or treatment to use.
        </Text>
      </Card>
      <Action title="Back to the community" onPress={() => router.dismissTo('/(tabs)/community')} />
      <Action
        title="Get urgent support"
        variant="outline"
        onPress={() => router.push('/emergency/hub')}
      />
    </Screen>
  );
}
