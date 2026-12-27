import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { Action, Card, RequestState, Screen } from '../../components/common/Screen';
import { useApiResource } from '../../hooks/use-api-resource';

const MOOD_LABELS = ['Low', 'Down', 'Neutral', 'Good', 'Great'];
const MOOD_INDEX: Record<string, number> = {
  low: 0,
  very_bad: 0,
  down: 1,
  bad: 1,
  neutral: 2,
  good: 3,
  great: 4,
  very_good: 4,
};

function toMoodIndex(value: unknown): number | null {
  if (typeof value === 'number' && value >= 0 && value <= 4) return value;
  if (typeof value === 'string') {
    const key = value.toLowerCase();
    if (key in MOOD_INDEX) return MOOD_INDEX[key];
    const num = Number(key);
    if (!Number.isNaN(num) && num >= 0 && num <= 4) return num;
  }
  return null;
}

export default function MoodCalendarScreen() {
  const router = useRouter();
  const state = useApiResource<any[]>('/user/tracking/mood/history');
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const byDay: Record<number, any> = {};

  for (const record of Array.isArray(state.data) ? state.data : []) {
    const date = new Date(record.created_at);
    if (date.getFullYear() === year && date.getMonth() === month) {
      const day = date.getDate();
      if (!byDay[day]) byDay[day] = record;
    }
  }

  const monthLabel = now.toLocaleString(undefined, { month: 'long', year: 'numeric' });
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <Screen
      title="Mood calendar"
      subtitle={monthLabel}
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      <Card>
        <View className="flex-row flex-wrap gap-2">
          {days.map((day) => {
            const entry = byDay[day];
            const idx = entry ? toMoodIndex(entry.mood) : null;
            return (
              <View
                key={day}
                className={
                  'w-[12%] min-w-[40px] aspect-square rounded-xl items-center justify-center ' +
                  (entry ? 'bg-secondary-container' : 'bg-surface-container')
                }
              >
                <Text className="text-xs font-semibold text-on-surface tabular-nums">{day}</Text>
                {idx !== null && (
                  <Text className="text-[10px] text-primary" numberOfLines={1}>
                    {MOOD_LABELS[idx].slice(0, 3)}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      </Card>
      <Action
        title="Log today's mood"
        onPress={() => router.push('/tracking/mood-check-in')}
      />
    </Screen>
  );
}
