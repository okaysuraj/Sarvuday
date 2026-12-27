import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';

export default function RescheduleAppointment() {
  const appointmentsState = useApiData('/user/appointments?upcoming=true&limit=50');
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [saving, setSaving] = useState(false);

  const slotsState = useApiData(
    selectedAppt?.counsellor?.user_id
      ? `/user/appointments/slots?counsellor_id=${encodeURIComponent(selectedAppt.counsellor.user_id)}`
      : null,
  );

  const appointments = (appointmentsState.data?.appointments || []).filter((a) =>
    ['pending', 'confirmed'].includes(String(a.status || '').toLowerCase()),
  );
  const slots = (slotsState.data?.slots || []).filter(
    (s) => s.availability_slot_id !== selectedAppt?.availability_slot_id,
  );

  const reschedule = async () => {
    if (!selectedAppt || !selectedSlotId || saving) return;
    setSaving(true);
    try {
      await axiosInstance.patch(
        `/user/appointments/reschedule/${encodeURIComponent(selectedAppt.appointment_id)}`,
        { new_slot_id: selectedSlotId },
      );
      toast.success('Appointment rescheduled.');
      setSelectedAppt(null);
      setSelectedSlotId('');
      appointmentsState.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not reschedule appointment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-3xl space-y-6 pb-8">
      <PageHeading title="Reschedule appointment">
        Move an upcoming session to another available slot with the same counsellor.
      </PageHeading>

      <DataState
        {...appointmentsState}
        empty={!appointmentsState.loading && !appointmentsState.error && !appointments.length}
        emptyMessage="No upcoming appointments available to reschedule."
      >
        <div className="space-y-3">
          {appointments.map((appt) => {
            const active = selectedAppt?.appointment_id === appt.appointment_id;
            return (
              <button
                key={appt.appointment_id}
                type="button"
                onClick={() => {
                  setSelectedAppt(appt);
                  setSelectedSlotId('');
                }}
                className={`w-full text-left p-5 rounded-2xl border transition-colors ${
                  active
                    ? 'bg-[#E4EFE9] border-[#153227]'
                    : 'bg-white border-[#DCE2DA] hover:bg-[#F9FAF8]'
                }`}
              >
                <p className="text-sm font-semibold text-[#131B17]">
                  {appt.counsellor?.name || 'Counsellor'}
                </p>
                <p className="text-xs text-[#526058] mt-1 tabular-nums">
                  {appt.session?.session_scheduled_at
                    ? new Date(appt.session.session_scheduled_at).toLocaleString()
                    : 'Scheduled'}
                </p>
              </button>
            );
          })}
        </div>
      </DataState>

      {selectedAppt && (
        <div className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-4">
          <h2 className="text-base font-semibold text-[#131B17]">
            Choose a new time with {selectedAppt.counsellor?.name || 'your counsellor'}
          </h2>
          <DataState
            {...slotsState}
            empty={!slotsState.loading && !slotsState.error && !slots.length}
            emptyMessage="No other open slots are currently available for this counsellor."
          >
            <div className="grid sm:grid-cols-2 gap-2.5">
              {slots.map((slot) => {
                const active = selectedSlotId === slot.availability_slot_id;
                return (
                  <button
                    key={slot.availability_slot_id}
                    type="button"
                    onClick={() => setSelectedSlotId(slot.availability_slot_id)}
                    className={`p-3 rounded-xl border text-left text-xs tabular-nums ${
                      active
                        ? 'bg-[#153227] text-white border-[#153227]'
                        : 'bg-[#F4F6F3] text-[#131B17] border-[#DCE2DA]'
                    }`}
                  >
                    {new Date(slot.start_time).toLocaleString()}
                  </button>
                );
              })}
            </div>
          </DataState>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              disabled={!selectedSlotId || saving}
              onClick={reschedule}
              className="btn-forest px-5 py-2.5"
            >
              {saving ? 'Rescheduling…' : 'Confirm new time'}
            </button>
            <Link to="/appointments" className="btn-secondary px-5 py-2.5">
              Back to appointments
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
