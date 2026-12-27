import { useState } from 'react';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';
import { useSession } from '../../utils/session';

function PatientPrescriptions() {
  const state = useApiData('/user/prescriptions');
  const prescriptions = state.data?.prescriptions || [];

  return (
    <section className="space-y-6 pb-10">
      <PageHeading title="Prescriptions">
        Prescriptions issued to your account by your licensed counsellor.
      </PageHeading>
      <DataState
        {...state}
        empty={!state.loading && !state.error && !prescriptions.length}
        emptyMessage="No prescriptions have been issued yet."
      >
        <div className="space-y-4">
          {prescriptions.map((item) => (
            <article
              key={item.prescription_id}
              className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E9EDE7]">
                <h2 className="text-base font-semibold text-[#131B17]">
                  {item.diagnosis || 'Prescription record'}
                </h2>
                <time className="text-xs text-[#526058] tabular-nums" dateTime={item.created_at}>
                  {new Date(item.created_at).toLocaleDateString()}
                </time>
              </div>

              {Array.isArray(item.medications) && item.medications.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#526058]">Medications</h3>
                  <ul className="space-y-1.5 text-sm text-[#131B17]">
                    {item.medications.map((med, i) => (
                      <li
                        key={i}
                        className="rounded-xl bg-[#F4F6F3] border border-[#E9EDE7] px-3.5 py-2"
                      >
                        <span className="font-medium">{med.name}</span>
                        {med.dosage ? ` — ${med.dosage}` : ''}
                        {med.frequency ? ` (${med.frequency})` : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {Array.isArray(item.recommendations) && item.recommendations.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-[#526058]">Recommendations</h3>
                  <ul className="list-disc pl-5 text-sm text-[#526058] space-y-1">
                    {item.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ))}
        </div>
      </DataState>
    </section>
  );
}

function CounsellorPrescriptions() {
  const [form, setForm] = useState({
    session_id: '',
    user_id: '',
    diagnosis: '',
    medName: '',
    dosage: '',
    frequency: '',
    recommendation: '',
  });
  const [lookupId, setLookupId] = useState('');
  const [saving, setSaving] = useState(false);
  const state = useApiData(
    lookupId.trim() ? `/counsellor/prescriptions/${encodeURIComponent(lookupId.trim())}` : null,
  );
  const prescriptions = state.data?.prescriptions || [];

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await axiosInstance.post('/counsellor/prescriptions', {
        session_id: form.session_id.trim(),
        user_id: form.user_id.trim(),
        diagnosis: form.diagnosis.trim(),
        medications: form.medName.trim()
          ? [
              {
                name: form.medName.trim(),
                dosage: form.dosage.trim(),
                frequency: form.frequency.trim(),
              },
            ]
          : [],
        recommendations: form.recommendation.trim() ? [form.recommendation.trim()] : [],
      });
      toast.success('Prescription created.');
      setLookupId(form.user_id.trim());
      setForm({
        session_id: '',
        user_id: form.user_id,
        diagnosis: '',
        medName: '',
        dosage: '',
        frequency: '',
        recommendation: '',
      });
      if (lookupId.trim() === form.user_id.trim()) state.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not issue prescription.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-8 pb-10">
      <PageHeading title="Prescriptions">
        Issue a prescription linked to a session or look up a patient&apos;s issued records.
      </PageHeading>

      <form
        onSubmit={submit}
        className="bg-white border border-[#DCE2DA] rounded-[24px] p-6 sm:p-8 shadow-subtle space-y-4"
      >
        <h2 className="text-lg font-semibold text-[#131B17]">Issue prescription</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 text-xs font-medium text-[#131B17]">
            Session ID
            <input
              required
              className="input-field h-11"
              value={form.session_id}
              onChange={(e) => setForm({ ...form, session_id: e.target.value })}
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-[#131B17]">
            Patient User ID
            <input
              required
              className="input-field h-11"
              value={form.user_id}
              onChange={(e) => setForm({ ...form, user_id: e.target.value })}
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-medium text-[#131B17]">
          Diagnosis / Clinical note
          <textarea
            required
            rows={3}
            className="input-field resize-none"
            value={form.diagnosis}
            onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
          />
        </label>

        <div className="grid sm:grid-cols-3 gap-4">
          <label className="space-y-1.5 text-xs font-medium text-[#131B17]">
            Medication
            <input
              className="input-field h-11"
              placeholder="Optional…"
              value={form.medName}
              onChange={(e) => setForm({ ...form, medName: e.target.value })}
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-[#131B17]">
            Dosage
            <input
              className="input-field h-11"
              placeholder="e.g. 10mg…"
              value={form.dosage}
              onChange={(e) => setForm({ ...form, dosage: e.target.value })}
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-[#131B17]">
            Frequency
            <input
              className="input-field h-11"
              placeholder="e.g. daily…"
              value={form.frequency}
              onChange={(e) => setForm({ ...form, frequency: e.target.value })}
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-medium text-[#131B17]">
          Recommendation
          <input
            className="input-field h-11"
            placeholder="e.g. Follow up in 2 weeks…"
            value={form.recommendation}
            onChange={(e) => setForm({ ...form, recommendation: e.target.value })}
          />
        </label>

        <button type="submit" disabled={saving} className="btn-forest px-6 py-2.5">
          {saving ? 'Issuing…' : 'Issue prescription'}
        </button>
      </form>

      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1.5 text-xs font-medium text-[#131B17]">
            Look up patient records by User ID
            <input
              className="input-field h-11 min-w-[240px]"
              placeholder="NUSER-…"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
            />
          </label>
        </div>

        {lookupId.trim() && (
          <DataState
            {...state}
            empty={!state.loading && !state.error && !prescriptions.length}
            emptyMessage="No prescriptions found for this patient."
          >
            <div className="space-y-3">
              {prescriptions.map((item) => (
                <article
                  key={item.prescription_id}
                  className="bg-white border border-[#DCE2DA] rounded-2xl p-5 shadow-subtle space-y-2"
                >
                  <p className="text-sm font-semibold text-[#131B17]">{item.diagnosis}</p>
                  <p className="text-xs text-[#526058] tabular-nums">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </article>
              ))}
            </div>
          </DataState>
        )}
      </div>
    </section>
  );
}

export default function Prescriptions() {
  const userType = useSession()?.userType;
  return userType === 'counsellor' ? <CounsellorPrescriptions /> : <PatientPrescriptions />;
}
