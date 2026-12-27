import { useState } from 'react';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';

export default function SupportRequestsAdmin() {
  const [filter, setFilter] = useState('all');
  const state = useApiData(
    filter === 'all' ? '/admin/requests' : `/admin/requests?status=${encodeURIComponent(filter)}`,
  );
  const [notes, setNotes] = useState({});
  const [busyId, setBusyId] = useState(null);

  const requests = state.data?.requests || [];

  const decide = async (id, status) => {
    if (busyId) return;
    setBusyId(id);
    try {
      await axiosInstance.patch(`/admin/requests/${encodeURIComponent(id)}`, {
        status,
        admin_note: (notes[id] || '').trim(),
      });
      toast.success(`Request marked ${status}.`);
      state.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not update request.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-6 pb-10">
      <PageHeading title="Support & deletion requests">
        Review user refund and account deletion requests stored in the database.
      </PageHeading>

      <div className="flex flex-wrap gap-2">
        {['all', 'open', 'approved', 'rejected', 'resolved'].map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize ${
              filter === key
                ? 'bg-[#153227] text-white'
                : 'bg-white border border-[#DCE2DA] text-[#526058]'
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      <DataState
        {...state}
        empty={!state.loading && !state.error && !requests.length}
        emptyMessage="No matching support requests."
      >
        <ul className="space-y-4">
          {requests.map((item) => (
            <li
              key={item.id}
              className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-sm font-semibold text-[#131B17] capitalize">
                    {item.request_type.replace('_', ' ')}
                  </span>
                  <span className="text-xs text-[#526058] font-mono ml-2">{item.user_id}</span>
                  {item.reference_id && (
                    <span className="text-xs text-[#526058] ml-2">Ref: {item.reference_id}</span>
                  )}
                </div>
                <span className="pill-badge pill-badge-sage capitalize">{item.status}</span>
              </div>

              <p className="text-sm text-[#131B17]">{item.reason}</p>
              {item.created_at && (
                <p className="text-xs text-[#526058] tabular-nums">
                  Submitted {new Date(item.created_at).toLocaleString()}
                </p>
              )}

              <input
                type="text"
                className="input-field h-10 text-xs"
                placeholder="Optional admin note…"
                value={notes[item.id] ?? item.admin_note ?? ''}
                onChange={(e) => setNotes({ ...notes, [item.id]: e.target.value })}
              />

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => decide(item.id, 'approved')}
                  className="btn-forest text-xs px-4 py-1.5"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => decide(item.id, 'resolved')}
                  className="btn-secondary text-xs px-4 py-1.5"
                >
                  Resolve
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => decide(item.id, 'rejected')}
                  className="px-4 py-1.5 rounded-full border border-[#EFCFD1] text-[#8A2424] text-xs font-medium hover:bg-[#FBEBEC]"
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      </DataState>
    </section>
  );
}
