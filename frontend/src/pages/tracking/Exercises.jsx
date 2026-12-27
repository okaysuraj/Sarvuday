import { Link } from 'react-router-dom';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';

const QUICK_PRACTICES = [
  {
    to: '/exercises/breathing',
    icon: 'air',
    title: 'Box breathing pause',
    description: 'Four seconds in, hold, out, and rest. Pause anytime.',
    tone: 'bg-[#E4EFE9] text-[#1A4232] border-[#C6DBD0]',
  },
  {
    to: '/exercises/cbt',
    icon: 'psychology',
    title: 'Thought reflection',
    description: 'Work through a difficult thought in four guided steps.',
    tone: 'bg-[#E6F0F4] text-[#1F4150] border-[#CADCE4]',
  },
  {
    to: '/tracking/emotion-wheel',
    icon: 'mood',
    title: 'Name the feeling',
    description: 'Choose up to three emotions to describe your check-in.',
    tone: 'bg-[#F4EFE4] text-[#5D4A22] border-[#E5DAC2]',
  },
];

export default function Exercises() {
  const state = useApiData('/exercises/');
  const exercises = Array.isArray(state.data) ? state.data : state.data?.exercises || [];

  return (
    <section className="space-y-8 pb-10">
      <PageHeading title="Exercise library">
        Guided practices and published exercises to help you pause and reflect.
      </PageHeading>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {QUICK_PRACTICES.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="group bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle hover-lift flex flex-col justify-between gap-4"
          >
            <div>
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${item.tone}`}
              >
                <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                  {item.icon}
                </span>
              </div>
              <h2 className="text-base font-semibold text-[#131B17]">{item.title}</h2>
              <p className="text-sm text-[#526058] mt-1 leading-relaxed">{item.description}</p>
            </div>
            <span className="text-xs font-semibold text-[#153227] inline-flex items-center gap-1 group-hover:underline">
              Open practice
              <span className="material-symbols-rounded text-[15px]" aria-hidden="true">
                arrow_forward
              </span>
            </span>
          </Link>
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-[#131B17]">Published exercises</h2>
        <DataState
          {...state}
          empty={!state.loading && !state.error && !exercises.length}
          emptyMessage="No exercises have been published yet."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exercises.map((exercise) => {
              const id = exercise.id || exercise._id;
              return (
                <article
                  key={id}
                  className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-[#131B17]">{exercise.title}</h3>
                    <p className="text-sm text-[#526058] leading-relaxed">
                      {exercise.description}
                    </p>
                  </div>
                  <Link to={`/exercises/${encodeURIComponent(id)}`} className="btn-secondary w-fit text-xs">
                    Open exercise
                  </Link>
                </article>
              );
            })}
          </div>
        </DataState>
      </div>
    </section>
  );
}
