import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MOODS } from '../../components/common/MoodSelector';
import { Action, Card, RequestState, Screen } from '../../components/common/Screen';
import { useApiResource } from '../../hooks/use-api-resource';

export default function MoodScreen() {
  const router = useRouter();
  const state = useApiResource<any[]>('/user/tracking/mood/history');
  return (
    <Screen title="Your check-ins" subtitle="Every feeling is part of your story.">
      <Action
        title="How are you feeling today?"
        onPress={() => router.push('/tracking/mood-check-in')}
      />
      <RequestState
        loading={state.loading}
        error={state.error}
        retry={state.reload}
        empty={
          !state.loading && !state.error && !state.data?.length
            ? 'Your saved check-ins will appear here. Start with how you feel today.'
            : undefined
        }
      />
      {state.data?.map((item) => (
        <Card key={item.id}>
          <Text className="text-xl text-on-surface font-semibold">
            {MOODS[Number(item.mood)]?.emoji} {MOODS[Number(item.mood)]?.label || 'Check-in'}
          </Text>
          <Text className="text-sm text-on-surface-variant">
            {new Date(item.created_at).toLocaleString()}
          </Text>
          {!!item.notes && (
            <Text className="text-base leading-6 text-on-surface">{item.notes}</Text>
          )}
        </Card>
      ))}
    </Screen>
  );
}
