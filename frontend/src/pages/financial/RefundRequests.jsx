import { useState } from 'react';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';

export default function RefundRequests() {
  const state = useApiData('/account/requests?request_type=refund');
  const [referenceId, setReferenceId] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const requests = state.data?.requests || [];

  const submit = async (e) => {
    e.preventDefault();
    if (saving || reason.trim().length < 5) return;
    setSaving(true);
    try {
      await axiosInstance.post('/account/requests', {
        request_type: 'refund',
        reference_id: referenceId.trim() || null,
        reason: reason.trim(),
      });
      setReferenceId('');
      setReason('');
      toast.success('Refund request submitted for review.');
      state.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not submit refund request.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-2xl space-y-6 pb-8">
      <PageHeading title="Refund & payment requests">
        Submit a refund review request linked to an appointment ID. Decisions are reviewed by an
        administrator before any external gateway refund.
      </PageHeading>

      <form
        onSubmit={submit}
        className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-4"
      >
        <label className="block space-y-1 text-xs font-medium text-[#131B17]">
          Appointment ID (optional)
          <input
            className="input-field h-10"
            placeholder="e.g. APPT-…"
            value={referenceId}
            onChange={(e) => setReferenceId(e.target.value)}
          />
        </label>
        <label className="block space-y-1 text-xs font-medium text-[#131B17]">
          Reason for request
          <textarea
            required
            minLength={5}
            rows={3}
            className="input-field resize-none"
            placeholder="Describe the billing or session issue…"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
        <button
          type="submit"
          disabled={saving || reason.trim().length < 5}
          className="btn-forest px-6 py-2.5"
        >
          {saving ? 'Submitting…' : 'Submit request'}
        </button>
      </form>

      <DataState
        {...state}
        empty={!state.loading && !state.error && !requests.length}
        emptyMessage="No refund requests submitted yet."
      >
        <ul className="space-y-3">
          {requests.map((item) => (
            <li
              key={item.id}
              className="bg-white border border-[#DCE2DA] rounded-2xl p-5 shadow-subtle space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#131B17]">
                  {item.reference_id || 'General payment request'}
                </span>
                <span className="pill-badge pill-badge-sage capitalize">{item.status}</span>
              </div>
              <p className="text-sm text-[#526058]">{item.reason}</p>
              {item.admin_note && (
                <p className="text-xs text-[#1A4232] bg-[#E4EFE9] rounded-xl p-2.5">
                  Admin note: {item.admin_note}
                </p>
              )}
            </li>
          ))}
        </ul>
      </DataState>
    </section>
  );
}
