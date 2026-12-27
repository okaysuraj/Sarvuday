import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { trackingApi } from '../../api/tracking';
import { IconTile } from '../../components/common/Elements';
import { Action, Card, Screen } from '../../components/common/Screen';
import { Touch } from '../../components/common/Touch';
import { CustomInput } from '../../components/forms/CustomInput';
import { errorMessage } from '../../hooks/use-api-resource';

const STATES = ['Subdued', 'Neutral', 'Relieved'] as const;

export default function SessionNotesScreen() {
  const router = useRouter();
  const [notes, setNotes] = useState('');
  const [mood, setMood] = useState<string>('');
  const [takeaway, setTakeaway] = useState('');
  const [takeaways, setTakeaways] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const addTakeaway = () => {
    if (!takeaway.trim()) return;
    setTakeaways((prev) => [...prev, takeaway.trim()]);
    setTakeaway('');
  };

  const save = async () => {
    if (saving || (!notes.trim() && !takeaways.length)) return;
    setSaving(true);
    setError('');
    try {
      await trackingApi.submitJournal({
        text: [
          notes.trim(),
          mood ? `Post-session state: ${mood}` : '',
          takeaways.length ? 'Key takeaways:\n' + takeaways.map((t) => `- ${t}`).join('\n') : '',
        ]
          .filter(Boolean)
          .join('\n\n'),
      });
      setSaved(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  if (saved) {
    return (
      <Screen title="Reflection saved" subtitle="Your personal session notes are in your journal.">
        <Card>
          <IconTile name="checkmark-circle-outline" size={56} />
          <Text accessibilityLiveRegion="polite" className="text-base text-on-surface">
            Saved to your private journal.
          </Text>
          <Action title="View your journal" onPress={() => router.dismissTo('/(tabs)/journal')} />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen
      title="Session reflection"
      subtitle="Save personal thoughts and takeaways to your private journal."
      keyboard
    >
      <CustomInput
        label="Reflections"
        placeholder="What stood out from your session today…"
        multiline
        textAlignVertical="top"
        className="min-h-40"
        value={notes}
        onChangeText={setNotes}
      />

      <Card>
        <Text className="text-sm font-semibold text-on-surface">How do you feel afterward?</Text>
        <View className="flex-row flex-wrap gap-2">
          {STATES.map((item) => {
            const active = mood === item;
            return (
              <Touch
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setMood(active ? '' : item)}
                className={
                  'px-4 py-2.5 rounded-full ' + (active ? 'bg-primary' : 'bg-surface-container')
                }
              >
                <Text
                  className={
                    'text-sm font-medium ' + (active ? 'text-on-primary' : 'text-on-surface')
                  }
                >
                  {item}
                </Text>
              </Touch>
            );
          })}
        </View>
      </Card>

      <Card>
        <Text className="text-sm font-semibold text-on-surface">Key takeaways</Text>
        {takeaways.map((item, idx) => (
          <View key={idx} className="flex-row items-center justify-between gap-2">
            <Text className="flex-1 text-sm text-on-surface">• {item}</Text>
            <Touch
              accessibilityLabel="Remove takeaway"
              onPress={() => setTakeaways((prev) => prev.filter((_, i) => i !== idx))}
              className="px-2 py-1"
            >
              <Text className="text-xs text-error">Remove</Text>
            </Touch>
          </View>
        ))}
        <CustomInput
          label="Add takeaway"
          placeholder="One helpful insight…"
          value={takeaway}
          onChangeText={setTakeaway}
          onSubmitEditing={addTakeaway}
        />
        <Action
          title="Add point"
          variant="secondary"
          disabled={!takeaway.trim()}
          onPress={addTakeaway}
        />
      </Card>

      {!!error && (
        <Text accessibilityRole="alert" className="text-sm text-error">
          {error}
        </Text>
      )}
      <Action
        title={saving ? 'Saving…' : 'Save reflection'}
        isLoading={saving}
        disabled={!notes.trim() && !takeaways.length}
        onPress={() => void save()}
      />
    </Screen>
  );
}
