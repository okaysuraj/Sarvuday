import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';
import { useSession } from '../../utils/session';

const CATEGORIES = [
  ['mood', 'Mood check-in'],
  ['journal', 'Daily journal'],
  ['medication', 'Medication'],
  ['appointment', 'Appointment'],
  ['breathing', 'Breathing pause'],
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ReminderSettings() {
  const userType = useSession()?.userType || 'normal_user';
  const state = useApiData('/account/reminders');
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState(
    userType === 'normal_user' ? 'mood' : 'appointment',
  );
  const [timeOfDay, setTimeOfDay] = useState('09:00');
  const [selectedDays, setSelectedDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [saving, setSaving] = useState(false);

  const reminders = state.data?.reminders || [];

  const toggleDay = (day) =>
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );

  const addReminder = async (e) => {
    e.preventDefault();
    if (saving || !label.trim()) return;
    setSaving(true);
    try {
      await axiosInstance.post('/account/reminders', {
        category,
        label: label.trim(),
        time_of_day: timeOfDay,
        days_of_week: selectedDays,
        enabled: true,
      });
      setLabel('');
      toast.success('Reminder schedule saved.');
      state.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not save reminder.');
    } finally {
      setSaving(false);
    }
  };

  const toggleEnabled = async (item) => {
    try {
      await axiosInstance.patch(`/account/reminders/${encodeURIComponent(item.id)}`, {
        enabled: !item.enabled,
      });
      state.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not update reminder.');
    }
  };

  const remove = async (id) => {
    try {
      await axiosInstance.delete(`/account/reminders/${encodeURIComponent(id)}`);
      toast.success('Reminder removed.');
      state.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not delete reminder.');
    }
  };

  return (
    <section className="max-w-3xl space-y-6 pb-8">
      <PageHeading title="Reminders & schedules">
        Save your preferred check-in, medication, and appointment reminder times.
      </PageHeading>

      <form
        onSubmit={addReminder}
        className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-4"
      >
        <h2 className="text-base font-semibold text-[#131B17]">Add a reminder</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <label className="space-y-1 text-xs font-medium text-[#131B17] sm:col-span-2">
            Reminder label
            <input
              required
              maxLength={120}
              className="input-field h-10"
              placeholder="e.g. Evening mood check-in"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-[#131B17]">
            Time
            <input
              required
              type="time"
              className="input-field h-10"
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value)}
            />
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs font-medium text-[#131B17]">
            Category
            <select
              className="input-field h-10"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </label>
          <div className="space-y-1">
            <span className="text-xs font-medium text-[#131B17] block">Days</span>
            <div className="flex flex-wrap gap-1.5">
              {DAYS.map((day) => {
                const active = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#153227] text-white'
                        : 'bg-[#F4F6F3] text-[#526058] hover:bg-[#ECEFE9]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving || !label.trim()} className="btn-forest px-5 py-2">
          {saving ? 'Saving…' : 'Save reminder'}
        </button>
      </form>

      <DataState
        {...state}
        empty={!state.loading && !state.error && !reminders.length}
        emptyMessage="No reminder schedules saved yet."
      >
        <ul className="space-y-3">
          {reminders.map((item) => (
            <li
              key={item.id}
              className="bg-white border border-[#DCE2DA] rounded-2xl p-5 shadow-subtle flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#131B17]">{item.label}</p>
                <p className="text-xs text-[#526058] tabular-nums">
                  {item.time_of_day} · {item.category}
                  {item.days_of_week?.length ? ` · ${item.days_of_week.join(', ')}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleEnabled(item)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${
                    item.enabled
                      ? 'bg-[#E4EFE9] text-[#1A4232] border-[#C6DBD0]'
                      : 'bg-[#F4F6F3] text-[#526058] border-[#DCE2DA]'
                  }`}
                >
                  {item.enabled ? 'Active' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  className="text-xs font-medium text-[#8A2424] hover:underline"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </DataState>

      <div className="flex flex-wrap gap-5 text-sm">
        {userType === 'normal_user' && (
          <Link to="/appointments" className="text-[#153227] underline">
            Appointments
          </Link>
        )}
        {userType === 'counsellor' && (
          <Link to="/schedule" className="text-[#153227] underline">
            Manage schedule
          </Link>
        )}
        <Link to="/notifications" className="text-[#153227] underline">
          Notifications
        </Link>
      </div>
    </section>
  );
}
