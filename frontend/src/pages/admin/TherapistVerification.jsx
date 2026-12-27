import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';

export default function TherapistVerification() {
  const state = useApiData('/admin/counsellors?limit=100');
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState('');
  const counsellors = state.data?.counsellors || [];

  const updateApproval = async (userId, action) => {
    setSavingId(userId);
    setError('');
    try {
      await axiosInstance.post(`/admin/counsellors/${action}/${encodeURIComponent(userId)}`, null, {
        silent: true,
      });
      state.retry();
    } catch (cause) {
      setError(cause.userMessage || 'Could not update counsellor approval.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section className="space-y-6">
      <PageHeading title="Counsellor records">
        Review licenses and manage counsellor approval status.
      </PageHeading>
      {error && (
        <p role="alert" className="text-red-700 text-sm">
          {error}
        </p>
      )}
      <DataState {...state}>
        {counsellors.length ? (
          <ul className="grid sm:grid-cols-2 gap-4">
            {counsellors.map((record) => (
              <li
                key={record.user_id}
                className="bg-white border border-stone-200 rounded-xl p-6 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">{record.name}</h2>
                    <p className="text-sm text-on-surface-variant">
                      {record.is_approved ? 'Approved' : 'Awaiting approval'}
                    </p>
                  </div>
                </div>
                <p className="text-sm">
                  License number: {record.license_number || 'Not recorded'}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={savingId === record.user_id || record.is_approved}
                    onClick={() => updateApproval(record.user_id, 'approve')}
                  >
                    Approve counsellor
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={savingId === record.user_id || !record.is_approved}
                    onClick={() => updateApproval(record.user_id, 'disapprove')}
                  >
                    Remove approval
                  </button>
                  <Link
                    to={`/admin/therapist-verification/${encodeURIComponent(record.user_id)}`}
                    className="btn-secondary"
                  >
                    View details
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>No counsellor records returned.</p>
        )}
      </DataState>
    </section>
  );
}
