import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { EmptyState, IconTile } from '../../components/common/Elements';
import { Action, Card, RequestState, Screen } from '../../components/common/Screen';
import { useApiResource } from '../../hooks/use-api-resource';

function dateKey(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export default function TodaySnapshotScreen() {
  const router = useRouter();
  const state = useApiResource<any[]>('/user/tracking/mood/history');
  const todayKey = dateKey(new Date());
  const record = Array.isArray(state.data)
    ? state.data.find((item) => item.created_at && dateKey(item.created_at) === todayKey)
    : null;

  return (
    <Screen
      title="Today's check-in"
      subtitle="Your latest saved mood snapshot for today."
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {!state.loading && !state.error && !record && (
        <EmptyState
          icon="heart-outline"
          title="No check-in today"
          message="Take a quiet moment to record how you are feeling today."
        />
      )}
      {record && (
        <Card>
          <IconTile name="happy-outline" />
          <Text className="text-lg font-semibold text-on-surface">
            Mood: {String(record.mood ?? 'Recorded')}
          </Text>
          {record.energy_level != null && (
            <Text className="text-sm text-on-surface-variant">
              Energy (0–10): {record.energy_level}
            </Text>
          )}
          {record.anxiety_level != null && (
            <Text className="text-sm text-on-surface-variant">
              Anxiety (0–10): {record.anxiety_level}
            </Text>
          )}
          {!!record.notes && <Text className="text-sm text-on-surface leading-6">{record.notes}</Text>}
          <Text className="text-xs text-on-surface-variant">
            {new Date(record.created_at).toLocaleString()}
          </Text>
        </Card>
      )}
      <Action title="Add a check-in" onPress={() => router.push('/tracking/mood-check-in')} />
    </Screen>
  );
}
