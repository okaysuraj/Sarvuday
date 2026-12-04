import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { userApi } from '../../api/user';
import { errorMessage, useApiResource } from '../../hooks/use-api-resource';
import { ChoiceRow } from '../common/ChoiceRow';
import { IconTile, SectionTitle } from '../common/Elements';
import { ProgressBar } from '../common/ProgressBar';
import { Action, Card, RequestState, Screen } from '../common/Screen';
import { CustomInput } from '../forms/CustomInput';

type Stage = 'history' | 'symptoms' | 'reflection' | 'stress' | 'preferences';
const stages: Stage[] = ['history', 'symptoms', 'reflection', 'stress', 'preferences'];
const settings = {
  history: {
    title: 'A little context',
    subtitle: 'Share the background you’d like your care team to know.',
    field: 'mental_health_history',
    options: [
      'Anxiety',
      'Depression',
      'ADHD',
      'Bipolar Disorder',
      'PTSD',
      'OCD',
      'None of the above',
    ],
    next: '/patient/current_symptoms',
  },
  symptoms: {
    title: 'What have you noticed?',
    subtitle: 'Choose what’s been part of your days recently.',
    field: 'symptoms',
    options: [
      'Low energy',
      'Sleep issues',
      'Anxious thoughts',
      'Mood changes',
      'Appetite changes',
      'Withdrawing from others',
      'Difficulty focusing',
      'Feeling overwhelmed',
    ],
    next: '/patient/intake_questionnaire',
  },
  reflection: {
    title: 'What brings you here?',
    subtitle: 'A few words can help your care team understand your goals.',
    field: 'therapy_goals',
    options: ['Anxiety or panic', 'Low mood', 'Sleep issues', 'Stress'],
    next: '/patient/trigger_stress_factors',
  },
  stress: {
    title: 'What’s weighing on you?',
    subtitle: 'Name the pressures you’d like to make room for.',
    field: 'stress_factors',
    options: ['Work', 'Family', 'Relationships', 'Money', 'Health', 'Studies', 'Life changes'],
    next: '/patient/preferences_setup',
  },
  preferences: {
    title: 'Care that fits you',
    subtitle: 'Tell us your preferred languages for care and what you hope to work on.',
    field: 'preferred_languages',
    options: ['English', 'Hindi', 'Marathi', 'Gujarati', 'Bengali'],
    next: '/(tabs)',
  },
} as const;
const diagnosisIds: Record<string, string> = {
  Anxiety: 'anxiety',
  Depression: 'depression',
  ADHD: 'adhd',
  'Bipolar Disorder': 'bipolar',
  PTSD: 'ptsd',
  OCD: 'ocd',
  'None of the above': 'none',
};

function readList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
  if (typeof value !== 'string' || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
}

