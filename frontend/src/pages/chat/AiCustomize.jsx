import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';

const TONES = [
  ['warm', 'Warm & supportive', 'Gentle empathy and grounding prompts.'],
  ['practical', 'Practical', 'Clear, actionable steps you can try today.'],
  ['reflective', 'Reflective', 'Thoughtful questions that help you explore feelings.'],
  ['brief', 'Brief & calm', 'Short, uncluttered responses.'],
];

const LENGTHS = [
  ['concise', 'Concise'],
  ['balanced', 'Balanced'],
  ['detailed', 'Detailed'],
];

export default function AiCustomize() {
  const state = useApiData('/account/preferences');
  const [tone, setTone] = useState('warm');
  const [length, setLength] = useState('balanced');
  const [focus, setFocus] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (state.data) {
      setTone(state.data.ai_tone || 'warm');
      setLength(state.data.ai_response_length || 'balanced');
      setFocus(state.data.ai_focus_area || '');
    }
  }, [state.data]);

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await axiosInstance.patch('/account/preferences', {
        ai_tone: tone,
        ai_response_length: length,
        ai_focus_area: focus.trim(),
      });
      toast.success('AI companion preferences saved.');
    } catch (err) {
      toast.error(err.userMessage || 'Could not save preferences.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-2xl space-y-6 pb-8">
      <PageHeading title="AI companion preferences">
        Customize how the AI companion responds during your check-ins.
      </PageHeading>

      <DataState {...state}>
        <form
          onSubmit={save}
          className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-6"
        >
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#526058] uppercase tracking-wider">
              Tone
            </span>
            <div className="grid sm:grid-cols-2 gap-3">
              {TONES.map(([value, title, desc]) => {
                const active = tone === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTone(value)}
                    className={`p-4 rounded-xl border text-left transition-colors ${
                      active
                        ? 'bg-[#E4EFE9] border-[#153227]'
                        : 'bg-[#F9FAF8] border-[#DCE2DA] hover:bg-[#ECEFE9]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#131B17]">{title}</p>
                    <p className="text-xs text-[#526058] mt-1">{desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#526058] uppercase tracking-wider block">
              Response length
            </span>
            <div className="flex flex-wrap gap-2">
              {LENGTHS.map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setLength(value)}
                  className={`px-4 py-2 rounded-full text-xs font-medium ${
                    length === value
                      ? 'bg-[#153227] text-white'
                      : 'bg-[#F4F6F3] text-[#526058] hover:bg-[#ECEFE9]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5 text-xs font-medium text-[#131B17]">
            Optional focus area
            <input
              maxLength={80}
              className="input-field h-10"
              placeholder="e.g. work stress, sleep habits, boundary setting"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
            />
          </label>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-forest px-6 py-2.5">
              {saving ? 'Saving…' : 'Save preferences'}
            </button>
            <Link to="/ai-chat" className="btn-secondary px-5 py-2.5">
              Open AI companion
            </Link>
          </div>
        </form>
      </DataState>
    </section>
  );
}
