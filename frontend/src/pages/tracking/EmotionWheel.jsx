import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PageHeading } from '../../components/common/DataState';
import axiosInstance from '../../utils/axiosInstance';

const MOOD_LEVELS = ['Low', 'Down', 'Neutral', 'Good', 'Great'];
const EMOTIONS = [
  'Joyful',
  'Content',
  'Proud',
  'Accepted',
  'Hopeful',
  'Peaceful',
  'Anxious',
  'Overwhelmed',
  'Scared',
  'Insecure',
  'Angry',
  'Frustrated',
  'Annoyed',
  'Restless',
  'Sad',
  'Lonely',
  'Guilty',
  'Disappointed',
  'Surprised',
  'Confused',
  'Grateful',
  'Excited',
];

export default function EmotionWheel() {
  const [params] = useSearchParams();
  const initialMood = Number(params.get('moodIndex'));
  const [moodIndex, setMoodIndex] = useState(
    Number.isInteger(initialMood) && initialMood >= 0 && initialMood <= 4 ? initialMood : 2,
  );
  const [emotions, setEmotions] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const toggle = (emotion) => {
    setEmotions((prev) => {
      if (prev.includes(emotion)) return prev.filter((item) => item !== emotion);
      if (prev.length >= 3) return prev;
      return [...prev, emotion];
    });
  };

  const save = async () => {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      await axiosInstance.post('/user/tracking/mood', {
        moodIndex,
        notes: emotions.length ? emotions.join(', ') : undefined,
        emotions: emotions.length ? emotions : undefined,
      });
      toast.success('Mood check-in saved.');
      setSaved(true);
    } catch (err) {
      setError(err.userMessage || 'Your check-in could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  if (saved) {
    return (
      <section className="max-w-2xl mx-auto space-y-6 pb-10">
        <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-8 shadow-subtle space-y-4">
          <h1 className="text-2xl font-semibold text-[#131B17]">Your mood is saved</h1>
          <p className="text-sm text-[#526058]">
            Every check-in helps you notice patterns in your emotional rhythm.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/mood-tracker" className="btn-forest">
              View mood tracker
            </Link>
            <Link to="/progress" className="btn-secondary">
              Review progress
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-3xl mx-auto space-y-6 pb-10">
      <PageHeading title="Name the feeling">
        Choose how you feel overall, then select up to three specific emotions.
      </PageHeading>

      <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-6 sm:p-8 shadow-subtle space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#526058]">Overall mood</p>
          <div className="flex flex-wrap gap-2">
            {MOOD_LEVELS.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setMoodIndex(idx)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                  moodIndex === idx
                    ? 'bg-[#153227] text-white border-[#153227]'
                    : 'bg-[#F4F6F3] text-[#131B17] border-[#DCE2DA] hover:bg-[#E4EFE9]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#526058]">Specific emotions</p>
            <span className="text-xs font-medium text-[#265341] tabular-nums">
              {emotions.length} of 3 selected
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {EMOTIONS.map((emotion) => {
              const selected = emotions.includes(emotion);
              const disabled = !selected && emotions.length >= 3;
              return (
                <button
                  key={emotion}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggle(emotion)}
                  className={`px-3.5 py-2 rounded-full text-sm font-medium border transition-colors ${
                    selected
                      ? 'bg-[#153227] text-white border-[#153227]'
                      : 'bg-white text-[#131B17] border-[#DCE2DA] hover:bg-[#ECEFE9]'
                  }`}
                >
                  {emotion}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs text-[#8A2424]">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-3 pt-2 border-t border-[#E9EDE7]">
          <button type="button" disabled={saving} onClick={save} className="btn-forest px-6 py-2.5">
            {saving ? 'Saving…' : 'Save check-in'}
          </button>
          <Link to="/journal" className="btn-secondary px-6 py-2.5">
            Add a journal note
          </Link>
        </div>
      </div>
    </section>
  );
}
