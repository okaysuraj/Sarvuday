import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { apiClient } from '../../api/client';
import { errorMessage, useApiResource } from '../../hooks/use-api-resource';
import { useAuthStore } from '../../store/authStore';
import { EmptyState, IconTile } from '../common/Elements';
import { Action, Card, RequestState, Screen } from '../common/Screen';
import { Touch } from '../common/Touch';

export default function AppointmentsScreen() {
  const role = useAuthStore((value) => value.user?.role);
  const prefix = role === 'therapist' ? '/counsellor' : '/user';
  const state = useApiResource(prefix + '/appointments?upcoming=false&limit=100');
  const router = useRouter();
  const [past, setPast] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const cancel = async () => {
    if (!cancelId || saving) return;
    setSaving(true);
    setError('');
    try {
      await apiClient.patch(prefix + '/appointments/cancel/' + encodeURIComponent(cancelId));
      setCancelId(null);
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };
  const records = (state.data?.appointments || []).filter((item: any) => {
    const upcoming =
      new Date(item.session?.session_scheduled_at).getTime() > Date.now() &&
      ['confirmed', 'pending'].includes(item.status);
    return past ? !upcoming : upcoming;
  });
  const isTherapist = role === 'therapist';
  return (
    <Screen
      onRefresh={state.reload}
      refreshing={state.refreshing}
      title={isTherapist ? 'Your schedule' : 'Your sessions'}
      subtitle={
        isTherapist
          ? 'Upcoming and past client consultations.'
          : 'Time set aside for you and your care.'
      }
    >
      <View
        accessibilityRole="tablist"
        className="bg-surface-container rounded-2xl p-1 flex-row gap-1"
      >
        {['Upcoming', 'Past sessions'].map((label, index) => (
          <Touch
            key={label}
            style={{ flex: 1 }}
            accessibilityRole="tab"
            accessibilityState={{ selected: past === !!index }}
            onPress={() => setPast(!!index)}
            className={
              'rounded-xl min-h-11 py-3 items-center ' + (past === !!index ? 'bg-surface' : '')
            }
          >
            <Text
              className={
                'text-sm font-semibold ' +
                (past === !!index ? 'text-on-surface' : 'text-on-surface-variant')
              }
            >
              {label}
            </Text>
          </Touch>
        ))}
      </View>
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {!!error && (
        <Text accessibilityRole="alert" className="text-error">
          {error}
        </Text>
      )}
      {cancelId && (
        <Card>
          <Text accessibilityRole="alert" className="text-lg font-semibold text-on-surface">
            Cancel this appointment?
          </Text>
          <Text className="text-sm text-on-surface-variant leading-6">
            {isTherapist
              ? 'This will cancel this consultation and notify the client.'
              : 'This will cancel your session. Refunds require a separate support review.'}
          </Text>
          <Action
            title="Keep appointment"
            variant="secondary"
            disabled={saving}
            onPress={() => setCancelId(null)}
          />
          <Action
            title="Cancel appointment"
            variant="outline"
            isLoading={saving}
            onPress={() => void cancel()}
            textClassName="text-error"
          />
        </Card>
      )}
      {!state.loading && !state.error && !records.length && (
        <>
          <EmptyState
            icon="calendar-outline"
            title={
              past
                ? isTherapist
                  ? 'No past consultations yet'
                  : 'Your journey is ahead of you'
                : 'A little room in your calendar'
            }
            message={
              past
                ? 'Completed and cancelled sessions will appear here.'
                : isTherapist
                  ? 'Booked client consultations will appear here once scheduled.'
                  : 'When you book a session, you’ll find it here. Find someone you feel comfortable talking to.'
            }
          />
          {!isTherapist && !past && (
            <Action title="Find a therapist" onPress={() => router.push('/(tabs)/therapists')} />
          )}
          {isTherapist && !past && (
            <Action
              title="Manage availability"
              onPress={() => router.push('/counsellor/availability')}
            />
          )}
        </>
      )}
      {records.map((item: any) => (
        <Card key={item.appointment_id}>
          <View className="flex-row items-center gap-3">
            <IconTile name="calendar-outline" tone="blue" />
            <View className="flex-1">
              <Text className="text-lg font-semibold text-on-surface">
                {(role === 'therapist' ? item.user?.name : item.counsellor?.name) || 'Care session'}
              </Text>
              <Text className="text-sm font-medium text-primary mt-1">
                {String(item.status).replace(/_/g, ' ')}
              </Text>
            </View>
          </View>
          <Text className="text-base leading-6 text-on-surface">
            {item.session?.session_scheduled_at
              ? new Date(item.session.session_scheduled_at).toLocaleString(undefined, {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })
              : 'Time to be confirmed'}
          </Text>
          {isTherapist && item.user?.user_id && (
            <Action
              title="Patient record"
              variant="secondary"
              onPress={() =>
                router.push({
                  pathname: '/counsellor/patient/[id]',
                  params: { id: item.user.user_id },
                })
              }
            />
          )}
          {item.status === 'confirmed' && !past && (
            <>
              <Action
                title="Open session"
                onPress={() =>
                  router.push({ pathname: '/call/[id]', params: { id: item.session.session_id } })
                }
              />
              <Action
                title="Cancel appointment"
                variant="outline"
                disabled={saving}
                onPress={() => setCancelId(item.appointment_id)}
              />
            </>
          )}
        </Card>
      ))}
    </Screen>
  );
}
