import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PageHeading } from '../../components/common/DataState';
import axiosInstance from '../../utils/axiosInstance';

const STEPS = [
  {
    title: 'The situation',
    prompt: 'What happened? Describe the moment you would like to reflect on.',
    placeholder: 'A moment from your day…',
  },
  {
    title: 'The thought',
    prompt: 'What went through your mind at the time?',
    placeholder: 'I found myself thinking…',
  },
  {
    title: 'The feeling',
    prompt: 'What feelings did you notice? Use your own words.',
    placeholder: 'In that moment I felt…',
  },
  {
    title: 'Another perspective',
    prompt: 'Is there another way you might look at this situation?',
    placeholder: 'Another possibility might be…',
  },
];

export default function ThoughtReflection() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(['', '', '', '']);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    if (saving || !values.some((v) => v.trim())) return;
    setSaving(true);
    setError('');
    try {
      await axiosInstance.post('/user/tracking/journal', {
        text: STEPS.map(
          (item, index) => `${item.title}:\n${values[index].trim() || 'Not added'}`,
        ).join('\n\n'),
      });
      toast.success('Thought reflection saved to your journal.');
      setSaved(true);
    } catch (err) {
      setError(err.userMessage || 'Could not save your reflection. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (saved) {
    return (
      <section className="max-w-2xl mx-auto space-y-6 pb-10">
        <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-8 sm:p-10 shadow-subtle space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E4EFE9] text-[#1A4232] border border-[#C6DBD0] flex items-center justify-center">
            <span className="material-symbols-rounded text-[24px]" aria-hidden="true">
              check_circle
            </span>
          </div>
          <h1 className="text-2xl font-semibold text-[#131B17]">Your reflection is saved</h1>
          <p className="text-sm text-[#526058]">
            You can revisit this thought reflection anytime inside your journal.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/journal" className="btn-forest">
              Open journal
            </Link>
            <Link to="/exercises" className="btn-secondary">
              Back to exercises
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const current = STEPS[step];

  return (
    <section className="max-w-2xl mx-auto space-y-6 pb-10">
      <Link
        to="/exercises"
        className="inline-flex items-center gap-1 text-xs font-medium text-[#526058] hover:text-[#153227]"
      >
        <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
          arrow_back
        </span>
        Back to exercise library
      </Link>

      <PageHeading title="A thought, reconsidered">
        Four gentle steps. Take the time you need.
      </PageHeading>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-[#265341] tabular-nums">
          <span>
            Step {step + 1} of {STEPS.length}
          </span>
          <span>{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
        </div>
        <div className="h-2 rounded-full bg-[#E4E9E1] overflow-hidden">
          <div
            className="h-full bg-[#153227] transition-all duration-300"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-6 sm:p-8 shadow-subtle space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-[#131B17]">{current.title}</h2>
          <p className="text-sm text-[#526058]">{current.prompt}</p>
        </div>

        <label htmlFor="reflection-step" className="sr-only">
          {current.title}
        </label>
        <textarea
          id="reflection-step"
          rows={6}
          maxLength={4000}
          className="input-field resize-y"
          placeholder={current.placeholder}
          value={values[step]}
          onChange={(e) =>
            setValues((prev) => prev.map((v, idx) => (idx === step ? e.target.value : v)))
          }
        />

        {error && (
          <p role="alert" className="text-xs text-[#8A2424]">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            disabled={step === 0 || saving}
            onClick={() => setStep((s) => s - 1)}
            className="btn-secondary"
          >
            Previous step
          </button>

          {step === STEPS.length - 1 ? (
            <button
              type="button"
              disabled={saving || !values.some((v) => v.trim())}
              onClick={save}
              className="btn-forest"
            >
              {saving ? 'Saving…' : 'Save reflection to journal'}
            </button>
          ) : (
            <button type="button" onClick={() => setStep((s) => s + 1)} className="btn-forest">
              Continue
            </button>
          )}
        </div>
      </div>

      <p className="text-xs text-[#526058]">
        This exercise supports reflection and does not replace professional care.
      </p>
    </section>
  );
}
