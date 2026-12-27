import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { apiClient } from '../../api/client';
import { errorMessage, useApiResource } from '../../hooks/use-api-resource';
import { IconTile, SectionTitle, SettingRow } from '../common/Elements';
import { ProgressBar } from '../common/ProgressBar';
import { Action, Card, Metric, RequestState, Screen } from '../common/Screen';
import { Touch } from '../common/Touch';
import { CustomInput } from '../forms/CustomInput';

type TabKey = 'today' | 'upcoming' | 'completed' | 'cancelled' | 'all';

function isToday(iso?: string) {
  if (!iso) return false;
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function relativeTimeLabel(iso: string) {
  const diffMin = Math.round((new Date(iso).getTime() - Date.now()) / 60000);
  if (diffMin <= 0 && diffMin > -60) return 'In progress or starting now';
  if (diffMin > 0 && diffMin < 60) return `Starts in ${diffMin} min`;
  const hours = Math.round(diffMin / 60);
  if (hours > 0 && hours < 24) return `Starts in ${hours} hr${hours === 1 ? '' : 's'}`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'Tomorrow';
  if (days > 1) return `In ${days} days`;
  return new Date(iso).toLocaleDateString();
}

export function TherapistDashboard() {
  const stats = useApiResource<any>('/counsellor/dashboard');
  const profile = useApiResource<any>('/counsellor/dashboard/profile');
  const appointments = useApiResource<any>('/counsellor/appointments?upcoming=false&limit=100');
  const availability = useApiResource<any>('/counsellor/availability');
  const payments = useApiResource<any>('/counsellor/payments?limit=5');
  const router = useRouter();

  const [tab, setTab] = useState<TabKey>('upcoming');
  const [query, setQuery] = useState('');
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [busyCancel, setBusyCancel] = useState(false);
  const [actionError, setActionError] = useState('');

  const all = useMemo(
    () => (Array.isArray(appointments.data?.appointments) ? appointments.data.appointments : []),
    [appointments.data],
  );

  const categorized = useMemo(() => {
    const today: any[] = [];
    const upcoming: any[] = [];
    const completed: any[] = [];
    const cancelled: any[] = [];
    const nowMs = Date.now();

    for (const appt of all) {
      const status = String(appt.status || '').toLowerCase();
      const when = appt.session?.session_scheduled_at;
      const isFuture = when ? new Date(when).getTime() >= nowMs - 30 * 60 * 1000 : false;
      if (status.includes('cancel')) {
        cancelled.push(appt);
      } else if (status === 'completed') {
        completed.push(appt);
      } else if (isFuture) {
        upcoming.push(appt);
        if (isToday(when)) today.push(appt);
      } else {
        completed.push(appt);
      }
    }

    upcoming.sort(
      (a, b) =>
        new Date(a.session?.session_scheduled_at || 0).getTime() -
        new Date(b.session?.session_scheduled_at || 0).getTime(),
    );
    return { today, upcoming, completed, cancelled, all };
  }, [all]);

  const nextAppt = categorized.upcoming[0] || null;

  const visible = useMemo(() => {
    const list = categorized[tab] || [];
    const term = query.trim().toLowerCase();
    if (!term) return list;
    return list.filter(
      (appt: any) =>
        String(appt.user?.name || '').toLowerCase().includes(term) ||
        String(appt.appointment_id || '').toLowerCase().includes(term),
    );
  }, [categorized, tab, query]);

  const recentPatients = useMemo(() => {
    const map = new Map<string, { user_id: string; name: string; lastVisit?: string }>();
    for (const appt of all) {
      if (appt.user?.user_id && !map.has(appt.user.user_id)) {
        map.set(appt.user.user_id, {
          user_id: appt.user.user_id,
          name: appt.user.name || 'Patient',
          lastVisit: appt.session?.session_scheduled_at,
        });
      }
    }
    return [...map.values()].slice(0, 4);
  }, [all]);

  const allSlots = Array.isArray(availability.data?.slots) ? availability.data.slots : [];
  const openSlots = allSlots
    .filter((s: any) => s.status === 'available' && new Date(s.end_time).getTime() > Date.now())
    .sort((a: any, b: any) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
  const bookedSlotsCount = allSlots.filter((s: any) => s.status !== 'available').length;

  const profileData = profile.data || {};
  const missingFields = [
    !profileData.bio && 'Bio',
    !(profileData.specializations?.length > 0) && 'Specializations',
    !(profileData.languages?.length > 0) && 'Languages',
    !profileData.session_fee && 'Session fee',
    !profileData.license_number && 'License number',
    !profileData.city && 'City',
  ].filter(Boolean) as string[];

  const rawCompletion = Number(stats.data?.profile_completion ?? 0);
  const completionPct = Math.round(
    rawCompletion <= 1 && rawCompletion > 0 ? rawCompletion * 100 : rawCompletion,
  );
  const rawRate = Number(stats.data?.completion_rate ?? 0);
  const ratePct = Math.round(rawRate <= 1 && rawRate > 0 ? rawRate * 100 : rawRate);
  const revenue = Number(stats.data?.revenue ?? payments.data?.total_amount ?? 0);

  const greetingTitle = profileData.name
    ? `Dr. ${String(profileData.name).replace(/^dr\.?\s*/i, '')}`
    : 'Your practice';

  const reloadAll = () => {
    stats.reload();
    profile.reload();
    appointments.reload();
    availability.reload();
    payments.reload();
  };

  const confirmCancel = async (id: string) => {
    if (busyCancel) return;
    setBusyCancel(true);
    setActionError('');
    try {
      const qs = cancelReason.trim() ? `?reason=${encodeURIComponent(cancelReason.trim())}` : '';
      await apiClient.patch(`/counsellor/appointments/cancel/${encodeURIComponent(id)}${qs}`);
      setCancelingId(null);
      setCancelReason('');
      reloadAll();
    } catch (cause) {
      setActionError(errorMessage(cause));
    } finally {
      setBusyCancel(false);
    }
  };

  return (
    <Screen
      title={greetingTitle}
      subtitle="Consultations, availability, patients, and payouts."
      onRefresh={reloadAll}
      refreshing={
        stats.refreshing ||
        profile.refreshing ||
        appointments.refreshing ||
        availability.refreshing ||
        payments.refreshing
      }
    >
      {profile.data && (
        <View
          className={
            'self-start px-3 py-1 rounded-full ' +
            (profileData.is_approved ? 'bg-secondary-container' : 'bg-surface-container')
          }
        >
          <Text
            className={
              'text-xs font-semibold ' +
              (profileData.is_approved ? 'text-on-secondary-container' : 'text-on-surface-variant')
            }
          >
            {profileData.is_approved ? 'Verified practitioner' : 'Pending verification'}
          </Text>
        </View>
      )}

      <RequestState loading={stats.loading} error={stats.error || actionError} retry={reloadAll} />

      {/* Next Consultation Spotlight */}
      <Card>
        <IconTile name="videocam-outline" />
        <Text className="text-xs font-semibold tracking-wider text-primary">
          {nextAppt?.session?.session_scheduled_at
            ? `NEXT · ${relativeTimeLabel(nextAppt.session.session_scheduled_at).toUpperCase()}`
            : nextAppt
              ? 'NEXT CONSULTATION'
              : 'UP NEXT'}
        </Text>
        <Text className="text-xl font-semibold text-on-surface">
          {nextAppt ? nextAppt.user?.name || 'Patient' : 'No upcoming consultations'}
        </Text>
        <Text className="text-sm text-on-surface-variant">
          {nextAppt?.session?.session_scheduled_at
            ? `${new Date(nextAppt.session.session_scheduled_at).toLocaleString()}${profileData.session_duration ? ` · ${profileData.session_duration} min` : ''}`
            : 'Add open slots so clients can book time with you.'}
        </Text>
        {nextAppt ? (
          <View className="flex-row gap-2">
            {nextAppt.session?.session_id && (
              <View className="flex-1">
                <Action
                  title="Join session"
                  onPress={() =>
                    router.push({
                      pathname: '/call/[id]',
                      params: { id: nextAppt.session.session_id },
                    })
                  }
                />
              </View>
            )}
            {nextAppt.user?.user_id && (
              <View className="flex-1">
                <Action
                  title="Patient record"
                  variant="secondary"
                  onPress={() =>
                    router.push({
                      pathname: '/counsellor/patient/[id]',
                      params: { id: nextAppt.user.user_id },
                    })
                  }
                />
              </View>
            )}
          </View>
        ) : (
          <Action
            title="Manage availability"
            onPress={() => router.push('/counsellor/availability')}
          />
        )}
      </Card>

      {/* Full Practice KPIs */}
      {stats.data && (
        <View className="gap-3">
          <Metric label="Upcoming appointments" value={stats.data.upcoming_appointments} />
          <Metric label="Recorded sessions" value={stats.data.total_sessions} />
          <Metric label="Completion rate" value={`${ratePct}%`} />
          <Metric label="Recorded revenue (INR)" value={`₹${revenue.toLocaleString()}`} />
          <Metric
            label="Average review rating"
            value={
              stats.data.average_rating != null
                ? Number(stats.data.average_rating).toFixed(1)
                : 'No reviews'
            }
          />
          <Metric label="Open availability slots" value={openSlots.length} />
        </View>
      )}

      {/* Profile Strength + Missing Fields */}
      {stats.data && (
        <Card>
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-semibold text-on-surface">Profile strength</Text>
            <Text className="text-sm font-semibold text-primary">{completionPct}%</Text>
          </View>
          <ProgressBar
            value={Math.min(1, Math.max(0, completionPct / 100))}
            label="Profile completeness"
          />
          {missingFields.length > 0 ? (
            <Text className="text-xs text-on-surface-variant leading-5">
              Add {missingFields.slice(0, 3).join(', ')} to improve patient discovery.
            </Text>
          ) : (
            <Text className="text-xs text-primary">Your practitioner profile is complete.</Text>
          )}
          <Action
            title={missingFields.length > 0 ? 'Complete profile' : 'Edit profile'}
            variant="secondary"
            onPress={() => router.push('/profile/edit')}
          />
        </Card>
      )}

      {/* Availability Next 3 Open Slots */}
      <Card>
        <View className="flex-row items-center justify-between">
          <Text className="text-base font-semibold text-on-surface">Availability</Text>
          <Text className="text-xs text-on-surface-variant">
            {openSlots.length} open · {bookedSlotsCount} booked
          </Text>
        </View>
        {openSlots.length > 0 ? (
          <View className="gap-1.5">
            {openSlots.slice(0, 3).map((slot: any) => (
              <View
                key={slot.availability_slot_id}
                className="flex-row items-center justify-between bg-surface-container rounded-xl px-3 py-2"
              >
                <Text className="text-xs text-on-surface">
                  {new Date(slot.start_time).toLocaleDateString()}
                </Text>
                <Text className="text-xs text-on-surface-variant">
                  {new Date(slot.start_time).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text className="text-xs text-on-surface-variant">No upcoming open slots added yet.</Text>
        )}
        <Action
          title="Manage schedule"
          variant="secondary"
          onPress={() => router.push('/counsellor/availability')}
        />
      </Card>

      {/* Searchable, Tabbed Appointment Queue */}
      <SectionTitle title="Appointment queue" />
      <CustomInput
        label="Search appointments"
        placeholder="Patient name or appointment ID…"
        value={query}
        onChangeText={setQuery}
      />
      <View className="flex-row flex-wrap gap-2 py-1">
        {(
          [
            ['today', `Today (${categorized.today.length})`],
            ['upcoming', `Upcoming (${categorized.upcoming.length})`],
            ['completed', `Completed (${categorized.completed.length})`],
            ['cancelled', `Cancelled (${categorized.cancelled.length})`],
            ['all', `All (${categorized.all.length})`],
          ] as const
        ).map(([key, label]) => {
          const active = tab === key;
          return (
            <Touch
              key={key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setTab(key)}
              className={
                'px-3.5 py-2 rounded-full ' + (active ? 'bg-primary' : 'bg-surface-container')
              }
            >
              <Text
                className={
                  'text-xs font-medium ' + (active ? 'text-on-primary' : 'text-on-surface')
                }
              >
                {label}
              </Text>
            </Touch>
          );
        })}
      </View>

      {!appointments.loading && !visible.length && (
        <Card>
          <Text className="text-sm text-on-surface-variant">
            {query.trim()
              ? 'No appointments match your search.'
              : `No ${tab === 'all' ? '' : tab + ' '}appointments yet.`}
          </Text>
        </Card>
      )}

      {visible.slice(0, 12).map((appt: any) => {
        const statusKey = String(appt.status || '').toLowerCase();
        const canCancel = !statusKey.includes('cancel') && statusKey !== 'completed';
        const isConfirming = cancelingId === appt.appointment_id;
        const patientName = appt.user?.name || 'Patient';

        return (
          <Card key={appt.appointment_id}>
            <Text className="text-base font-semibold text-on-surface">{patientName}</Text>
            <Text className="text-xs text-primary capitalize">{appt.status || 'scheduled'}</Text>
            {appt.session?.session_scheduled_at && (
              <Text className="text-xs text-on-surface-variant">
                {new Date(appt.session.session_scheduled_at).toLocaleString()}
              </Text>
            )}
            <View className="flex-row flex-wrap gap-2 mt-1">
              {appt.user?.user_id && (
                <View className="flex-1">
                  <Action
                    title="Record"
                    variant="secondary"
                    onPress={() =>
                      router.push({
                        pathname: '/counsellor/patient/[id]',
                        params: { id: appt.user.user_id },
                      })
                    }
                  />
                </View>
              )}
              <View className="flex-1">
                <Action
                  title="Prescribe"
                  variant="secondary"
                  onPress={() => router.push('/prescriptions')}
                />
              </View>
            </View>
            {canCancel && !isConfirming && (
              <Action
                title="Cancel appointment"
                variant="outline"
                onPress={() => {
                  setCancelingId(appt.appointment_id);
                  setCancelReason('');
                }}
              />
            )}
            {isConfirming && (
              <View className="gap-2 pt-2 border-t border-outline">
                <Text className="text-xs font-medium text-error">
                  Cancel appointment with {patientName}?
                </Text>
                <CustomInput
                  label="Cancellation reason (optional)"
                  placeholder="Optional note…"
                  value={cancelReason}
                  onChangeText={setCancelReason}
                />
                <View className="flex-row gap-2">
                  <View className="flex-1">
                    <Action
                      title={busyCancel ? 'Cancelling…' : 'Confirm cancel'}
                      variant="destructive"
                      isLoading={busyCancel}
                      onPress={() => void confirmCancel(appt.appointment_id)}
                    />
                  </View>
                  <View className="flex-1">
                    <Action
                      title="Keep"
                      variant="secondary"
                      disabled={busyCancel}
                      onPress={() => {
                        setCancelingId(null);
                        setCancelReason('');
                      }}
                    />
                  </View>
                </View>
              </View>
            )}
          </Card>
        );
      })}

      {/* Recent Patients */}
      <SectionTitle title="Recent patients" />
      <View className="bg-surface rounded-3xl overflow-hidden">
        {recentPatients.length > 0 ? (
          recentPatients.map((patient, idx) => (
            <SettingRow
              key={patient.user_id}
              title={patient.name}
              icon="person-outline"
              tone="blue"
              last={idx === recentPatients.length - 1}
              onPress={() =>
                router.push({
                  pathname: '/counsellor/patient/[id]',
                  params: { id: patient.user_id },
                })
              }
            />
          ))
        ) : (
          <View className="p-5">
            <Text className="text-sm text-on-surface-variant">
              Patients appear here after booking.
            </Text>
          </View>
        )}
      </View>

      {/* Payout Summary */}
      <Card>
        <Text className="text-sm font-semibold text-on-surface">Payouts summary</Text>
        <Text className="text-2xl font-bold text-on-surface">
          ₹{Number(payments.data?.total_amount ?? stats.data?.revenue ?? 0).toLocaleString()}
        </Text>
        <Text className="text-xs text-on-surface-variant">
          {payments.data?.payments?.length
            ? `${payments.data.payments.length} recent payout record(s)`
            : 'No payouts settled yet.'}
        </Text>
        <Action
          title="View payout records"
          variant="secondary"
          onPress={() => router.push('/finance/revenue-dashboard')}
        />
      </Card>

      {/* Quick Practice Navigation */}
      <SectionTitle title="Your care work" />
      <View className="bg-surface rounded-3xl overflow-hidden">
        <SettingRow
          title="Manage availability"
          icon="time-outline"
          onPress={() => router.push('/counsellor/availability')}
        />
        <SettingRow
          title="Prescriptions"
          icon="medical-outline"
          tone="blue"
          onPress={() => router.push('/prescriptions')}
        />
        <SettingRow
          title="Session notes"
          icon="reader-outline"
          onPress={() => router.push('/(tabs)/therapist_notes')}
        />
        <SettingRow
          title="Your appointments"
          icon="calendar-outline"
          onPress={() => router.push('/(tabs)/appointments')}
        />
        <SettingRow
          title="Your patients"
          icon="people-outline"
          tone="blue"
          onPress={() => router.push('/counsellor/patients')}
        />
        <SettingRow
          title="Messages"
          icon="chatbubble-ellipses-outline"
          onPress={() => router.push('/(tabs)/chat')}
        />
        <SettingRow
          title="Payout records"
          icon="wallet-outline"
          tone="lavender"
          last
          onPress={() => router.push('/finance/revenue-dashboard')}
        />
      </View>

      <SectionTitle title="Your account" />
      <View className="bg-surface rounded-3xl overflow-hidden">
        <SettingRow
          title="All your tools"
          icon="grid-outline"
          onPress={() => router.push('/library')}
        />
        <SettingRow
          title="Your profile"
          icon="person-circle-outline"
          last
          onPress={() => router.push('/(tabs)/profile')}
        />
      </View>
    </Screen>
  );
}
