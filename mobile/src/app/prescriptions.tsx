import { useState } from 'react';
import { Text, View } from 'react-native';
import { apiClient } from '../api/client';
import { EmptyState, IconTile } from '../components/common/Elements';
import { Action, Card, RequestState, Screen } from '../components/common/Screen';
import { CustomInput } from '../components/forms/CustomInput';
import { errorMessage, useApiResource } from '../hooks/use-api-resource';
import { useAuthStore } from '../store/authStore';

function PatientPrescriptions() {
  const state = useApiResource<{ prescriptions?: any[] }>('/user/prescriptions');
  const items = state.data?.prescriptions || [];

  return (
    <Screen
      title="Prescriptions"
      subtitle="Prescriptions issued to your account by your licensed counsellor."
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {!state.loading && !state.error && !items.length && (
        <EmptyState
          icon="medical-outline"
          title="No prescriptions yet"
          message="Prescriptions issued after your sessions will appear here."
        />
      )}
      {items.map((item: any) => (
        <Card key={item.prescription_id}>
          <IconTile name="medical-outline" tone="blue" />
          <Text className="text-base font-semibold text-on-surface">
            {item.diagnosis || 'Prescription record'}
          </Text>
          <Text className="text-xs text-on-surface-variant">
            {new Date(item.created_at).toLocaleDateString()}
          </Text>
          {Array.isArray(item.medications) && item.medications.length > 0 && (
            <View className="gap-1 mt-1">
              <Text className="text-xs font-semibold text-on-surface">Medications</Text>
              {item.medications.map((med: any, idx: number) => (
                <Text key={idx} className="text-sm text-on-surface-variant">
                  • {med.name}
                  {med.dosage ? ` — ${med.dosage}` : ''}
                  {med.frequency ? ` (${med.frequency})` : ''}
                </Text>
              ))}
            </View>
          )}
          {Array.isArray(item.recommendations) && item.recommendations.length > 0 && (
            <View className="gap-1 mt-1">
              <Text className="text-xs font-semibold text-on-surface">Recommendations</Text>
              {item.recommendations.map((rec: string, idx: number) => (
                <Text key={idx} className="text-sm text-on-surface-variant">
                  • {rec}
                </Text>
              ))}
            </View>
          )}
        </Card>
      ))}
    </Screen>
  );
}

function CounsellorPrescriptions() {
  const [sessionId, setSessionId] = useState('');
  const [userId, setUserId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [lookupId, setLookupId] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const state = useApiResource<{ prescriptions?: any[] }>(
    lookupId.trim() ? `/counsellor/prescriptions/${encodeURIComponent(lookupId.trim())}` : null,
  );
  const items = state.data?.prescriptions || [];

  const issue = async () => {
    if (saving || !sessionId.trim() || !userId.trim() || !diagnosis.trim()) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await apiClient.post('/counsellor/prescriptions', {
        session_id: sessionId.trim(),
        user_id: userId.trim(),
        diagnosis: diagnosis.trim(),
        medications: medName.trim()
          ? [{ name: medName.trim(), dosage: dosage.trim(), frequency: frequency.trim() }]
          : [],
        recommendations: recommendation.trim() ? [recommendation.trim()] : [],
      });
      setMessage('Prescription created.');
      setLookupId(userId.trim());
      setSessionId('');
      setDiagnosis('');
      setMedName('');
      setDosage('');
      setFrequency('');
      setRecommendation('');
      if (lookupId.trim() === userId.trim()) state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Prescriptions"
      subtitle="Issue a prescription for a session or review a patient's records."
      keyboard
    >
      <Card>
        <Text className="text-base font-semibold text-on-surface">Issue prescription</Text>
        <CustomInput
          label="Session ID"
          placeholder="Session ID…"
          autoCapitalize="none"
          value={sessionId}
          onChangeText={setSessionId}
        />
        <CustomInput
          label="Patient User ID"
          placeholder="NUSER-…"
          autoCapitalize="none"
          value={userId}
          onChangeText={setUserId}
        />
        <CustomInput
          label="Diagnosis / clinical note"
          placeholder="Clinical assessment or note…"
          multiline
          textAlignVertical="top"
          className="min-h-24"
          value={diagnosis}
          onChangeText={setDiagnosis}
        />
        <CustomInput
          label="Medication (optional)"
          placeholder="Medication name…"
          value={medName}
          onChangeText={setMedName}
        />
        <CustomInput
          label="Dosage (optional)"
          placeholder="e.g. 10mg…"
          value={dosage}
          onChangeText={setDosage}
        />
        <CustomInput
          label="Frequency (optional)"
          placeholder="e.g. daily…"
          value={frequency}
          onChangeText={setFrequency}
        />
        <CustomInput
          label="Recommendation (optional)"
          placeholder="e.g. Follow up in 2 weeks…"
          value={recommendation}
          onChangeText={setRecommendation}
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
          title={saving ? 'Issuing…' : 'Issue prescription'}
          isLoading={saving}
          disabled={!sessionId.trim() || !userId.trim() || !diagnosis.trim()}
          onPress={() => void issue()}
        />
      </Card>

      <Card>
        <CustomInput
          label="Look up patient prescriptions"
          placeholder="Enter Patient User ID (NUSER-…)"
          autoCapitalize="none"
          value={lookupId}
          onChangeText={setLookupId}
        />
        {!!lookupId.trim() && (
          <RequestState loading={state.loading} error={state.error} retry={state.reload} />
        )}
        {!!lookupId.trim() && !state.loading && !state.error && !items.length && (
          <Text className="text-sm text-on-surface-variant">
            No prescriptions found for this patient.
          </Text>
        )}
        {items.map((item: any) => (
          <View key={item.prescription_id} className="pt-2 border-t border-outline gap-1">
            <Text className="text-sm font-semibold text-on-surface">{item.diagnosis}</Text>
            <Text className="text-xs text-on-surface-variant">
              {new Date(item.created_at).toLocaleString()}
            </Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

export default function PrescriptionsRoute() {
  const role = useAuthStore((state) => state.user?.role);
  return role === 'therapist' ? <CounsellorPrescriptions /> : <PatientPrescriptions />;
}
