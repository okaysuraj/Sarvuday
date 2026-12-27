import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';
import { mean, moodValue, recentRecords, recordedStreak } from '../../utils/healthMetrics';
import { DataState, Metric, PageHeading } from '../common/DataState';

const CARE_TOOLS = [
  { path: '/mood-tracker/add', label: 'Check in', desc: 'Log mood & energy', icon: 'mood', tone: 'bg-[#E4EFE9] text-[#1A4232]' },
  { path: '/tracking/emotion-wheel', label: 'Name the feeling', desc: 'Emotion selector', icon: 'favorite', tone: 'bg-[#FBEBEC] text-[#8A2424]' },
  { path: '/journal', label: 'Daily journal', desc: 'Write a reflection', icon: 'edit_note', tone: 'bg-[#F4EFE4] text-[#5D4A22]' },
  { path: '/exercises', label: 'Exercise library', desc: 'Breathing & CBT tools', icon: 'self_improvement', tone: 'bg-[#E4EFE9] text-[#1A4232]' },
  { path: '/appointments', label: 'Appointments', desc: 'Upcoming sessions', icon: 'calendar_month', tone: 'bg-[#E6F0F4] text-[#1F4150]' },
  { path: '/prescriptions', label: 'Prescriptions', desc: 'Counsellor records', icon: 'medication', tone: 'bg-[#E6F0F4] text-[#1F4150]' },
  { path: '/therapists', label: 'Find a therapist', desc: 'Verified counsellors', icon: 'stethoscope', tone: 'bg-[#E4EFE9] text-[#1A4232]' },
  { path: '/ai-chat', label: 'AI companion', desc: 'Available 24/7', icon: 'smart_toy', tone: 'bg-[#E6F0F4] text-[#1F4150]' },
  { path: '/progress', label: 'Progress', desc: 'Review your trends', icon: 'insights', tone: 'bg-[#F4EFE4] text-[#5D4A22]' },
];

