import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';

const LANGUAGES = [
  ['en', 'English'],
  ['hi', 'Hindi (हिन्दी)'],
  ['ta', 'Tamil (தமிழ்)'],
  ['te', 'Telugu (తెలుగు)'],
  ['mr', 'Marathi (मराठी)'],
  ['bn', 'Bengali (বাংলা)'],
  ['kn', 'Kannada (ಕನ್ನಡ)'],
];

export default function LanguageSettings() {
  const state = useApiData('/account/preferences');
  const [selected, setSelected] = useState('en');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (state.data?.language) setSelected(state.data.language);
  }, [state.data]);

  const save = async (code) => {
    if (saving) return;
    setSelected(code);
    setSaving(true);
    try {
      await axiosInstance.patch('/account/preferences', { language: code });
      toast.success('Preferred language saved.');
    } catch (err) {
      toast.error(err.userMessage || 'Could not save language preference.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-2xl space-y-6 pb-8">
      <PageHeading title="Language preference">
        Choose your preferred language for future localized content and communications. English is
        currently used for interface labels.
      </PageHeading>
      <DataState {...state}>
        <div className="bg-white border border-[#DCE2DA] rounded-2xl divide-y divide-[#E9EDE7] shadow-subtle">
          {LANGUAGES.map(([code, name]) => {
            const active = selected === code;
            return (
              <button
                key={code}
                type="button"
                disabled={saving}
                onClick={() => save(code)}
                className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#F4F6F3] transition-colors"
              >
                <span className="text-sm font-medium text-[#131B17]">{name}</span>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    active ? 'bg-[#153227] text-white' : 'text-[#526058]'
                  }`}
                >
                  {active ? 'Selected' : 'Select'}
                </span>
              </button>
            );
          })}
        </div>
      </DataState>
    </section>
  );
}
