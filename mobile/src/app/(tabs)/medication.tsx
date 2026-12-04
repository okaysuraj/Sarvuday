import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { trackingApi } from '../../api/tracking';
import { EmptyState, IconTile, SectionTitle } from '../../components/common/Elements';
import { ProgressBar } from '../../components/common/ProgressBar';
import { Action, Card, RequestState, Screen } from '../../components/common/Screen';
import { Touch } from '../../components/common/Touch';
import { CustomInput } from '../../components/forms/CustomInput';
import { useDesign } from '../../design/theme';
import { errorMessage, useApiResource } from '../../hooks/use-api-resource';

export default function MedicationScreen() {
  const { colors } = useDesign();
  const state = useApiResource<any[]>('/user/tracking/medications');
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [schedule, setSchedule] = useState('');
  const [message, setMessage] = useState('');
  const toggle = async (id: string) => {
    if (pending) return;
    setPending(id);
    setError('');
    setMessage('');
    try {
      await trackingApi.toggleMedication(id);
      state.reload();
      setMessage('Your medication record is updated.');
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPending(null);
    }
  };
  const add = async () => {
    if (pending || !name.trim()) return;
    setPending('new');
    setError('');
    setMessage('');
    try {
      await trackingApi.addMedication({
        name: name.trim(),
        dosage: dosage.trim(),
        schedule: schedule.trim(),
      });
      setName('');
      setDosage('');
      setSchedule('');
      setAdding(false);
      state.reload();
      setMessage('Your medication is recorded.');
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPending(null);
    }
  };
  const records = Array.isArray(state.data) ? state.data : [];
  const taken = records.filter((item) => item.is_taken).length;
  return (
    <Screen
      title="Your medication"
      subtitle="Keep track of the plan you’ve recorded."
      back
      keyboard
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <Action
        title={adding ? 'Close medication form' : 'Record a medication'}
        variant="secondary"
        disabled={!!pending}
        onPress={() => setAdding((value) => !value)}
      />
      {adding && (
        <Card>
          <Text className="text-lg font-semibold text-on-surface">Record your existing plan</Text>
          <CustomInput
            label="Medication name"
            value={name}
            onChangeText={setName}
            maxLength={200}
          />
          <CustomInput
            label="Dosage from your plan"
            value={dosage}
            onChangeText={setDosage}
            maxLength={200}
          />
          <CustomInput
            label="Schedule"
            placeholder="As written in your plan"
            value={schedule}
            onChangeText={setSchedule}
            maxLength={200}
          />
          <Action
            title="Save medication"
            disabled={!name.trim() || (!!pending && pending !== 'new')}
            isLoading={pending === 'new'}
            onPress={() => void add()}
          />
        </Card>
      )}
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {!!error && (
        <Text accessibilityRole="alert" className="text-error text-sm">
          {error}
        </Text>
      )}
      {!!message && (
        <Text accessibilityLiveRegion="polite" className="text-primary text-sm">
          {message}
        </Text>
      )}
      {!state.loading && !state.error && !records.length && (
        <EmptyState
          icon="medical-outline"
          title="No medications recorded"
          message="Record the details from your existing medication plan to keep them together."
        />
      )}
      {!!records.length && (
        <>
          <Card>
            <View className="flex-row items-center gap-3">
              <IconTile name="medical-outline" />
              <View className="flex-1">
                <Text className="text-lg font-semibold text-on-surface">Your recorded plan</Text>
                <Text className="text-sm text-on-surface-variant mt-1">
                  {taken} of {records.length} marked as taken
                </Text>
              </View>
            </View>
            <ProgressBar value={taken / records.length} label="Medications marked as taken" />
          </Card>
          <SectionTitle title="Your schedule" />
        </>
      )}
      {records.map((item) => (
        <Touch
          key={item.id}
          onPress={() => void toggle(item.id)}
          disabled={!!pending}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: !!item.is_taken, busy: pending === item.id }}
          accessibilityLabel={[item.name, item.dosage].filter(Boolean).join(', ')}
          className="bg-surface rounded-3xl p-5 flex-row gap-3 items-center"
        >
          <Ionicons
            name={item.is_taken ? 'checkmark-circle' : 'ellipse-outline'}
            size={28}
            color={item.is_taken ? colors.primary : colors.muted}
            accessible={false}
          />
          <View className="flex-1">
            <Text className="text-base font-semibold text-on-surface">{item.name}</Text>
            <Text className="text-sm text-on-surface-variant leading-5 mt-1">
              {[item.dosage, item.schedule].filter(Boolean).join(' · ')}
            </Text>
          </View>
          <Text className="text-xs font-medium text-primary">
            {item.is_taken ? 'Taken' : 'Mark taken'}
          </Text>
        </Touch>
      ))}
    </Screen>
  );
}