export function UserDashboard() {
  const dashboard = useApiData('/user/dashboard');
  const moods = useApiData('/user/tracking/mood/history');
  const records = Array.isArray(moods.data) ? moods.data : [];
  const week = recentRecords(records, 7);
  return (
    <section className="space-y-8">
      <PageHeading title="Your wellbeing dashboard">
        Check in, review your records, or connect with a therapist.
      </PageHeading>
      <DataState {...dashboard}>
        {dashboard.data?.user?.name && (
          <p className="text-base font-medium text-[#131B17]">
            Welcome back, {dashboard.data.user.name}.
          </p>
        )}
      </DataState>
      <DataState {...moods}>
        <div className="grid sm:grid-cols-3 gap-4">
          <Metric label="Check-ins in the last 7 days" value={week.length} />
          <Metric
            label="Average recorded mood (0–4)"
            value={mean(week.map((record) => moodValue(record.mood)))?.toFixed(1)}
          />
          <Metric label="Consecutive days checked in" value={recordedStreak(records)} />
        </div>
      </DataState>
      <nav aria-label="Care tools" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CARE_TOOLS.map((tool) => (
          <Link
            key={tool.path}
            to={tool.path}
            className="group bg-white border border-[#DCE2DA] rounded-2xl p-5 flex items-center justify-between gap-4 shadow-subtle hover-lift"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tool.tone}`}
              >
                <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                  {tool.icon}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#131B17] truncate">{tool.label}</p>
                <p className="text-xs text-[#526058] truncate">{tool.desc}</p>
              </div>
            </div>
            <span
              aria-hidden="true"
              className="material-symbols-rounded text-[18px] text-[#526058] transition-transform duration-150 group-hover:translate-x-0.5"
            >
              chevron_right
            </span>
          </Link>
        ))}
      </nav>
    </section>
  );
}

const STATUS_BADGE = {
  scheduled: 'bg-[#E6F0F4] text-[#1F4150] border-[#CADCE4]',
  confirmed: 'bg-[#E4EFE9] text-[#1A4232] border-[#C6DBD0]',
  completed: 'bg-[#ECEFE9] text-[#395146] border-[#DCE2DA]',
  cancelled: 'bg-[#FBEBEC] text-[#8A2424] border-[#EFCFD1]',
  canceled: 'bg-[#FBEBEC] text-[#8A2424] border-[#EFCFD1]',
};

function isSameLocalDay(iso, ref) {
  if (!iso) return false;
  const d = new Date(iso);
  return (
    d.getFullYear() === ref.getFullYear() &&
    d.getMonth() === ref.getMonth() &&
    d.getDate() === ref.getDate()
  );
}

function relativeTimeLabel(iso, nowMs) {
  const diffMs = new Date(iso).getTime() - nowMs;
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin <= 0 && diffMin > -60) return 'In progress or starting now';
  if (diffMin > 0 && diffMin < 60) return `Starts in ${diffMin} min`;
  const hours = Math.round(diffMin / 60);
  if (hours > 0 && hours < 24) return `Starts in ${hours} hr${hours === 1 ? '' : 's'}`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'Tomorrow';
  if (days > 1) return `In ${days} days`;
  return new Date(iso).toLocaleDateString();
}

export function CounsellorDashboard() {
  const stats = useApiData('/counsellor/dashboard');
  const profile = useApiData('/counsellor/dashboard/profile');
  const appointments = useApiData('/counsellor/appointments?upcoming=false&limit=100');
  const availability = useApiData('/counsellor/availability');
  const payments = useApiData('/counsellor/payments?limit=5');

  const [tab, setTab] = useState('upcoming');
  const [query, setQuery] = useState('');
  const [cancelingId, setCancelingId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [busyCancel, setBusyCancel] = useState(false);

  const allAppointments = useMemo(
    () => (Array.isArray(appointments.data?.appointments) ? appointments.data.appointments : []),
    [appointments.data],
  );

  const now = useMemo(() => new Date(), []);
  const nowMs = now.getTime();

  const categorized = useMemo(() => {
    const today = [];
    const upcoming = [];
    const completed = [];
    const cancelled = [];

    for (const appt of allAppointments) {
      const status = String(appt.status || '').toLowerCase();
      const when = appt.session?.session_scheduled_at;
      const isFuture = when ? new Date(when).getTime() >= nowMs - 30 * 60 * 1000 : false;

      if (status.includes('cancel')) {
        cancelled.push(appt);
      } else if (status === 'completed') {
        completed.push(appt);
      } else if (isFuture) {
        upcoming.push(appt);
        if (isSameLocalDay(when, now)) today.push(appt);
      } else {
        completed.push(appt);
      }
    }

    upcoming.sort(
      (a, b) =>
        new Date(a.session?.session_scheduled_at || 0).getTime() -
        new Date(b.session?.session_scheduled_at || 0).getTime(),
    );
    return { today, upcoming, completed, cancelled, all: allAppointments };
  }, [allAppointments, now, nowMs]);

  const nextAppt = categorized.upcoming[0] || null;

  const filteredAppointments = useMemo(() => {
    const list = categorized[tab] || [];
    const term = query.trim().toLowerCase();
    if (!term) return list;
    return list.filter(
      (appt) =>
        String(appt.user?.name || '').toLowerCase().includes(term) ||
        String(appt.appointment_id || '').toLowerCase().includes(term),
    );
  }, [categorized, tab, query]);

  const recentPatients = useMemo(() => {
    const map = new Map();
    for (const appt of allAppointments) {
      if (appt.user?.user_id && !map.has(appt.user.user_id)) {
        map.set(appt.user.user_id, {
          user_id: appt.user.user_id,
          name: appt.user.name || 'Patient',
          lastVisit: appt.session?.session_scheduled_at,
        });
      }
    }
    return [...map.values()].slice(0, 4);
  }, [allAppointments]);

  const slots = Array.isArray(availability.data?.slots) ? availability.data.slots : [];
  const openSlots = slots
    .filter((s) => s.status === 'available' && new Date(s.end_time).getTime() > nowMs)
    .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
  const bookedSlots = slots.filter((s) => s.status !== 'available');

  const profileData = profile.data || {};
  const missingFields = [
    !profileData.bio && 'Bio',
    !(profileData.specializations?.length > 0) && 'Specializations',
    !(profileData.languages?.length > 0) && 'Languages',
    !profileData.session_fee && 'Session fee',
    !profileData.license_number && 'License number',
    !profileData.city && 'City',
  ].filter(Boolean);

  const rawCompletion = Number(stats.data?.profile_completion ?? 0);
  const completionPct = Math.round(rawCompletion <= 1 && rawCompletion > 0 ? rawCompletion * 100 : rawCompletion);
  const rawRate = Number(stats.data?.completion_rate ?? 0);
  const completionRatePct = Math.round(rawRate <= 1 && rawRate > 0 ? rawRate * 100 : rawRate);
  const revenue = Number(stats.data?.revenue ?? payments.data?.total_amount ?? 0);

  const handleCancelAppointment = async (appointmentId) => {
    if (busyCancel) return;
    setBusyCancel(true);
    try {
      const params = cancelReason.trim() ? { reason: cancelReason.trim() } : undefined;
      await axiosInstance.patch(
        `/counsellor/appointments/cancel/${encodeURIComponent(appointmentId)}`,
        null,
        { params },
      );
      toast.success('Appointment cancelled.');
      setCancelingId(null);
      setCancelReason('');
      appointments.retry();
      stats.retry();
      availability.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not cancel appointment.');
    } finally {
      setBusyCancel(false);
    }
  };

  return (
    <section className="space-y-6 pb-12">
      {/* Header + Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[#131B17]">
              {profileData.name ? `Dr. ${profileData.name.replace(/^dr\.?\s*/i, '')}` : 'Your practice'}
            </h1>
            {profile.data && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                  profileData.is_approved
                    ? 'bg-[#E4EFE9] text-[#1A4232] border-[#C6DBD0]'
                    : 'bg-[#F4EFE4] text-[#5D4A22] border-[#E5DAC2]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    profileData.is_approved ? 'bg-[#265341]' : 'bg-[#8C6D2E]'
                  }`}
                  aria-hidden="true"
                />
                {profileData.is_approved ? 'Verified practitioner' : 'Pending verification'}
              </span>
            )}
          </div>
          <p className="text-sm text-[#526058]">
            Manage today&apos;s consultations, patient queue, open slots, and payouts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/schedule" className="btn-forest text-xs px-4 py-2.5">
            <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
              add
            </span>
            Add availability
          </Link>
          <Link to="/prescriptions" className="btn-secondary text-xs px-4 py-2.5">
            <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
              medication
            </span>
            Prescriptions
          </Link>
          <Link to="/counsellor-dashboard/patients" className="btn-secondary text-xs px-4 py-2.5">
            <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
              groups
            </span>
            Patients
          </Link>
        </div>
      </div>

      {/* Next Consultation Spotlight */}
      <div className="rounded-[24px] bg-[#12271F] text-white border border-[#1E3B2F] p-6 sm:p-7 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
        {nextAppt ? (
          <>
            <div className="space-y-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#BDD3C5]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7EC49E]" aria-hidden="true" />
                Next consultation ·{' '}
                {nextAppt.session?.session_scheduled_at
                  ? relativeTimeLabel(nextAppt.session.session_scheduled_at, nowMs)
                  : 'Scheduled'}
              </span>
              <h2 className="text-2xl font-semibold text-white truncate">
                {nextAppt.user?.name || 'Patient'}
              </h2>
              <p className="text-sm text-[#D1DFD6] tabular-nums">
                {nextAppt.session?.session_scheduled_at
                  ? new Date(nextAppt.session.session_scheduled_at).toLocaleString()
                  : 'Time pending'}
                {profileData.session_duration ? ` · ${profileData.session_duration} min` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {nextAppt.session?.session_id && (
                <Link
                  to={`/counselling-session/${nextAppt.session.session_id}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#12271F] text-xs font-semibold hover:bg-[#E4EFE9] transition-colors whitespace-nowrap"
                >
                  <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
                    videocam
                  </span>
                  Join session
                </Link>
              )}
              {nextAppt.user?.user_id && (
                <Link
                  to={`/counsellor-dashboard/patients/${encodeURIComponent(nextAppt.user.user_id)}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 border border-white/25 text-white text-xs font-medium hover:bg-white/20 transition-colors whitespace-nowrap"
                >
                  Patient record
                </Link>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-[#BDD3C5]">Up next</span>
              <h2 className="text-xl font-semibold text-white">No upcoming consultations right now</h2>
              <p className="text-sm text-[#D1DFD6]">
                Keep open slots up to date so clients can book time with you easily.
              </p>
            </div>
            <Link
              to="/schedule"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#12271F] text-xs font-semibold hover:bg-[#E4EFE9] transition-colors shrink-0 whitespace-nowrap"
            >
              Manage schedule
            </Link>
          </>
        )}
      </div>

      {/* Practice KPI Strip */}
      <DataState {...stats}>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <Metric label="Upcoming" value={stats.data?.upcoming_appointments ?? 0} />
          <Metric label="Total sessions" value={stats.data?.total_sessions ?? 0} />
          <Metric label="Revenue (INR)" value={`₹${revenue.toLocaleString()}`} />
          <Metric label="Completion rate" value={`${completionRatePct}%`} />
          <Metric
            label="Rating"
            value={
              stats.data?.average_rating != null
                ? `${Number(stats.data.average_rating).toFixed(1)} ★`
                : 'No reviews'
            }
          />
          <Metric label="Open slots" value={openSlots.length} />
        </div>
      </DataState>

      {/* Main 2-column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Appointment Queue (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-[#DCE2DA] rounded-[24px] p-5 sm:p-6 shadow-subtle space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-[#131B17]">Appointment queue</h2>
            <label className="relative block w-full sm:w-64">
              <span className="sr-only">Search appointments</span>
              <span
                className="material-symbols-rounded text-[18px] text-[#526058] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                className="input-field h-10 rounded-full pl-10 pr-4 py-0 text-xs"
                placeholder="Search patient or ID…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-[#E9EDE7] pb-3" role="tablist">
            {[
              ['today', 'Today', categorized.today.length],
              ['upcoming', 'Upcoming', categorized.upcoming.length],
              ['completed', 'Completed', categorized.completed.length],
              ['cancelled', 'Cancelled', categorized.cancelled.length],
              ['all', 'All', categorized.all.length],
            ].map(([key, label, count]) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#153227] text-white'
                      : 'bg-[#F4F6F3] text-[#526058] hover:text-[#131B17] hover:bg-[#ECEFE9]'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`tabular-nums text-[11px] ${
                      active ? 'text-[#DCE9E1]' : 'text-[#526058]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <DataState
            {...appointments}
            empty={!appointments.loading && !appointments.error && !filteredAppointments.length}
            emptyMessage={
              query.trim()
                ? 'No appointments match your search.'
                : `No ${tab === 'all' ? '' : tab + ' '}appointments yet.`
            }
          >
            <ul className="space-y-3">
              {filteredAppointments.map((appt) => {
                const statusKey = String(appt.status || '').toLowerCase();
                const badgeClass =
                  STATUS_BADGE[statusKey] || 'bg-[#ECEFE9] text-[#395146] border-[#DCE2DA]';
                const canCancel =
                  !statusKey.includes('cancel') && statusKey !== 'completed';
                const isConfirming = cancelingId === appt.appointment_id;
                const name = appt.user?.name || 'Patient';

                return (
                  <li
                    key={appt.appointment_id}
                    className="rounded-2xl border border-[#E9EDE7] bg-[#F9FAF8] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-[#E4EFE9] text-[#1A4232] border border-[#C6DBD0] flex items-center justify-center text-sm font-semibold shrink-0">
                          {name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#131B17] truncate">{name}</p>
                          <p className="text-xs text-[#526058] tabular-nums">
                            {appt.session?.session_scheduled_at
                              ? new Date(appt.session.session_scheduled_at).toLocaleString()
                              : 'Schedule pending'}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border capitalize ${badgeClass}`}
                      >
                        {appt.status || 'scheduled'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E9EDE7]">
                      {appt.session?.session_id && !statusKey.includes('cancel') && (
                        <Link
                          to={`/counselling-session/${appt.session.session_id}`}
                          className="btn-forest text-xs px-3.5 py-1.5"
                        >
                          Open session
                        </Link>
                      )}
                      {appt.user?.user_id && (
                        <Link
                          to={`/counsellor-dashboard/patients/${encodeURIComponent(appt.user.user_id)}`}
                          className="btn-secondary text-xs px-3.5 py-1.5"
                        >
                          Record
                        </Link>
                      )}
                      <Link
                        to="/prescriptions"
                        className="btn-secondary text-xs px-3.5 py-1.5"
                      >
                        Prescribe
                      </Link>
                      {canCancel && !isConfirming && (
                        <button
                          type="button"
                          onClick={() => {
                            setCancelingId(appt.appointment_id);
                            setCancelReason('');
                          }}
                          className="ml-auto text-xs font-medium text-[#8A2424] hover:underline px-2 py-1"
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                    {isConfirming && (
                      <div className="rounded-xl bg-[#FBEBEC]/70 border border-[#EFCFD1] p-3.5 space-y-2.5">
                        <p className="text-xs font-medium text-[#8A2424]">
                          Cancel this appointment with {name}?
                        </p>
                        <input
                          type="text"
                          className="input-field h-9 text-xs bg-white"
                          placeholder="Optional reason for cancellation…"
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyCancel}
                            onClick={() => handleCancelAppointment(appt.appointment_id)}
                            className="px-3.5 py-1.5 rounded-full bg-[#8A2424] text-white text-xs font-medium hover:bg-[#741D1D]"
                          >
                            {busyCancel ? 'Cancelling…' : 'Confirm cancel'}
                          </button>
                          <button
                            type="button"
                            disabled={busyCancel}
                            onClick={() => {
                              setCancelingId(null);
                              setCancelReason('');
                            }}
                            className="px-3.5 py-1.5 rounded-full bg-white border border-[#DCE2DA] text-xs font-medium text-[#131B17]"
                          >
                            Keep
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </DataState>
        </div>

        {/* Practice Sidebar (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Profile Completeness */}
          <div className="bg-white border border-[#DCE2DA] rounded-2xl p-5 shadow-subtle space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#131B17]">Profile strength</h2>
              <span className="text-xs font-semibold text-[#1A4232] tabular-nums">
                {completionPct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#E4E9E1] overflow-hidden">
              <div
                className="h-full bg-[#153227] rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, completionPct))}%` }}
              />
            </div>
            {missingFields.length > 0 ? (
              <p className="text-xs text-[#526058] leading-relaxed">
                Add {missingFields.slice(0, 3).join(', ')} to improve patient discovery.
              </p>
            ) : (
              <p className="text-xs text-[#1A4232]">Your practitioner profile is complete.</p>
            )}
            <Link to="/profile/edit" className="btn-secondary w-full text-xs py-2">
              {missingFields.length > 0 ? 'Complete profile' : 'Edit profile'}
            </Link>
          </div>

          {/* Availability Snapshot */}
          <div className="bg-white border border-[#DCE2DA] rounded-2xl p-5 shadow-subtle space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#131B17]">Availability</h2>
              <span className="text-xs text-[#526058] tabular-nums">
                {openSlots.length} open · {bookedSlots.length} booked
              </span>
            </div>
            {openSlots.length > 0 ? (
              <ul className="space-y-2 text-xs text-[#131B17] tabular-nums">
                {openSlots.slice(0, 3).map((slot) => (
                  <li
                    key={slot.availability_slot_id}
                    className="rounded-xl bg-[#F4F6F3] border border-[#E9EDE7] px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <span>{new Date(slot.start_time).toLocaleDateString()}</span>
                    <span className="text-[#526058]">
                      {new Date(slot.start_time).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#526058]">No upcoming open slots added yet.</p>
            )}
            <Link to="/schedule" className="btn-secondary w-full text-xs py-2">
              Manage schedule
            </Link>
          </div>

          {/* Recent Patients */}
          <div className="bg-white border border-[#DCE2DA] rounded-2xl p-5 shadow-subtle space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#131B17]">Recent patients</h2>
              <Link
                to="/counsellor-dashboard/patients"
                className="text-xs font-medium text-[#265341] hover:underline"
              >
                View all
              </Link>
            </div>
            {recentPatients.length > 0 ? (
              <ul className="space-y-2">
                {recentPatients.map((patient) => (
                  <li key={patient.user_id}>
                    <Link
                      to={`/counsellor-dashboard/patients/${encodeURIComponent(patient.user_id)}`}
                      className="flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-[#F4F6F3] transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-[#E6F0F4] text-[#1F4150] flex items-center justify-center text-xs font-semibold shrink-0">
                        {patient.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#131B17] truncate">
                          {patient.name}
                        </p>
                        {patient.lastVisit && (
                          <p className="text-[11px] text-[#526058] tabular-nums">
                            {new Date(patient.lastVisit).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#526058]">Patients appear here after booking.</p>
            )}
          </div>

          {/* Payout Summary */}
          <div className="bg-white border border-[#DCE2DA] rounded-2xl p-5 shadow-subtle space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#131B17]">Payouts</h2>
              <Link to="/earnings" className="text-xs font-medium text-[#265341] hover:underline">
                Details
              </Link>
            </div>
            <p className="text-2xl font-semibold text-[#131B17] tabular-nums">
              ₹{Number(payments.data?.total_amount ?? stats.data?.revenue ?? 0).toLocaleString()}
            </p>
            <p className="text-xs text-[#526058]">
              {payments.data?.payments?.length
                ? `${payments.data.payments.length} recent payout record(s)`
                : 'No payouts settled yet.'}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}

export function AdminDashboard() {
  const state = useApiData('/admin/dashboard');
  return (
    <section className="space-y-6">
      <PageHeading title="Platform overview">
        Current records from the platform database.
      </PageHeading>
      <DataState {...state}>
        <div className="grid sm:grid-cols-3 gap-4">
          <Metric label="Registered users" value={state.data?.total_active_users} />
          <Metric label="Counsellor records" value={state.data?.active_therapists} />
          <Metric label="Recorded revenue (INR)" value={state.data?.total_revenue} />
        </div>
      </DataState>
      <div className="flex flex-wrap gap-3">
        <Link to="/admin-dashboard/moderation" className="btn-secondary text-xs">
          Review moderation queue
        </Link>
        <Link to="/admin/therapist-verification" className="btn-secondary text-xs">
          Counsellor verification
        </Link>
        <Link to="/admin/users" className="btn-secondary text-xs">
          Registered users
        </Link>
        <Link to="/admin/crisis-logs" className="btn-secondary text-xs">
          Support request logs
        </Link>
        <Link to="/admin/requests" className="btn-secondary text-xs">
          Refund &amp; deletion requests
        </Link>
        <Link to="/admin/disorders" className="btn-secondary text-xs">
          Condition guides CMS
        </Link>
        <Link to="/admin/analytics" className="btn-secondary text-xs">
          Analytics
        </Link>
        <Link to="/admin/team" className="btn-secondary text-xs">
          Admin team
        </Link>
      </div>
    </section>
  );
}

export function EarningsDashboard() {
  const state = useApiData('/counsellor/payments?limit=20');
  const payments = state.data?.payments || [];
  return (
    <section>
      <PageHeading title="Your payouts">
        Payout records and their recorded settlement status.
      </PageHeading>
      <DataState {...state}>
        <div className="mb-6">
          <Metric label="Total recorded payout amount (INR)" value={state.data?.total_amount} />
        </div>
        {payments.length ? (
          <ul className="space-y-3">
            {payments.map((payment) => (
              <li
                key={payment.payment_id}
                className="rounded-2xl border border-[#DCE2DA] bg-white p-5 flex flex-wrap justify-between gap-4 shadow-subtle text-sm tabular-nums"
              >
                <span className="font-mono text-xs text-[#526058]">{payment.payment_id}</span>
                <span className="font-semibold text-[#131B17]">
                  {payment.currency} {payment.net_payout_amount}
                </span>
                <span className="pill-badge pill-badge-sage">{payment.status}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#526058]">No payout records yet.</p>
        )}
      </DataState>
    </section>
  );
}
