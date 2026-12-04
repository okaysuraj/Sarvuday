import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { EmptyState, IconTile } from '../../components/common/Elements';
import { Action, Card, RequestState, Screen } from '../../components/common/Screen';
import { Touch } from '../../components/common/Touch';
import { useDesign } from '../../design/theme';
import { useApiResource } from '../../hooks/use-api-resource';

export default function JournalListScreen() {
  const router = useRouter();
  const { colors } = useDesign();
  const state = useApiResource<any[]>('/user/tracking/journal');
  return (
    <Screen
      title="Your journal"
      subtitle="A place for everything on your mind."
      accessory={
        <Touch
          onPress={() => router.push('/journal/new')}
          accessibilityLabel="Write a journal entry"
          className="w-11 h-11 rounded-full bg-surface items-center justify-center"
        >
          <Ionicons name="add" size={25} color={colors.primary} />
        </Touch>
      }
    >
      <View className="bg-tertiary-container rounded-3xl p-5 gap-3">
        <IconTile name="book-outline" tone="blue" />
        <Text className="text-xl font-semibold tracking-tight text-on-surface">
          What made space for a smile today?
        </Text>
        <Text className="text-sm leading-5 text-on-surface-variant">
          A small moment counts. Start wherever you are.
        </Text>
        <Action
          title="Write a reflection"
          variant="outline"
          onPress={() => router.push('/journal/new')}
        />
      </View>
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {!state.loading && !state.error && !state.data?.length && (
        <EmptyState
          icon="journal-outline"
          title="Your story starts with a word"
          message="You don’t need the right words. Give your thoughts a little room, and come back to them anytime."
        />
      )}
      {state.data?.map((entry) => (
        <Card key={entry.id}>
          <View className="flex-row items-center gap-2">
            <Ionicons name="calendar-outline" size={14} color={colors.muted} />
            <Text className="text-xs font-medium text-on-surface-variant">
              {new Date(entry.created_at).toLocaleString(undefined, {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </Text>
          </View>
          <Text className="text-base text-on-surface leading-7" selectable>
            {entry.content}
          </Text>
        </Card>
      ))}
    </Screen>
  );
}
