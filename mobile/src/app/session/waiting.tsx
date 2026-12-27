import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { ChoiceRow } from '../../components/common/ChoiceRow';
import { EmptyState, IconTile } from '../../components/common/Elements';
import { Action, Card, RequestState, Screen } from '../../components/common/Screen';
import { useApiResource } from '../../hooks/use-api-resource';

export default function WaitingRoomScreen() {
  const router = useRouter();
  const { appointmentId } = useLocalSearchParams<{ appointmentId?: string }>();
  const state = useApiResource(
    appointmentId ? `/user/appointments/${encodeURIComponent(appointmentId)}` : null,
  );
  const [checks, setChecks] = useState({ camera: true, quiet: false, water: false });
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    const scheduledAt = state.data?.session?.session_scheduled_at;
    if (!scheduledAt) return;
    const diff = Math.max(0, Math.floor((new Date(scheduledAt).getTime() - Date.now()) / 1000));
    setTimeLeft(diff);
  }, [state.data]);

  useEffect(() => {
    if (timeLeft == null || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((prev) => (prev && prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const minutes = timeLeft == null ? 0 : Math.floor(timeLeft / 60);
  const seconds = timeLeft == null ? 0 : timeLeft % 60;
  const sessionId = state.data?.session?.session_id;
  const isReady = timeLeft === 0 && !!sessionId;

  return (
    <Screen title="Waiting room" subtitle="Take a calm minute before your session begins.">
      {!appointmentId ? (
        <EmptyState
          icon="time-outline"
          title="No appointment selected"
          message="Open an upcoming appointment to enter its waiting room."
        />
      ) : (
        <>
          <RequestState loading={state.loading} error={state.error} retry={state.reload} />
          {state.data && (
            <>
              <Card>
                <IconTile name={isReady ? 'checkmark-circle-outline' : 'hourglass-outline'} />
                <Text className="text-xs font-semibold tracking-wider text-primary">
                  {isReady ? 'SESSION IS READY' : 'STARTS IN'}
                </Text>
                <Text className="text-4xl font-bold text-on-surface tabular-nums">
                  {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                </Text>
                <Text className="text-sm text-on-surface-variant leading-6">
                  {state.data.counsellor?.name
                    ? `Your counsellor, ${state.data.counsellor.name}, will meet you here.`
                    : 'Stay ready for your consultation.'}
                </Text>
                <Action
                  title={isReady ? 'Join session now' : 'Waiting for start time'}
                  disabled={!isReady}
                  onPress={() =>
                    router.push({ pathname: '/call/[id]', params: { id: sessionId } })
                  }
                />
              </Card>

              <Card>
                <Text className="text-base font-semibold text-on-surface">Prep checklist</Text>
                <ChoiceRow
                  title="Camera & microphone ready"
                  multiple
                  selected={checks.camera}
                  onPress={() => setChecks((c) => ({ ...c, camera: !c.camera }))}
                />
                <ChoiceRow
                  title="Quiet, private space"
                  multiple
                  selected={checks.quiet}
                  onPress={() => setChecks((c) => ({ ...c, quiet: !c.quiet }))}
                />
                <ChoiceRow
                  title="Water nearby"
                  multiple
                  selected={checks.water}
                  onPress={() => setChecks((c) => ({ ...c, water: !c.water }))}
                />
              </Card>
            </>
          )}
        </>
      )}
    </Screen>
  );
}
