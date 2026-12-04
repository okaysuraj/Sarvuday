import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { AssessmentResponse, assessmentsApi, ScoreResponse } from '../../api/assessments';
import { ChoiceRow } from '../../components/common/ChoiceRow';
import { IconTile } from '../../components/common/Elements';
import { ProgressBar } from '../../components/common/ProgressBar';
import { Action, Card, RequestState, Screen } from '../../components/common/Screen';
import { StepContent } from '../../components/common/StepContent';
import { errorMessage, useApiResource } from '../../hooks/use-api-resource';

type Type = 'phq9' | 'bdi' | 'hdrs';
type Draft = { index: number; answers: Record<number, number>; result: ScoreResponse | null };
const empty = (): Draft => ({ index: 0, answers: {}, result: null });
const names: Record<Type, string> = { phq9: 'PHQ-9', bdi: 'BDI', hdrs: 'HDRS' };

export default function MobileAssessmentsScreen() {
  const router = useRouter();
  const [type, setType] = useState<Type>('phq9');
  const state = useApiResource<AssessmentResponse>('/assessments/' + type);
  const [drafts, setDrafts] = useState<Record<Type, Draft>>({
    phq9: empty(),
    bdi: empty(),
    hdrs: empty(),
  });
  const draft = drafts[type];
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const questions = state.data?.questions || [];
  const index = Math.min(draft.index, Math.max(0, questions.length - 1));
  const question = questions[index];
  const update = (fields: Partial<Draft>) =>
    setDrafts((current) => ({ ...current, [type]: { ...current[type], ...fields } }));
  const submit = async () => {
    if (
      saving ||
      !questions.length ||
      questions.some((item) => draft.answers[item.id] === undefined)
    )
      return;
    setSaving(true);
    setError('');
    try {
      const result = await assessmentsApi.submitScore(
        type,
        questions.map((item) => ({
          question_id: item.id,
          selected_option_score: draft.answers[item.id],
        })),
      );
      update({ result });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };
  const result = draft.result;
  return (
    <Screen
      title={result ? 'Your assessment result' : 'A closer check-in'}
      subtitle="Published questionnaires to discuss with your care team."
      resetKey={type + ':' + index + ':' + !!result}
      footer={
        question && !result && !state.loading && !state.error ? (
          <View className="gap-2">
            {index > 0 && (
              <Action
                title="Previous question"
                variant="outline"
                disabled={saving}
                onPress={() => update({ index: index - 1 })}
              />
            )}
            <Action
              title={index === questions.length - 1 ? 'Save assessment' : 'Next question'}
              disabled={draft.answers[question.id] === undefined}
              isLoading={saving}
              onPress={() =>
                index === questions.length - 1 ? void submit() : update({ index: index + 1 })
              }
            />
          </View>
        ) : undefined
      }
    >
      <View accessibilityRole="radiogroup" accessibilityLabel="Assessment type" className="gap-2">
        {(Object.keys(names) as Type[]).map((value) => (
          <ChoiceRow
            key={value}
            title={names[value]}
            selected={type === value}
            disabled={saving}
            onPress={() => {
              setType(value);
              setError('');
            }}
          />
        ))}
      </View>
      <RequestState
        loading={state.loading}
        error={state.error}
        retry={state.reload}
        empty={
          !state.loading && !state.error && !questions.length
            ? 'No questions are available for this questionnaire.'
            : undefined
        }
      />
      {!!error && (
        <Text accessibilityRole="alert" className="text-error text-sm leading-6">
          {error}
        </Text>
      )}
      {result ? (
        <Card>
          <IconTile name="clipboard-outline" size={56} />
          <Text accessibilityLiveRegion="polite" className="text-2xl font-bold text-on-surface">
            {result.result}
          </Text>
          <Text className="text-base font-medium text-primary">
            Recorded score: {result.final_score} / {result.max_score}
          </Text>
          <Text className="text-base leading-7 text-on-surface-variant">
            This result summarizes your answers. Share it with a clinician for interpretation.
          </Text>
          <Action
            title="Discuss with a therapist"
            onPress={() => router.push('/(tabs)/therapists')}
          />
          <Action
            title="Start again"
            variant="outline"
            onPress={() => {
              update(empty());
              setError('');
            }}
          />
        </Card>
      ) : question && !state.loading && !state.error ? (
        <>
          <Text accessibilityLiveRegion="polite" className="text-sm font-semibold text-primary">
            Question {index + 1} of {questions.length}
          </Text>
          <ProgressBar value={(index + 1) / questions.length} label="Assessment progress" />
          <StepContent step={type + ':' + question.id}>
            <Card>
              <Text
                accessibilityRole="header"
                className="text-xl font-semibold text-on-surface leading-7"
              >
                {question.question}
              </Text>
            </Card>
            <View accessibilityRole="radiogroup" accessibilityLabel="Your answer" className="gap-2">
              {question.options?.map((option, optionIndex) => (
                <ChoiceRow
                  key={optionIndex}
                  title={option.text}
                  selected={draft.answers[question.id] === option.score}
                  disabled={saving}
                  onPress={() =>
                    update({ answers: { ...draft.answers, [question.id]: option.score } })
                  }
                />
              ))}
            </View>
            {!question.options?.length && (
              <Text accessibilityRole="alert" className="text-error text-sm">
                This question has no published answers. Try reloading the questionnaire.
              </Text>
            )}
          </StepContent>
        </>
      ) : null}
    </Screen>
  );
}
