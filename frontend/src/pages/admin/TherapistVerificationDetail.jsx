import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';

export default function TherapistVerificationDetail() {
  const { id } = useParams();
  const state = useApiData('/admin/counsellors?limit=100');
  const [saving, setSaving] = useState(false);
  const record = state.data?.counsellors?.find((c) => c.user_id === id);

  const updateApproval = async (action) => {
    if (saving || !id) return;
    setSaving(true);
    try {
      await axiosInstance.post(`/admin/counsellors/${action}/${encodeURIComponent(id)}`);
      toast.success(action === 'approve' ? 'Counsellor approved.' : 'Counsellor disapproved.');
      state.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not update approval status.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-2xl space-y-6 pb-10">
      <Link
        to="/admin/therapist-verification"
        className="inline-flex items-center gap-1 text-xs font-medium text-[#526058] hover:text-[#153227]"
      >
        <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
          arrow_back
        </span>
        Back to verification list
      </Link>

      <DataState
        {...state}
        empty={!state.loading && !state.error && !record}
        emptyMessage="No matching counsellor record was found."
      >
        {record && (
          <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-7 sm:p-8 shadow-subtle space-y-5">
            <PageHeading title={record.name}>
              {record.is_approved ? 'Approved counsellor' : 'Awaiting admin approval'}
            </PageHeading>

            <dl className="grid sm:grid-cols-2 gap-4 text-sm border-t border-[#E9EDE7] pt-4">
              <div>
                <dt className="text-xs text-[#526058]">Counsellor ID</dt>
                <dd className="font-mono text-xs text-[#131B17] mt-1">{record.user_id}</dd>
              </div>
              {record.email && (
                <div>
                  <dt className="text-xs text-[#526058]">Email</dt>
                  <dd className="text-[#131B17] mt-1">{record.email}</dd>
                </div>
              )}
              {Array.isArray(record.specializations) && record.specializations.length > 0 && (
                <div>
                  <dt className="text-xs text-[#526058]">Specializations</dt>
                  <dd className="text-[#131B17] mt-1">{record.specializations.join(', ')}</dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-[#526058]">License number</dt>
                <dd className="text-[#131B17] mt-1">{record.license_number || 'Not recorded'}</dd>
              </div>
              {record.license_issuing_authority && (
                <div>
                  <dt className="text-xs text-[#526058]">Issuing authority</dt>
                  <dd className="text-[#131B17] mt-1">{record.license_issuing_authority}</dd>
                </div>
              )}
              {record.license_expiry_date && (
                <div>
                  <dt className="text-xs text-[#526058]">License expiry</dt>
                  <dd className="text-[#131B17] mt-1 tabular-nums">
                    {new Date(record.license_expiry_date).toLocaleDateString()}
                  </dd>
                </div>
              )}
            </dl>

            <div className="flex flex-wrap gap-3 pt-4 border-t border-[#E9EDE7]">
              <button
                type="button"
                disabled={saving || record.is_approved}
                onClick={() => updateApproval('approve')}
                className="btn-forest"
              >
                Approve
              </button>
              <button
                type="button"
                disabled={saving || !record.is_approved}
                onClick={() => updateApproval('disapprove')}
                className="btn-secondary"
              >
                Remove approval
              </button>
            </div>
          </div>
        )}
      </DataState>
    </section>
  );
}
