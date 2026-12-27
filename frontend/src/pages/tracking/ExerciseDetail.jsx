import { Link, useParams } from 'react-router-dom';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';

export default function ExerciseDetail() {
  const { id } = useParams();
  const state = useApiData(id ? `/exercises/${encodeURIComponent(id)}` : null);
  const exercise = state.data;

  return (
    <section className="max-w-3xl mx-auto space-y-6 pb-10">
      <Link
        to="/exercises"
        className="inline-flex items-center gap-1 text-xs font-medium text-[#526058] hover:text-[#153227]"
      >
        <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
          arrow_back
        </span>
        Back to exercise library
      </Link>

      <DataState {...state} empty={!state.loading && !state.error && !exercise}>
        {exercise && (
          <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-7 sm:p-10 shadow-subtle space-y-6">
            <PageHeading title={exercise.title}>{exercise.description}</PageHeading>

            {Array.isArray(exercise.instructions) && exercise.instructions.length > 0 ? (
              <ol className="space-y-3 list-decimal pl-5 text-sm text-[#131B17] leading-relaxed">
                {exercise.instructions.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            ) : (
              typeof exercise.instructions === 'string' &&
              exercise.instructions.trim() && (
                <p className="text-sm text-[#131B17] leading-relaxed whitespace-pre-line">
                  {exercise.instructions}
                </p>
              )
            )}

            {/^https:\/\//.test(exercise.audio_url || '') && (
              <div className="pt-4 border-t border-[#E9EDE7] space-y-2">
                <p className="text-xs font-medium text-[#526058]">Guided audio</p>
                <audio className="w-full" controls preload="none" src={exercise.audio_url}>
                  Audio playback is not supported by your browser.
                </audio>
              </div>
            )}
          </div>
        )}
      </DataState>
    </section>
  );
}
