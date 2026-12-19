import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';

export default function CrisisEventLog() {
  const state = useApiData('/admin/moderation/crisis-logs');
  const logs = Array.isArray(state.data) ? state.data : [];

  return (
    <section className="space-y-6">
      <PageHeading title="Support request logs">
        Saved requests do not confirm emergency dispatch.
      </PageHeading>
      <DataState {...state}>
        {logs.length ? (
          <ul className="space-y-3">
            {logs.map((record) => (
              <li
                key={record.id}
                className="bg-white border border-stone-200 rounded-xl p-6 space-y-1"
              >
                <h2 className="font-semibold">{record.user_id}</h2>
                <p className="text-sm text-on-surface-variant">
                  Reported classification: {record.risk_level}
                </p>
                <p className="text-sm text-on-surface-variant">
                  {record.is_resolved ? 'Resolved' : 'Open'} ·{' '}
                  {new Date(record.created_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p>No support requests have been saved.</p>
        )}
      </DataState>
    </section>
  );
}