export function CareIntake({ stage }: { stage: Stage }) {
  const config = settings[stage];
  const state = useApiResource('/user/dashboard/profile');
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [therapy, setTherapy] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!state.data) return;
    if (stage === 'history') {
      try {
        const history = JSON.parse(state.data.mental_health_history || '{}');
        setSelected(
          Object.entries(diagnosisIds)
            .filter(([, id]) => history.diagnoses?.includes(id))
            .map(([label]) => label),
        );
        setTherapy(history.therapyStatus || '');
        setText(history.additionalNotes || '');
      } catch {
        setText(state.data.mental_health_history || '');
      }
    } else {
      setSelected(
        readList(stage === 'reflection' ? state.data.primary_concerns : state.data[config.field]),
      );
      setText(
        stage === 'preferences' || stage === 'reflection' ? state.data.therapy_goals || '' : '',
      );
    }
  }, [state.data, stage, config.field]);
  const toggle = (option: string) =>
    setSelected((current) => {
      if (current.includes(option)) return current.filter((value) => value !== option);
      if (option === 'None of the above') return [option];
      return [...current.filter((value) => value !== 'None of the above'), option];
    });
  const save = async () => {
    if (saving || state.loading || state.error) return;
    if (stage === 'preferences' && !selected.length) {
      setError('Choose at least one preferred care language, or skip this step.');
      return;
    }
    setSaving(true);
    setError('');
    const fields =
      stage === 'history'
        ? {
            mental_health_history: JSON.stringify({
              diagnoses: selected.map((value) => diagnosisIds[value]),
              therapyStatus: therapy,
              additionalNotes: text.trim(),
            }),
          }
        : stage === 'reflection'
          ? { therapy_goals: text.trim(), primary_concerns: selected.join(',') }
          : stage === 'preferences'
            ? { preferred_languages: selected.join(','), therapy_goals: text.trim() }
            : {
                [config.field]: JSON.stringify([
                  ...selected,
                  ...(text.trim() ? [text.trim()] : []),
                ]),
              };
    try {
      await userApi.updateProfile(fields);
      setSaved(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };
  if (saved)
    return (
      <Screen title="A little more understood" subtitle="Your care context is saved.">
        <Card>
          <IconTile name="checkmark-circle-outline" size={56} />
          <Text accessibilityLiveRegion="polite" className="text-lg font-semibold text-on-surface">
            Your changes are saved
          </Text>
          <Text className="text-base leading-6 text-on-surface-variant">
            You can update these details whenever you choose.
          </Text>
          <Action
            title={stage === 'preferences' ? 'Back to Today' : 'Continue'}
            onPress={() =>
              stage === 'preferences' ? router.dismissTo('/(tabs)') : router.replace(config.next)
            }
          />
          <Action
            title="Explore your tools"
            variant="outline"
            onPress={() => router.dismissTo('/library')}
          />
        </Card>
      </Screen>
    );
  return (
    <Screen
      title={config.title}
      subtitle={config.subtitle}
      keyboard
      footer={
        !state.loading && !state.error ? (
          <View className="gap-2">
            <Action title="Save and continue" isLoading={saving} onPress={() => void save()} />
            <Action
              title="Skip for now"
              variant="outline"
              disabled={saving}
              onPress={() =>
                stage === 'preferences' ? router.dismissTo('/(tabs)') : router.replace(config.next)
              }
            />
          </View>
        ) : undefined
      }
    >
      <Text className="text-xs font-semibold tracking-wide text-primary">
        CARE CONTEXT · {stages.indexOf(stage) + 1} OF 5
      </Text>
      <ProgressBar value={(stages.indexOf(stage) + 1) / 5} label="Care context progress" />
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {!state.loading && !state.error && (
        <>
          <Text className="text-sm leading-6 text-on-surface-variant">
            Share only what feels right. Everything in this step is optional.
          </Text>
          {stage === 'history' && <SectionTitle title="Any previous diagnoses?" />}
          {stage === 'preferences' && <SectionTitle title="Preferred care languages" />}
          <View
            role="group"
            accessibilityLabel={
              stage === 'preferences' ? 'Care languages' : 'Select any that apply'
            }
            className="gap-2"
          >
            {config.options.map((option) => (
              <ChoiceRow
                key={option}
                title={option}
                multiple
                selected={selected.includes(option)}
                onPress={() => toggle(option)}
              />
            ))}
          </View>
          {stage === 'history' && (
            <>
              <SectionTitle title="Are you currently in therapy?" />
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Current therapy"
                className="gap-2"
              >
                {[
                  { value: 'yes', title: 'Yes' },
                  { value: 'no', title: 'No' },
                  { value: 'prefer_not_to_say', title: 'I’d rather not say' },
                ].map((option) => (
                  <ChoiceRow
                    key={option.value}
                    title={option.title}
                    selected={therapy === option.value}
                    onPress={() => setTherapy(option.value)}
                  />
                ))}
              </View>
            </>
          )}
          <CustomInput
            label={
              stage === 'preferences'
                ? 'What would you like to work on?'
                : stage === 'reflection'
                  ? 'What’s on your mind?'
                  : 'Anything else you’d like to add?'
            }
            placeholder="In your own words, if you’d like"
            value={text}
            onChangeText={setText}
            multiline
            textAlignVertical="top"
            maxLength={2000}
            className="min-h-32"
          />
          {!!error && (
            <Text accessibilityRole="alert" className="text-error text-sm leading-6">
              {error}
            </Text>
          )}
        </>
      )}
    </Screen>
  );
}
