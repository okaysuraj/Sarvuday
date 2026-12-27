import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { Action, Card, RequestState, Screen } from '../../components/common/Screen';
import { useApiResource } from '../../hooks/use-api-resource';

function withinDays(items: any[], days: number): any[] {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return items.filter((item) => {
    const raw = item.created_at || item.date;
    return raw && new Date(raw).getTime() >= cutoff;
  });
}

function mean(values: number[]): string {
  if (!values.length) return 'Not recorded';
  return (values.reduce((sum, n) => sum + n, 0) / values.length).toFixed(1);
}

export default function WeeklyReportScreen() {
  const router = useRouter();
  const moods = useApiResource<any[]>('/user/tracking/mood/history');
  const sleep = useApiResource<any[]>('/user/tracking/sleep');
  const journal = useApiResource<any[]>('/user/tracking/journal');

  const weekMoods = withinDays(Array.isArray(moods.data) ? moods.data : [], 7);
  const weekSleep = withinDays(Array.isArray(sleep.data) ? sleep.data : [], 7);
  const weekJournals = withinDays(Array.isArray(journal.data) ? journal.data : [], 7);

  const numericMoods = weekMoods
    .map((m) => (typeof m.mood === 'number' ? m.mood : Number(m.mood)))
    .filter((n) => Number.isFinite(n));
  const sleepHours = weekSleep
    .map((s) => Number(s.duration_hours))
    .filter((n) => Number.isFinite(n));
  const anxietyValues = weekMoods
    .map((m) => Number(m.anxiety_level))
    .filter((n) => Number.isFinite(n));

  return (
    <Screen
      title="Weekly report"
      subtitle="Summary of your saved records from the last 7 days."
      onRefresh={() => {
        moods.reload();
        sleep.reload();
        journal.reload();
      }}
      refreshing={moods.refreshing || sleep.refreshing || journal.refreshing}
    >
      <RequestState
        loading={moods.loading || sleep.loading || journal.loading}
        error={moods.error || sleep.error || journal.error}
        retry={() => {
          moods.reload();
          sleep.reload();
          journal.reload();
        }}
      />

      <View className="gap-4">
        <Card>
          <Text className="text-sm text-on-surface-variant">Average mood (0–4)</Text>
          <Text className="text-3xl font-bold text-on-surface tabular-nums">
            {mean(numericMoods)}
          </Text>
          <Text className="text-xs text-on-surface-variant">{weekMoods.length} check-ins</Text>
        </Card>

        <Card>
          <Text className="text-sm text-on-surface-variant">Average sleep</Text>
          <Text className="text-3xl font-bold text-on-surface tabular-nums">
            {sleepHours.length ? `${mean(sleepHours)} hrs` : 'Not recorded'}
          </Text>
          <Text className="text-xs text-on-surface-variant">{weekSleep.length} logs</Text>
        </Card>

        <Card>
          <Text className="text-sm text-on-surface-variant">Average anxiety (0–10)</Text>
          <Text className="text-3xl font-bold text-on-surface tabular-nums">
            {mean(anxietyValues)}
          </Text>
        </Card>

        <Card>
          <Text className="text-sm text-on-surface-variant">Journal reflections</Text>
          <Text className="text-3xl font-bold text-on-surface tabular-nums">
            {weekJournals.length}
          </Text>
        </Card>
      </View>

      <Text className="text-xs text-on-surface-variant leading-5">
        This summary reflects only saved account entries and is not a clinical assessment.
      </Text>
      <Action title="Open full progress" onPress={() => router.push('/tracking/history')} />
    </Screen>
  );
}
