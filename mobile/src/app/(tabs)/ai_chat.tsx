import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { IconTile, SectionTitle, SettingRow } from '../../components/common/Elements';
import { Action, Card, Screen } from '../../components/common/Screen';

export default function AiChatHomeScreen() {
  const router = useRouter();
  return (
    <Screen title="A moment to talk" subtitle="A little room to think out loud." back>
      <Card>
        <IconTile name="sparkles-outline" size={60} />
        <Text className="text-2xl font-semibold tracking-tight text-on-surface">
          Start wherever you are.
        </Text>
        <Text className="text-base leading-7 text-on-surface-variant">
          Reflect on your day or put a feeling into words with your AI companion.
        </Text>
        <Action title="Start a conversation" onPress={() => router.push('/chat/ai')} />
      </Card>
      <SectionTitle title="Other ways to make space" />
      <View className="bg-surface rounded-3xl overflow-hidden">
        <SettingRow
          title="A breathing pause"
          subtitle="Follow a gentle rhythm"
          icon="flower-outline"
          tone="blue"
          onPress={() => router.push('/exercises/breathing')}
        />
        <SettingRow
          title="Your own words"
          subtitle="Write a reflection in your journal"
          icon="book-outline"
          tone="lavender"
          last
          onPress={() => router.push('/journal/new')}
        />
      </View>
      <Text className="text-sm text-on-surface-variant leading-6">
        Your AI companion supports reflection and wellbeing. It doesn’t replace professional care.
      </Text>
      <Action
        title="Get urgent support"
        variant="outline"
        onPress={() => router.push('/emergency/hub')}
      />
    </Screen>
  );
}
