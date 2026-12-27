import { useState } from 'react';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';

export default function AccountData() {
  const requests = useApiData('/account/requests?request_type=account_deletion');
  const [saving, setSaving] = useState(false);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const exportFullArchive = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await axiosInstance.get('/account/export');
      const blob = new Blob([JSON.stringify(res.data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'sarvuday-account-export.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success('Account export downloaded.');
    } catch {
      setError('Your export could not be downloaded. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const requestDeletion = async (e) => {
    e.preventDefault();
    if (submitting || reason.trim().length < 5) return;
    setSubmitting(true);
    try {
      await axiosInstance.post('/account/requests', {
        request_type: 'account_deletion',
        reason: reason.trim(),
      });
      setReason('');
      toast.success('Account deletion request submitted for review.');
      requests.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  const items = requests.data?.requests || [];

  return (
    <section className="max-w-2xl space-y-6 pb-8">
      <PageHeading title="Account & data">
        Export your saved SarvUday records or submit an account deletion request.
      </PageHeading>

      <div className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-4">
        <h2 className="text-lg font-semibold text-[#131B17]">Download full account archive</h2>
        <p className="text-sm text-[#526058]">
          Downloads a JSON file containing your profile, preferences, reminders, support requests,
          and role-specific records (mood, sleep, journal, goals, medications, appointments,
          prescriptions, or shared notes).
        </p>
        {error && (
          <p role="alert" className="text-sm text-[#8A2424]">
            {error}
          </p>
        )}
        <button
          type="button"
          className="btn-forest px-5 py-2.5"
          onClick={exportFullArchive}
          disabled={saving}
        >
          {saving ? 'Preparing download…' : 'Download account export (JSON)'}
        </button>
      </div>

      <form
        onSubmit={requestDeletion}
        className="bg-white border border-[#EFCFD1] rounded-2xl p-6 shadow-subtle space-y-4"
      >
        <h2 className="text-lg font-semibold text-[#131B17]">Request account deletion</h2>
        <p className="text-sm text-[#526058]">
          Requests are logged for administrator review before any records are permanently erased.
        </p>
        <textarea
          required
          minLength={5}
          rows={3}
          className="input-field resize-none"
          placeholder="Tell us why you want your account removed…"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <button
          type="submit"
          disabled={submitting || reason.trim().length < 5}
          className="px-5 py-2 rounded-full bg-[#8A2424] text-white text-sm font-medium hover:bg-[#741D1D] disabled:opacity-50"
        >
          {submitting ? 'Submitting…' : 'Submit deletion request'}
        </button>
      </form>

      <DataState {...requests}>
        {items.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#131B17]">Your deletion requests</h3>
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#DCE2DA] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="text-[#131B17]">{item.reason}</p>
                  {item.admin_note && (
                    <p className="text-xs text-[#526058] mt-1">Admin note: {item.admin_note}</p>
                  )}
                </div>
                <span className="pill-badge pill-badge-sage capitalize">{item.status}</span>
              </div>
            ))}
          </div>
        )}
      </DataState>
    </section>
  );
}
