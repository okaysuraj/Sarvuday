import { useEffect, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { apiClient } from '../../api/client';
import { errorMessage, useApiResource } from '../../hooks/use-api-resource';
import { useAuthStore } from '../../store/authStore';
import { ChoiceRow } from '../common/ChoiceRow';
import { EmptyState, IconTile, SectionTitle } from '../common/Elements';
import { Action, Card, RequestState, Screen } from '../common/Screen';
import { Touch } from '../common/Touch';
import { CustomInput } from '../forms/CustomInput';

const LANGUAGES = [
  ['en', 'English'],
  ['hi', 'Hindi (हिन्दी)'],
  ['ta', 'Tamil (தமிழ்)'],
  ['te', 'Telugu (తెలుగు)'],
  ['mr', 'Marathi (मराठी)'],
  ['bn', 'Bengali (বাংলা)'],
  ['kn', 'Kannada (ಕನ್ನಡ)'],
] as const;

const PRIVACY_TOGGLES = [
  ['share_journal_with_counsellor', 'Share marked journal entries with counsellor'],
  ['show_in_community', 'Appear in community discussions'],
  ['anonymous_posting', 'Default to anonymous community posting'],
  ['ai_history_enabled', 'Save AI companion conversation history'],
] as const;

const REMINDER_CATEGORIES = ['mood', 'journal', 'medication', 'appointment', 'breathing'] as const;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const TONES = ['warm', 'practical', 'reflective', 'brief'] as const;
const LENGTHS = ['concise', 'balanced', 'detailed'] as const;

export function PrivacySettingsScreen() {
  const role = useAuthStore((s) => s.user?.role || 'patient');
  const state = useApiResource<any>('/account/preferences');
  const [prefs, setPrefs] = useState<any>(null);
  const [saving, setSaving] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (state.data) setPrefs(state.data);
  }, [state.data]);

  const toggle = async (key: string) => {
    if (!prefs || saving) return;
    const nextVal = !prefs[key];
    setSaving(key);
    setError('');
    setPrefs({ ...prefs, [key]: nextVal });
    try {
      const res = await apiClient.patch('/account/preferences', { [key]: nextVal });
      setPrefs(res.data);
    } catch (cause) {
      setPrefs({ ...prefs, [key]: !nextVal });
      setError(errorMessage(cause));
    } finally {
      setSaving('');
    }
  };

  return (
    <Screen
      title="Privacy & consent"
      subtitle="Control how your personal details and records are handled."
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState loading={state.loading} error={state.error || error} retry={state.reload} />
      {role === 'patient' && prefs && (
        <Card>
          {PRIVACY_TOGGLES.map(([key, title]) => (
            <ChoiceRow
              key={key}
              title={title}
              multiple
              selected={!!prefs[key]}
              onPress={() => void toggle(key)}
            />
          ))}
        </Card>
      )}
      {role !== 'patient' && (
        <Card>
          <Text className="text-sm text-on-surface-variant leading-6">
            Your account uses strict role-based access control. Patient records are only accessible
            when permitted by your active role.
          </Text>
        </Card>
      )}
    </Screen>
  );
}

export function LanguageSettingsScreen() {
  const state = useApiResource<any>('/account/preferences');
  const [selected, setSelected] = useState('en');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (state.data?.language) setSelected(state.data.language);
  }, [state.data]);

  const choose = async (code: string) => {
    if (saving) return;
    setSelected(code);
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await apiClient.patch('/account/preferences', { language: code });
      setMessage('Language preference saved.');
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Interface language"
      subtitle="Saved preference for future localized content. English is currently used for UI labels."
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState loading={state.loading} error={state.error || error} retry={state.reload} />
      {!!message && <Text className="text-sm text-primary">{message}</Text>}
      <Card>
        {LANGUAGES.map(([code, label]) => (
          <ChoiceRow
            key={code}
            title={label}
            selected={selected === code}
            onPress={() => void choose(code)}
          />
        ))}
      </Card>
    </Screen>
  );
}

