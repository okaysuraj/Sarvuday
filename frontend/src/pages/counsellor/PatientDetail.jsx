import { Link, useParams } from 'react-router-dom';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';

export default function PatientDetail() {
  const { id } = useParams();
  const state = useApiData('/counsellor/appointments?upcoming=false&limit=100');
  const records = (state.data?.appointments || []).filter(
    (appointment) => appointment.user?.user_id === id,
  );
  const patientName = records[0]?.user?.name || 'Patient record';

  return (
    <section className="space-y-6 pb-10">
      <Link
        to="/counsellor-dashboard/patients"
        className="inline-flex items-center gap-1 text-xs font-medium text-[#526058] hover:text-[#153227]"
      >
        <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
          arrow_back
        </span>
        Back to patients
      </Link>

      <PageHeading title={patientName}>
        Returned appointment history for this patient.
      </PageHeading>

      <DataState
        {...state}
        empty={!state.loading && !state.error && !records.length}
        emptyMessage="This person was not found in the returned appointments."
      >
        <div className="space-y-3">
          {records.map((record) => (
            <article
              key={record.appointment_id}
              className="bg-white border border-[#DCE2DA] rounded-2xl p-5 shadow-subtle flex flex-wrap justify-between items-center gap-4"
            >
              <div>
                <p className="text-sm font-semibold text-[#131B17]">
                  Appointment: {record.appointment_id}
                </p>
                {record.session?.session_scheduled_at && (
                  <p className="text-xs text-[#526058] mt-1 tabular-nums">
                    {new Date(record.session.session_scheduled_at).toLocaleString()}
                  </p>
                )}
              </div>
              <span className="pill-badge pill-badge-sage capitalize">{record.status}</span>
            </article>
          ))}
        </div>
      </DataState>
    </section>
  );
}
