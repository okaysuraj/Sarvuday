import { useState } from 'react';
import { Text, View } from 'react-native';
import { apiClient } from '../../api/client';
import { EmptyState, IconTile } from '../../components/common/Elements';
import { Action, Card, RequestState, Screen } from '../../components/common/Screen';
import { CustomInput } from '../../components/forms/CustomInput';
import { errorMessage, useApiResource } from '../../hooks/use-api-resource';

export default function AvailabilityScreen() {
  const state = useApiResource<{ slots?: any[] }>('/counsellor/availability');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const save = async () => {
    if (saving || !start.trim() || !end.trim()) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const startDate = new Date(start.trim());
      const endDate = new Date(end.trim());
      if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
        throw new Error('Enter dates in YYYY-MM-DD HH:MM format.');
      }
      if (endDate <= startDate) {
        throw new Error('End time must follow start time.');
      }
      await apiClient.post('/counsellor/availability', {
        start_time: startDate.toISOString(),
        end_time: endDate.toISOString(),
      });
      setStart('');
      setEnd('');
      setMessage('Availability slot added.');
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (slotId: string) => {
    if (removing) return;
    setRemoving(slotId);
    setError('');
    try {
      await apiClient.delete(`/counsellor/availability/${encodeURIComponent(slotId)}`);
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setRemoving(null);
    }
  };

  const slots = state.data?.slots || [];

  return (
    <Screen
      title="Availability"
      subtitle="Add open consultation times in your device's time zone."
      onRefresh={state.reload}
      refreshing={state.refreshing}
      keyboard
    >
      <Card>
        <Text className="text-base font-semibold text-on-surface">Add a time slot</Text>
        <CustomInput
          label="Start (YYYY-MM-DDTHH:MM)"
          placeholder="2026-12-30T10:00"
          autoCapitalize="none"
          value={start}
          onChangeText={setStart}
        />
        <CustomInput
          label="End (YYYY-MM-DDTHH:MM)"
          placeholder="2026-12-30T11:00"
          autoCapitalize="none"
          value={end}
          onChangeText={setEnd}
        />
        {!!error && (
          <Text accessibilityRole="alert" className="text-sm text-error">
            {error}
          </Text>
        )}
        {!!message && (
          <Text accessibilityLiveRegion="polite" className="text-sm text-primary">
            {message}
          </Text>
        )}
        <Action
          title={saving ? 'Saving…' : 'Add time slot'}
          isLoading={saving}
          disabled={!start.trim() || !end.trim()}
          onPress={() => void save()}
        />
      </Card>

      <RequestState loading={state.loading} error={state.error} retry={state.reload} />

      {!state.loading && !state.error && !slots.length && (
        <EmptyState
          icon="calendar-outline"
          title="No availability saved yet"
          message="Add your first open slot above so clients can book time with you."
        />
      )}

      {slots.map((slot: any) => (
        <Card key={slot.availability_slot_id}>
          <View className="flex-row items-center gap-3">
            <IconTile name="time-outline" />
            <View className="flex-1">
              <Text className="text-sm font-semibold text-on-surface">
                {new Date(slot.start_time).toLocaleString()}
              </Text>
              <Text className="text-xs text-on-surface-variant">
                to {new Date(slot.end_time).toLocaleString()}
              </Text>
            </View>
          </View>
          <Text className="text-xs font-medium text-primary capitalize">{slot.status}</Text>
          {slot.status === 'available' && (
            <Action
              title={removing === slot.availability_slot_id ? 'Removing…' : 'Remove slot'}
              variant="outline"
              disabled={!!removing}
              onPress={() => void remove(slot.availability_slot_id)}
            />
          )}
        </Card>
      ))}
    </Screen>
  );
}