export function RemindersScreen() {
  const role = useAuthStore((s) => s.user?.role || 'patient');
  const state = useApiResource<{ reminders?: any[] }>('/account/reminders');
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<(typeof REMINDER_CATEGORIES)[number]>(
    role === 'patient' ? 'mood' : 'appointment',
  );
  const [timeOfDay, setTimeOfDay] = useState('09:00');
  const [days, setDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const reminders = state.data?.reminders || [];

  const toggleDay = (day: string) =>
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));

  const create = async () => {
    if (saving || !label.trim()) return;
    setSaving(true);
    setError('');
    try {
      await apiClient.post('/account/reminders', {
        category,
        label: label.trim(),
        time_of_day: timeOfDay.trim(),
        days_of_week: days,
        enabled: true,
      });
      setLabel('');
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  const toggleEnabled = async (item: any) => {
    try {
      await apiClient.patch(`/account/reminders/${encodeURIComponent(item.id)}`, {
        enabled: !item.enabled,
      });
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    }
  };

  const remove = async (id: string) => {
    try {
      await apiClient.delete(`/account/reminders/${encodeURIComponent(id)}`);
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    }
  };

  return (
    <Screen
      title="Reminders"
      subtitle="Save custom check-in, medication, and appointment schedules."
      onRefresh={state.reload}
      refreshing={state.refreshing}
      keyboard
    >
      <Card>
        <Text className="text-base font-semibold text-on-surface">Add reminder</Text>
        <CustomInput
          label="Label"
          placeholder="e.g. Evening mood check-in"
          value={label}
          onChangeText={setLabel}
        />
        <CustomInput
          label="Time (HH:MM, 24-hour)"
          placeholder="09:00"
          value={timeOfDay}
          onChangeText={setTimeOfDay}
        />
        <View className="flex-row flex-wrap gap-2">
          {REMINDER_CATEGORIES.map((item) => (
            <Touch
              key={item}
              onPress={() => setCategory(item)}
              className={
                'px-3 py-1.5 rounded-full ' +
                (category === item ? 'bg-primary' : 'bg-surface-container')
              }
            >
              <Text
                className={
                  'text-xs font-medium capitalize ' +
                  (category === item ? 'text-on-primary' : 'text-on-surface')
                }
              >
                {item}
              </Text>
            </Touch>
          ))}
        </View>
        <View className="flex-row flex-wrap gap-1.5">
          {DAYS.map((day) => {
            const active = days.includes(day);
            return (
              <Touch
                key={day}
                onPress={() => toggleDay(day)}
                className={
                  'px-2.5 py-1.5 rounded-full ' + (active ? 'bg-primary' : 'bg-surface-container')
                }
              >
                <Text
                  className={
                    'text-xs font-medium ' + (active ? 'text-on-primary' : 'text-on-surface')
                  }
                >
                  {day}
                </Text>
              </Touch>
            );
          })}
        </View>
        {!!error && <Text className="text-sm text-error">{error}</Text>}
        <Action
          title={saving ? 'Saving…' : 'Save reminder'}
          isLoading={saving}
          disabled={!label.trim()}
          onPress={() => void create()}
        />
      </Card>

      <RequestState
        loading={state.loading}
        error={state.error}
        retry={state.reload}
        empty={!state.loading && !state.error && !reminders.length ? 'No reminders saved yet.' : undefined}
      />

      {reminders.map((item: any) => (
        <Card key={item.id}>
          <Text className="text-base font-semibold text-on-surface">{item.label}</Text>
          <Text className="text-xs text-on-surface-variant">
            {item.time_of_day} · {item.category}
            {item.days_of_week?.length ? ` · ${item.days_of_week.join(', ')}` : ''}
          </Text>
          <View className="flex-row gap-2">
            <View className="flex-1">
              <Action
                title={item.enabled ? 'Pause' : 'Enable'}
                variant="secondary"
                onPress={() => void toggleEnabled(item)}
              />
            </View>
            <View className="flex-1">
              <Action
                title="Delete"
                variant="outline"
                onPress={() => void remove(item.id)}
              />
            </View>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

export function AiCustomizeScreen() {
  const state = useApiResource<any>('/account/preferences');
  const [tone, setTone] = useState('warm');
  const [length, setLength] = useState('balanced');
  const [focus, setFocus] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (state.data) {
      setTone(state.data.ai_tone || 'warm');
      setLength(state.data.ai_response_length || 'balanced');
      setFocus(state.data.ai_focus_area || '');
    }
  }, [state.data]);

  const save = async () => {
    if (saving) return;
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await apiClient.patch('/account/preferences', {
        ai_tone: tone,
        ai_response_length: length,
        ai_focus_area: focus.trim(),
      });
      setMessage('AI companion preferences saved.');
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="AI preferences"
      subtitle="Choose how your AI companion responds to you."
      keyboard
    >
      <RequestState loading={state.loading} error={state.error || error} retry={state.reload} />
      <Card>
        <Text className="text-sm font-semibold text-on-surface">Tone</Text>
        <View className="flex-row flex-wrap gap-2">
          {TONES.map((item) => (
            <Touch
              key={item}
              onPress={() => setTone(item)}
              className={
                'px-3.5 py-2 rounded-full ' + (tone === item ? 'bg-primary' : 'bg-surface-container')
              }
            >
              <Text
                className={
                  'text-xs font-medium capitalize ' +
                  (tone === item ? 'text-on-primary' : 'text-on-surface')
                }
              >
                {item}
              </Text>
            </Touch>
          ))}
        </View>
        <Text className="text-sm font-semibold text-on-surface mt-2">Response length</Text>
        <View className="flex-row flex-wrap gap-2">
          {LENGTHS.map((item) => (
            <Touch
              key={item}
              onPress={() => setLength(item)}
              className={
                'px-3.5 py-2 rounded-full ' +
                (length === item ? 'bg-primary' : 'bg-surface-container')
              }
            >
              <Text
                className={
                  'text-xs font-medium capitalize ' +
                  (length === item ? 'text-on-primary' : 'text-on-surface')
                }
              >
                {item}
              </Text>
            </Touch>
          ))}
        </View>
        <CustomInput
          label="Focus area (optional)"
          placeholder="e.g. sleep habits, work stress"
          value={focus}
          onChangeText={setFocus}
        />
        {!!message && <Text className="text-sm text-primary">{message}</Text>}
        <Action
          title={saving ? 'Saving…' : 'Save preferences'}
          isLoading={saving}
          onPress={() => void save()}
        />
      </Card>
    </Screen>
  );
}

export function ResearchConsentScreen() {
  const state = useApiResource<any>('/account/preferences');
  const [optIn, setOptIn] = useState(false);
  const [consentedAt, setConsentedAt] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (state.data) {
      setOptIn(!!state.data.research_opt_in);
      setConsentedAt(state.data.research_consented_at || null);
    }
  }, [state.data]);

  const toggle = async () => {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      const res = await apiClient.patch('/account/preferences', { research_opt_in: !optIn });
      setOptIn(!!res.data.research_opt_in);
      setConsentedAt(res.data.research_consented_at || null);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Research participation"
      subtitle="Optional consent for anonymized research invitations."
    >
      <RequestState loading={state.loading} error={state.error || error} retry={state.reload} />
      <Card>
        <Text className="text-lg font-semibold text-on-surface">
          {optIn ? 'Opted in' : 'Not participating'}
        </Text>
        {!!consentedAt && (
          <Text className="text-xs text-on-surface-variant">
            Recorded {new Date(consentedAt).toLocaleString()}
          </Text>
        )}
        <Text className="text-sm text-on-surface-variant leading-6">
          No journal entries, messages, or identifying details are shared automatically. You can
          change this preference anytime.
        </Text>
        <Action
          title={saving ? 'Updating…' : optIn ? 'Opt out' : 'Opt in'}
          variant={optIn ? 'secondary' : 'primary'}
          isLoading={saving}
          onPress={() => void toggle()}
        />
      </Card>
    </Screen>
  );
}

export function DeleteAccountRequestScreen() {
  const state = useApiResource<{ requests?: any[] }>(
    '/account/requests?request_type=account_deletion',
  );
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const requests = state.data?.requests || [];

  const submit = async () => {
    if (saving || reason.trim().length < 5) return;
    setSaving(true);
    setError('');
    try {
      await apiClient.post('/account/requests', {
        request_type: 'account_deletion',
        reason: reason.trim(),
      });
      setReason('');
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Account deletion"
      subtitle="Submit a deletion request for administrator review."
      onRefresh={state.reload}
      refreshing={state.refreshing}
      keyboard
    >
      <Card>
        <CustomInput
          label="Reason for deletion"
          placeholder="Tell us why you want your account removed…"
          multiline
          textAlignVertical="top"
          className="min-h-24"
          value={reason}
          onChangeText={setReason}
        />
        {!!error && <Text className="text-sm text-error">{error}</Text>}
        <Action
          title={saving ? 'Submitting…' : 'Submit deletion request'}
          variant="destructive"
          isLoading={saving}
          disabled={reason.trim().length < 5}
          onPress={() => void submit()}
        />
      </Card>
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {requests.map((item: any) => (
        <Card key={item.id}>
          <Text className="text-xs font-semibold text-primary uppercase">{item.status}</Text>
          <Text className="text-sm text-on-surface">{item.reason}</Text>
          {!!item.admin_note && (
            <Text className="text-xs text-on-surface-variant">Admin note: {item.admin_note}</Text>
          )}
        </Card>
      ))}
    </Screen>
  );
}

export function RefundRequestsScreen() {
  const state = useApiResource<{ requests?: any[] }>('/account/requests?request_type=refund');
  const [referenceId, setReferenceId] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const requests = state.data?.requests || [];

  const submit = async () => {
    if (saving || reason.trim().length < 5) return;
    setSaving(true);
    setError('');
    try {
      await apiClient.post('/account/requests', {
        request_type: 'refund',
        reference_id: referenceId.trim() || null,
        reason: reason.trim(),
      });
      setReferenceId('');
      setReason('');
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Refund requests"
      subtitle="Submit a billing or refund review request linked to an appointment ID."
      onRefresh={state.reload}
      refreshing={state.refreshing}
      keyboard
    >
      <Card>
        <CustomInput
          label="Appointment ID (optional)"
          placeholder="APPT-…"
          value={referenceId}
          onChangeText={setReferenceId}
        />
        <CustomInput
          label="Reason"
          placeholder="Describe the billing or session issue…"
          multiline
          textAlignVertical="top"
          className="min-h-24"
          value={reason}
          onChangeText={setReason}
        />
        {!!error && <Text className="text-sm text-error">{error}</Text>}
        <Action
          title={saving ? 'Submitting…' : 'Submit request'}
          isLoading={saving}
          disabled={reason.trim().length < 5}
          onPress={() => void submit()}
        />
      </Card>
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {requests.map((item: any) => (
        <Card key={item.id}>
          <Text className="text-xs font-semibold text-primary uppercase">{item.status}</Text>
          <Text className="text-sm font-semibold text-on-surface">
            {item.reference_id || 'General payment request'}
          </Text>
          <Text className="text-sm text-on-surface-variant">{item.reason}</Text>
          {!!item.admin_note && (
            <Text className="text-xs text-primary">Admin note: {item.admin_note}</Text>
          )}
        </Card>
      ))}
    </Screen>
  );
}

export function RescheduleAppointmentScreen() {
  const appointmentsState = useApiResource<any>('/user/appointments?upcoming=true&limit=50');
  const [selectedAppt, setSelectedAppt] = useState<any>(null);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const slotsState = useApiResource<any>(
    selectedAppt?.counsellor?.user_id
      ? `/user/appointments/slots?counsellor_id=${encodeURIComponent(selectedAppt.counsellor.user_id)}`
      : null,
  );

  const appointments = (appointmentsState.data?.appointments || []).filter((a: any) =>
    ['pending', 'confirmed'].includes(String(a.status || '').toLowerCase()),
  );
  const slots = (slotsState.data?.slots || []).filter(
    (s: any) => s.availability_slot_id !== selectedAppt?.availability_slot_id,
  );

  const confirm = async () => {
    if (!selectedAppt || !selectedSlotId || saving) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await apiClient.patch(
        `/user/appointments/reschedule/${encodeURIComponent(selectedAppt.appointment_id)}`,
        { new_slot_id: selectedSlotId },
      );
      setMessage('Appointment rescheduled.');
      setSelectedAppt(null);
      setSelectedSlotId('');
      appointmentsState.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Reschedule session"
      subtitle="Move an upcoming appointment to another open slot with the same counsellor."
      onRefresh={appointmentsState.reload}
      refreshing={appointmentsState.refreshing}
    >
      {!!message && <Text className="text-sm font-medium text-primary">{message}</Text>}
      {!!error && <Text className="text-sm text-error">{error}</Text>}
      <RequestState
        loading={appointmentsState.loading}
        error={appointmentsState.error}
        retry={appointmentsState.reload}
        empty={
          !appointmentsState.loading && !appointmentsState.error && !appointments.length
            ? 'No upcoming appointments to reschedule.'
            : undefined
        }
      />
      {appointments.map((appt: any) => (
        <Card key={appt.appointment_id}>
          <Text className="text-base font-semibold text-on-surface">
            {appt.counsellor?.name || 'Counsellor'}
          </Text>
          <Text className="text-xs text-on-surface-variant">
            {appt.session?.session_scheduled_at
              ? new Date(appt.session.session_scheduled_at).toLocaleString()
              : 'Scheduled'}
          </Text>
          <Action
            title={
              selectedAppt?.appointment_id === appt.appointment_id ? 'Selected' : 'Choose new time'
            }
            variant={selectedAppt?.appointment_id === appt.appointment_id ? 'primary' : 'secondary'}
            onPress={() => {
              setSelectedAppt(appt);
              setSelectedSlotId('');
            }}
          />
        </Card>
      ))}
      {selectedAppt && (
        <>
          <SectionTitle title="Available times" />
          <RequestState
            loading={slotsState.loading}
            error={slotsState.error}
            retry={slotsState.reload}
            empty={
              !slotsState.loading && !slotsState.error && !slots.length
                ? 'No other open slots available right now.'
                : undefined
            }
          />
          {slots.length > 0 && (
            <Card>
              {slots.map((slot: any) => (
                <ChoiceRow
                  key={slot.availability_slot_id}
                  title={new Date(slot.start_time).toLocaleString()}
                  selected={selectedSlotId === slot.availability_slot_id}
                  onPress={() => setSelectedSlotId(slot.availability_slot_id)}
                />
              ))}
              <Action
                title={saving ? 'Rescheduling…' : 'Confirm new time'}
                isLoading={saving}
                disabled={!selectedSlotId}
                onPress={() => void confirm()}
              />
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}

export function AccountDataExportScreen() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const exportAll = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    setDone(false);
    try {
      const res = await apiClient.get('/account/export');
      await Share.share({
        title: 'SarvUday account export',
        message: JSON.stringify(res.data, null, 2),
      });
      setDone(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title="Account data"
      subtitle="Export all records saved in your SarvUday account as JSON."
    >
      <Card>
        <IconTile name="download-outline" />
        <Text className="text-sm text-on-surface-variant leading-6">
          Includes your profile, preferences, reminders, support requests, and role-specific records
          (tracking history, appointments, prescriptions, or shared notes).
        </Text>
        {!!error && <Text className="text-sm text-error">{error}</Text>}
        {done && <Text className="text-sm text-primary">Export ready to share or save.</Text>}
        <Action
          title={busy ? 'Preparing export…' : 'Export account data'}
          isLoading={busy}
          onPress={() => void exportAll()}
        />
      </Card>
    </Screen>
  );
}

export function TherapistNotesScreen() {
  const role = useAuthStore((s) => s.user?.role || 'patient');
  const isTherapist = role === 'therapist';
  const state = useApiResource<{ notes?: any[] }>(
    isTherapist ? '/notes/counsellor' : '/notes/shared',
  );
  const [userId, setUserId] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isShared, setIsShared] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const notes = state.data?.notes || [];

  const create = async () => {
    if (saving || !userId.trim() || !title.trim() || !content.trim()) return;
    setSaving(true);
    setError('');
    try {
      await apiClient.post('/notes', {
        user_id: userId.trim(),
        title: title.trim(),
        content: content.trim(),
        is_shared: isShared,
      });
      setTitle('');
      setContent('');
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  const toggleShare = async (note: any) => {
    try {
      await apiClient.patch(`/notes/${encodeURIComponent(note.id)}`, {
        is_shared: !note.is_shared,
      });
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    }
  };

  const remove = async (id: string) => {
    try {
      await apiClient.delete(`/notes/${encodeURIComponent(id)}`);
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    }
  };

  return (
    <Screen
      title={isTherapist ? 'Session notes' : 'Shared therapist notes'}
      subtitle={
        isTherapist
          ? 'Write private drafts or share session summaries with patients.'
          : 'Notes and takeaways shared by your counsellor.'
      }
      onRefresh={state.reload}
      refreshing={state.refreshing}
      keyboard
    >
      {isTherapist && (
        <Card>
          <Text className="text-base font-semibold text-on-surface">New note</Text>
          <CustomInput
            label="Patient User ID"
            placeholder="NUSER-…"
            autoCapitalize="none"
            value={userId}
            onChangeText={setUserId}
          />
          <CustomInput
            label="Title"
            placeholder="Session summary…"
            value={title}
            onChangeText={setTitle}
          />
          <CustomInput
            label="Content"
            placeholder="Key points or follow-up steps…"
            multiline
            textAlignVertical="top"
            className="min-h-24"
            value={content}
            onChangeText={setContent}
          />
          <ChoiceRow
            title="Share with patient"
            multiple
            selected={isShared}
            onPress={() => setIsShared((v) => !v)}
          />
          {!!error && <Text className="text-sm text-error">{error}</Text>}
          <Action
            title={saving ? 'Saving…' : 'Save note'}
            isLoading={saving}
            disabled={!userId.trim() || !title.trim() || !content.trim()}
            onPress={() => void create()}
          />
        </Card>
      )}
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {!state.loading && !state.error && !notes.length && (
        <EmptyState
          icon="document-text-outline"
          title="No notes yet"
          message={
            isTherapist
              ? 'Notes you write for patients appear here.'
              : 'Notes shared by your counsellor will appear here.'
          }
        />
      )}
      {notes.map((note: any) => (
        <Card key={note.id}>
          <Text className="text-base font-semibold text-on-surface">{note.title}</Text>
          <Text className="text-xs text-primary">
            {isTherapist
              ? `${note.user_id} · ${note.is_shared ? 'Shared' : 'Private draft'}`
              : note.counsellor_name || 'Your counsellor'}
          </Text>
          <Text className="text-sm text-on-surface leading-6">{note.content}</Text>
          {isTherapist && (
            <View className="flex-row gap-2">
              <View className="flex-1">
                <Action
                  title={note.is_shared ? 'Make private' : 'Share'}
                  variant="secondary"
                  onPress={() => void toggleShare(note)}
                />
              </View>
              <View className="flex-1">
                <Action
                  title="Delete"
                  variant="outline"
                  onPress={() => void remove(note.id)}
                />
              </View>
            </View>
          )}
        </Card>
      ))}
    </Screen>
  );
}
