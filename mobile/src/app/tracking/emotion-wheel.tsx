import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { trackingApi } from '../../api/tracking';
import { Action, Card, Screen } from '../../components/common/Screen';
import { Touch } from '../../components/common/Touch';
import { errorMessage } from '../../hooks/use-api-resource';

const EMOTIONS = [
  'Joyful',
  'Content',
  'Proud',
  'Accepted',
  'Hopeful',
  'Peaceful',
  'Anxious',
  'Overwhelmed',
  'Scared',
  'Insecure',
  'Angry',
  'Frustrated',
  'Annoyed',
  'Restless',
  'Sad',
  'Lonely',
  'Guilty',
  'Disappointed',
  'Surprised',
  'Confused',
  'Grateful',
  'Excited',
];
export default function EmotionWheelScreen() {
  const router = useRouter();
  const { moodIndex } = useLocalSearchParams<{ moodIndex?: string }>();
  const [emotions, setEmotions] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const valid = moodIndex !== undefined && /^[0-4]$/.test(moodIndex);
  const save = async () => {
    if (!valid || busy.current) return;
    busy.current = true;
    setSaving(true);
    setError('');
    try {
      await trackingApi.logMood({
        moodIndex: Number(moodIndex),
        notes: emotions.length ? emotions.join(', ') : undefined,
        emotions: emotions.length ? emotions : undefined,
      });
      setSaved(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };
  if (saved)
    return (
      <Screen title="You checked in." subtitle="That’s a little act of care.">
        <Card>
          <Text accessibilityLiveRegion="polite" className="text-xl font-semibold text-on-surface">
            Your mood is saved
          </Text>
          <Text className="text-base leading-6 text-on-surface-variant">
            Every check-in helps you notice your own patterns over time.
          </Text>
          <Action title="Back to Today" onPress={() => router.replace('/(tabs)')} />
        </Card>
      </Screen>
    );
  return (
    <Screen
      title="Name the feeling"
      subtitle="Sometimes there’s more than one. Choose up to three, or save your mood as it is."
    >
      <Text accessibilityLiveRegion="polite" className="text-sm font-semibold text-primary">
        {emotions.length} of 3 selected
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {EMOTIONS.map((emotion) => {
          const selected = emotions.includes(emotion);
          return (
            <Touch
              key={emotion}
              accessibilityRole="checkbox"
              accessibilityState={{
                checked: selected,
                disabled: !selected && emotions.length === 3,
              }}
              disabled={!selected && emotions.length === 3}
              onPress={() =>
                setEmotions((current) =>
                  selected ? current.filter((value) => value !== emotion) : [...current, emotion],
                )
              }
              className={
                'min-h-12 px-4 py-3 rounded-2xl ' + (selected ? 'bg-primary' : 'bg-surface')
              }
            >
              <Text
                className={
                  'text-base font-medium ' + (selected ? 'text-on-primary' : 'text-on-surface')
                }
              >
                {emotion}
              </Text>
            </Touch>
          );
        })}
      </View>
      {!valid && (
        <Text accessibilityRole="alert" className="text-error">
          Choose a mood before saving your check-in.
        </Text>
      )}
      {!!error && (
        <Text accessibilityRole="alert" className="text-error text-sm">
          {error}
        </Text>
      )}
      <View className="gap-3 mt-5">
        <Action
          title="Save check-in"
          onPress={() => void save()}
          isLoading={saving}
          disabled={!valid}
        />
        <Action
          title="Add a reflection"
          variant="outline"
          disabled={!valid || saving}
          onPress={() =>
            router.push({
              pathname: '/tracking/journal',
              params: { moodIndex, emotions: emotions.join(', ') },
            })
          }
        />
      </View>
      <Text className="text-sm text-center text-on-surface-variant leading-6">
        A few honest words are enough.
      </Text>
    </Screen>
  );
}
