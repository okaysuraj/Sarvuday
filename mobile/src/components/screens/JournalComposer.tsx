import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { trackingApi } from '../../api/tracking';
import { useDesign } from '../../design/theme';
import { errorMessage } from '../../hooks/use-api-resource';
import { IconTile } from '../common/Elements';
import { Action, Card, Screen } from '../common/Screen';
import { Touch } from '../common/Touch';

const FACTORS = ['Work', 'Family', 'Sleep', 'Health', 'Money', 'Relationships'];

export default function JournalComposer() {
  const router = useRouter();
  const { colors } = useDesign();
  const { moodIndex, emotions } = useLocalSearchParams<{ moodIndex?: string; emotions?: string }>();
  const [entry, setEntry] = useState('');
  const [factors, setFactors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const moodSaved = useRef(false);
  const busy = useRef(false);
  const save = async () => {
    if (busy.current || !entry.trim()) return;
    busy.current = true;
    setSaving(true);
    setError('');
    try {
      if (moodIndex !== undefined && /^[0-4]$/.test(moodIndex) && !moodSaved.current) {
        const emotionList = emotions
          ? emotions
              .split(',')
              .map((value) => value.trim())
              .filter(Boolean)
          : undefined;
        await trackingApi.logMood({
          moodIndex: Number(moodIndex),
          notes: emotions || undefined,
          emotions: emotionList?.length ? emotionList : undefined,
        });
        moodSaved.current = true;
      }
      await trackingApi.submitJournal({
        text: entry.trim(),
        triggers: factors.length ? factors : undefined,
      });
      setSaved(true);
    } catch (cause) {
      setError(
        (moodSaved.current ? 'Your mood is saved. Your reflection still needs saving. ' : '') +
          errorMessage(cause),
      );
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };
  if (saved)
    return (
      <Screen title="A little lighter." subtitle="You made time for yourself.">
        <Card>
          <IconTile name="checkmark-circle-outline" size={64} />
          <Text accessibilityLiveRegion="polite" className="text-xl font-semibold text-on-surface">
            Your reflection is saved
          </Text>
          <Text className="text-base leading-6 text-on-surface-variant">
            You can revisit it in your journal whenever you’d like.
          </Text>
          <Action title="View your journal" onPress={() => router.replace('/(tabs)/journal')} />
          <Action
            title="Back to Today"
            variant="outline"
            onPress={() => router.replace('/(tabs)')}
          />
        </Card>
      </Screen>
    );
  return (
    <Screen
      title="Let it out"
      subtitle={new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      })}
      keyboard
    >
      <View className="bg-tertiary-container rounded-3xl p-5 flex-row gap-3 items-start">
        <IconTile name="bulb-outline" tone="blue" size={36} />
        <View className="flex-1">
          <Text className="text-xs font-semibold text-primary mb-2">A THOUGHT TO START WITH</Text>
          <Text className="text-lg font-semibold leading-6 text-on-surface">
            What’s been taking up space in your mind?
          </Text>
        </View>
      </View>
      <View className="bg-surface rounded-3xl p-5 gap-3">
        <Text className="text-base font-semibold text-on-surface">Your reflection</Text>
        <TextInput
          accessibilityLabel="Your reflection"
          value={entry}
          onChangeText={setEntry}
          placeholder="Start anywhere. This space is yours."
          placeholderTextColor={colors.muted}
          selectionColor={colors.primary}
          multiline
          textAlignVertical="top"
          maxLength={20000}
          className="text-base leading-7 text-on-surface min-h-64"
        />
      </View>
      <View className="gap-3 py-2">
        <Text className="text-base font-semibold text-on-surface">
          What’s been part of your day?
        </Text>
        <Text className="text-sm text-on-surface-variant">
          Add a little context, if you’d like.
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {FACTORS.map((factor) => (
            <Touch
              key={factor}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: factors.includes(factor) }}
              onPress={() =>
                setFactors((current) =>
                  current.includes(factor)
                    ? current.filter((item) => item !== factor)
                    : [...current, factor],
                )
              }
              className={
                'min-h-11 px-4 py-3 rounded-full ' +
                (factors.includes(factor) ? 'bg-primary' : 'bg-surface')
              }
            >
              <Text
                className={
                  'text-sm font-medium ' +
                  (factors.includes(factor) ? 'text-on-primary' : 'text-on-surface')
                }
              >
                {factor}
              </Text>
            </Touch>
          ))}
        </View>
      </View>
      {!!error && (
        <Text accessibilityRole="alert" className="text-error text-sm leading-5">
          {error}
        </Text>
      )}
      <Action
        title="Save reflection"
        onPress={() => void save()}
        disabled={!entry.trim()}
        isLoading={saving}
      />
      <View className="flex-row items-center justify-center gap-2">
        <Ionicons name="book-outline" size={14} color={colors.muted} />
        <Text className="text-xs text-on-surface-variant">One moment. In your own words.</Text>
      </View>
    </Screen>
  );
}
