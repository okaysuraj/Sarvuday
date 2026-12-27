import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeading } from '../../components/common/DataState';

const PHASES = [
  { label: 'Breathe in', seconds: 4, scale: 'scale-125' },
  { label: 'Hold gently', seconds: 4, scale: 'scale-125' },
  { label: 'Breathe out', seconds: 4, scale: 'scale-95' },
  { label: 'Rest', seconds: 4, scale: 'scale-95' },
];

export default function BreathingExercise() {
  const [playing, setPlaying] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(4);

  useEffect(() => {
    if (!playing) {
      setPhaseIndex(0);
      setSecondsLeft(4);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIndex((idx) => (idx + 1) % PHASES.length);
        return 4;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing]);

  const phase = PHASES[phaseIndex];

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

      <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-8 sm:p-12 shadow-subtle text-center space-y-8">
        <PageHeading title="Find your calm">
          Box breathing: four seconds in, hold, breathe out, and rest.
        </PageHeading>

        <div className="relative w-56 h-56 mx-auto flex items-center justify-center">
          <div
            aria-hidden="true"
            className={`absolute inset-0 rounded-full bg-[#E4EFE9] border border-[#C6DBD0] transition-transform duration-[4000ms] ease-in-out ${
              playing ? phase.scale : 'scale-100'
            }`}
          />
          <div className="relative z-10 w-36 h-36 rounded-full bg-white border border-[#DCE2DA] shadow-subtle flex flex-col items-center justify-center">
            <span aria-live="polite" className="text-base font-semibold text-[#153227]">
              {playing ? phase.label : 'A little pause'}
            </span>
            <span className="text-sm text-[#526058] mt-1 tabular-nums">
              {playing ? `${secondsLeft}s` : '4-4-4-4'}
            </span>
          </div>
        </div>

        <p className="text-sm text-[#526058] max-w-md mx-auto leading-relaxed">
          Follow at a pace that feels comfortable. Pause whenever you need.
        </p>

        <button
          type="button"
          onClick={() => setPlaying((prev) => !prev)}
          className={playing ? 'btn-secondary px-8 py-3' : 'btn-forest px-8 py-3'}
        >
          {playing ? 'Pause breathing' : 'Begin breathing'}
        </button>
      </div>
    </section>
  );
}
