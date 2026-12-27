import { DataState, Metric, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';

function CountGrid({ title, data }) {
  if (!data || typeof data !== 'object') return null;
  const entries = Object.entries(data).filter(([, v]) => typeof v !== 'object');
  if (!entries.length) return null;
  return (
    <div className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-4">
      <h2 className="text-base font-semibold text-[#131B17]">{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {entries.map(([key, value]) => (
          <Metric
            key={key}
            label={key.replace(/_/g, ' ')}
            value={value == null ? '—' : String(value)}
          />
        ))}
      </div>
    </div>
  );
}

export default function AdminAnalytics() {
  const platform = useApiData('/admin/analytics/platform');
  const users = useApiData('/admin/analytics/users');
  const counsellors = useApiData('/admin/analytics/counsellors');

  return (
    <section className="space-y-6 pb-10">
      <PageHeading title="Platform analytics">
        Live metrics across users, counsellors, sessions, and published content.
      </PageHeading>

      <DataState {...platform}>
        {platform.data && (
          <div className="space-y-4">
            <CountGrid title="Users" data={platform.data.normal_users} />
            <CountGrid title="Counsellors" data={platform.data.counsellors} />
            <CountGrid title="Content" data={platform.data.content_analytics} />
            <CountGrid title="Admins" data={platform.data.admin} />
          </div>
        )}
      </DataState>

      <DataState {...users}>
        {users.data && <CountGrid title="User engagement" data={users.data.behavior} />}
      </DataState>

      <DataState {...counsellors}>
        {counsellors.data && (
          <div className="space-y-4">
            <CountGrid
              title="Counsellor status & sessions"
              data={{
                ...counsellors.data.status,
                total_sessions: counsellors.data.sessions,
              }}
            />
            <CountGrid title="Specialties" data={counsellors.data.specialties} />
          </div>
        )}
      </DataState>
    </section>
  );
}
