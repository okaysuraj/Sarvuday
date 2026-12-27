import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';

export default function ResearchParticipation() {
  const state = useApiData('/account/preferences');
  const [optIn, setOptIn] = useState(false);
  const [consentedAt, setConsentedAt] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (state.data) {
      setOptIn(!!state.data.research_opt_in);
      setConsentedAt(state.data.research_consented_at || null);
    }
  }, [state.data]);

  const toggle = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await axiosInstance.patch('/account/preferences', {
        research_opt_in: !optIn,
      });
      setOptIn(!!res.data.research_opt_in);
      setConsentedAt(res.data.research_consented_at || null);
      toast.success(
        res.data.research_opt_in
          ? 'You opted in to anonymized research invitations.'
          : 'You opted out of research participation.',
      );
    } catch (err) {
      toast.error(err.userMessage || 'Could not update preference.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-2xl space-y-6 pb-8">
      <PageHeading title="Research participation">
        Optional consent to be invited to anonymized mental wellbeing research studies. You can
        withdraw anytime.
      </PageHeading>
      <DataState {...state}>
        <div className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#131B17]">
                {optIn ? 'Opted in' : 'Not participating'}
              </p>
              {consentedAt && (
                <p className="text-xs text-[#526058] mt-1 tabular-nums">
                  Recorded on {new Date(consentedAt).toLocaleString()}
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={toggle}
              className={optIn ? 'btn-secondary' : 'btn-forest'}
            >
              {saving ? 'Updating…' : optIn ? 'Opt out' : 'Opt in'}
            </button>
          </div>
          <p className="text-xs text-[#526058] leading-relaxed">
            No personal journal entries, messages, or identifying details are shared automatically.
            This setting records your preference for future invitations only.
          </p>
        </div>
      </DataState>
    </section>
  );
}
