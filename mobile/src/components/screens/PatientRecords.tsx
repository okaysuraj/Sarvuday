import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from 'react-native';
import { useApiResource } from '../../hooks/use-api-resource';
import { EmptyState, IconTile } from '../common/Elements';
import { Action, Card, RequestState, Screen } from '../common/Screen';

export function PatientDirectoryScreen() {
  const state = useApiResource('/counsellor/appointments?upcoming=false&limit=100');
  const router = useRouter();
  const patients = new Map<string, any>();
  for (const appointment of state.data?.appointments || [])
    if (appointment.user?.user_id) patients.set(appointment.user.user_id, appointment.user);
  return (
    <Screen
      title="Your patients"
      subtitle="People in your returned appointment history."
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {[...patients.values()].map((patient) => (
        <Card key={patient.user_id}>
          <IconTile name="person-outline" tone="blue" />
          <Text className="text-lg font-semibold text-on-surface">{patient.name}</Text>
          <Text className="text-sm text-on-surface-variant leading-6">
            Clinical risk has not been assessed in this view.
          </Text>
          <Action
            title={'View record for ' + patient.name}
            variant="secondary"
            onPress={() =>
              router.push({ pathname: '/counsellor/patient/[id]', params: { id: patient.user_id } })
            }
          />
        </Card>
      ))}
      {!state.loading && !state.error && !patients.size && (
        <EmptyState
          icon="people-outline"
          title="No patient records yet"
          message="People in your appointment history will appear here."
        />
      )}
    </Screen>
  );
}
export function PatientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useApiResource('/counsellor/appointments?upcoming=false&limit=100');
  const records = (state.data?.appointments || []).filter(
    (appointment: any) => appointment.user?.user_id === id,
  );
  return (
    <Screen
      title={records[0]?.user.name || 'Patient record'}
      subtitle="Your returned care history for this person."
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {records.map((record: any) => (
        <Card key={record.appointment_id}>
          <IconTile name="calendar-outline" />
          <Text className="text-base font-semibold text-on-surface">
            Appointment: {record.appointment_id}
          </Text>
          <Text className="text-sm text-primary">{record.status}</Text>
          {record.session?.session_scheduled_at && (
            <Text className="text-sm text-on-surface-variant">
              {new Date(record.session.session_scheduled_at).toLocaleString()}
            </Text>
          )}
        </Card>
      ))}
      {!state.loading && !state.error && !records.length && (
        <EmptyState
          icon="document-text-outline"
          title="No matching patient record"
          message="This person wasn’t found in the returned appointments."
        />
      )}
    </Screen>
  );
}
