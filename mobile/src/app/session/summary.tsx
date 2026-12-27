import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from 'react-native';
import { EmptyState, IconTile } from '../../components/common/Elements';
import { Action, Card, RequestState, Screen } from '../../components/common/Screen';
import { useApiResource } from '../../hooks/use-api-resource';

export default function SessionSummaryScreen() {
  const router = useRouter();
  const { appointmentId } = useLocalSearchParams<{ appointmentId?: string }>();
  const state = useApiResource(
    appointmentId ? `/user/appointments/${encodeURIComponent(appointmentId)}` : null,
  );
  const appointment = state.data;

  return (
    <Screen title="Session record" subtitle="Saved details for your appointment.">
      {!appointmentId ? (
        <EmptyState
          icon="calendar-outline"
          title="No appointment selected"
          message="Select an appointment to review its saved record."
        />
      ) : (
        <>
          <RequestState loading={state.loading} error={state.error} retry={state.reload} />
          {appointment && (
            <Card>
              <IconTile name="document-text-outline" />
              <Text className="text-lg font-semibold text-on-surface">
                {appointment.counsellor?.name || 'Counsellor'}
              </Text>
              <Text className="text-sm text-primary capitalize">{appointment.status}</Text>
              {appointment.session?.session_scheduled_at && (
                <Text className="text-sm text-on-surface-variant">
                  Scheduled: {new Date(appointment.session.session_scheduled_at).toLocaleString()}
                </Text>
              )}
              <Action
                title="Write a personal reflection"
                onPress={() => router.push('/session/notes')}
              />
            </Card>
          )}
        </>
      )}
      <Action
        title="View appointments"
        variant="secondary"
        onPress={() => router.push('/(tabs)/appointments')}
      />
    </Screen>
  );
}
