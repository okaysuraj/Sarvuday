import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { trackingApi } from '../../api/tracking';
import { errorMessage } from '../../hooks/use-api-resource';
import { IconTile } from '../common/Elements';
import { ProgressBar } from '../common/ProgressBar';
import { Action, Card, Screen } from '../common/Screen';
import { StepContent } from '../common/StepContent';
import { CustomInput } from '../forms/CustomInput';

const steps = [
  {
    title: 'The situation',
    prompt: 'What happened? Describe the moment you’d like to reflect on.',
    placeholder: 'A moment from your day…',
  },
  {
    title: 'The thought',
    prompt: 'What went through your mind at the time?',
    placeholder: 'I found myself thinking…',
  },
  {
    title: 'The feeling',
    prompt: 'What feelings did you notice? Use your own words.',
    placeholder: 'In that moment I felt…',
  },
  {
    title: 'Another perspective',
    prompt: 'Is there another way you might look at this situation?',
    placeholder: 'Another possibility might be…',
  },
];

export default function ThoughtReflection() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(['', '', '', '']);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const save = async () => {
    if (saving || !values.some((value) => value.trim())) return;
    setSaving(true);
    setError('');
    try {
      await trackingApi.submitJournal({
        text: steps
          .map((item, index) => item.title + ':\n' + (values[index].trim() || 'Not added'))
          .join('\n\n'),
      });
      setSaved(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };
  if (saved)
    return (
      <Screen title="A little perspective" subtitle="You made time to reflect.">
        <Card>
          <IconTile name="checkmark-circle-outline" size={60} />
          <Text accessibilityLiveRegion="polite" className="text-lg font-semibold text-on-surface">
            Your thought reflection is saved
          </Text>
          <Text className="text-base text-on-surface-variant leading-6">
            You can come back to it in your journal.
          </Text>
          <Action title="View your journal" onPress={() => router.dismissTo('/(tabs)/journal')} />
          <Action
            title="Back to your tools"
            variant="outline"
            onPress={() => router.dismissTo('/library')}
          />
        </Card>
      </Screen>
    );
  return (
    <Screen
      title="A thought, reconsidered"
      subtitle="Four small steps. Take the time you need."
      keyboard
      resetKey={step}
      footer={
        <View className="gap-3">
          {step > 0 && (
            <Action
              title="Previous step"
              variant="outline"
              disabled={saving}
              onPress={() => setStep((current) => current - 1)}
            />
          )}
          <Action
            title={step === 3 ? 'Save reflection to journal' : 'Continue'}
            isLoading={saving}
            disabled={step === 3 && !values.some((value) => value.trim())}
            onPress={() => (step === 3 ? void save() : setStep((current) => current + 1))}
          />
        </View>
      }
    >
      <Text
        accessibilityLiveRegion="polite"
        className="text-xs font-semibold tracking-wide text-primary"
      >
        STEP {step + 1} OF 4
      </Text>
      <ProgressBar value={(step + 1) / 4} label="Thought reflection progress" />
      <StepContent step={step}>
        <Card>
          <Text accessibilityRole="header" className="text-xl font-semibold text-on-surface">
            {steps[step].title}
          </Text>
          <Text className="text-base leading-7 text-on-surface-variant">{steps[step].prompt}</Text>
        </Card>
        <CustomInput
          label={steps[step].title}
          placeholder={steps[step].placeholder}
          multiline
          textAlignVertical="top"
          className="min-h-48"
          maxLength={4000}
          value={values[step]}
          onChangeText={(value) =>
            setValues((current) => current.map((item, index) => (index === step ? value : item)))
          }
        />
      </StepContent>
      {!!error && (
        <Text accessibilityRole="alert" className="text-sm text-error leading-6">
          {error}
        </Text>
      )}
      <Text className="text-sm leading-6 text-on-surface-variant">
        You can go back and change any step. This exercise supports reflection; it doesn’t replace
        professional care.
      </Text>
    </Screen>
  );
}
