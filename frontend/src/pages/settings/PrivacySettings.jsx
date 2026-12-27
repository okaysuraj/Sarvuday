import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';
import { useSession } from '../../utils/session';

const PATIENT_TOGGLES = [
  {
    key: 'share_journal_with_counsellor',
    title: 'Allow counsellors to view shared journal reflections',
    desc: 'Only applies to entries you explicitly mark for sharing.',
  },
  {
    key: 'show_in_community',
    title: 'Appear in community discussions',
    desc: 'Show your display profile when participating in support spaces.',
  },
  {
    key: 'anonymous_posting',
    title: 'Default to anonymous community posting',
    desc: 'Pre-select anonymity when creating new peer-support posts.',
  },
  {
    key: 'ai_history_enabled',
    title: 'Save AI companion conversation history',
    desc: 'Store chats in your account so you can revisit them later.',
  },
];

export default function PrivacySettings() {
  const isPatient = (useSession()?.userType || 'normal_user') === 'normal_user';
  const state = useApiData('/account/preferences');
  const [prefs, setPrefs] = useState(null);
  const [savingKey, setSavingKey] = useState(null);

  useEffect(() => {
    if (state.data) setPrefs(state.data);
  }, [state.data]);

  const toggle = async (key) => {
    if (!prefs || savingKey) return;
    const nextValue = !prefs[key];
    setSavingKey(key);
    setPrefs({ ...prefs, [key]: nextValue });
    try {
      const res = await axiosInstance.patch('/account/preferences', { [key]: nextValue });
      setPrefs(res.data);
      toast.success('Privacy preference saved.');
    } catch (err) {
      setPrefs({ ...prefs, [key]: !nextValue });
      toast.error(err.userMessage || 'Could not update preference.');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <section className="max-w-2xl space-y-6 pb-8">
      <PageHeading title="Privacy & consent">
        Control how your personal details, journal reflections, and AI history are handled.
      </PageHeading>

      <div className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-3">
        <p className="text-sm text-[#526058]">
          Manage the personal details saved on your account.
        </p>
        <div className="flex flex-wrap gap-4 text-sm">
          <Link to="/profile/edit" className="font-medium text-[#153227] underline">
            {isPatient ? 'Edit your profile & emergency contact' : 'Edit your profile'}
          </Link>
          <Link to="/settings/data" className="font-medium text-[#153227] underline">
            Account data & export
          </Link>
        </div>
      </div>

      {isPatient && (
        <DataState {...state}>
          {prefs && (
            <div className="bg-white border border-[#DCE2DA] rounded-2xl divide-y divide-[#E9EDE7] shadow-subtle">
              {PATIENT_TOGGLES.map((item) => {
                const enabled = !!prefs[item.key];
                return (
                  <div
                    key={item.key}
                    className="p-5 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-[#131B17]">{item.title}</p>
                      <p className="text-xs text-[#526058]">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      disabled={savingKey === item.key}
                      onClick={() => toggle(item.key)}
                      className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                        enabled ? 'bg-[#153227]' : 'bg-[#D5DCD3]'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                          enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </DataState>
      )}
    </section>
  );
}
