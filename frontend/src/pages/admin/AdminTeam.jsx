import { useState } from 'react';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';

export default function AdminTeam() {
  const state = useApiData('/admin/management?limit=100');
  const [busyId, setBusyId] = useState(null);
  const admins = state.data?.admins || [];

  const remove = async (adminId, name) => {
    if (busyId || !window.confirm(`Remove administrator access for ${name}?`)) return;
    setBusyId(adminId);
    try {
      await axiosInstance.delete(`/admin/management/${encodeURIComponent(adminId)}`);
      toast.success('Admin removed.');
      state.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not remove admin.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-6 pb-10">
      <PageHeading title="Admin team">
        Current administrator accounts. New super admins must be linked to a verified Firebase
        account using the backend setup CLI.
      </PageHeading>
      <DataState
        {...state}
        empty={!state.loading && !state.error && !admins.length}
        emptyMessage="No admin accounts returned."
      >
        <ul className="grid sm:grid-cols-2 gap-4">
          {admins.map((admin) => (
            <li
              key={admin.user_id}
              className="bg-white border border-[#DCE2DA] rounded-2xl p-5 shadow-subtle space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#131B17]">{admin.name}</h2>
                <span className="pill-badge pill-badge-sage capitalize">
                  {String(admin.role || 'admin').replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-[#526058]">{admin.email}</p>
              <p className="text-xs font-mono text-[#526058]">{admin.user_id}</p>
              {admin.role !== 'super_admin' && (
                <button
                  type="button"
                  disabled={busyId === admin.user_id}
                  onClick={() => remove(admin.user_id, admin.name)}
                  className="text-xs font-medium text-[#8A2424] hover:underline pt-1"
                >
                  Remove admin
                </button>
              )}
            </li>
          ))}
        </ul>
      </DataState>
    </section>
  );
}
