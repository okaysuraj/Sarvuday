import { Link } from 'react-router-dom';
import { PageHeading } from '../../components/common/DataState';

const GUIDELINES = [
  'Lead with kindness and respect everyone’s pace and privacy.',
  'Share personal experiences rather than issuing medical diagnoses or prescribing treatments.',
  'Do not share identifying details, contact info, or harmful encouragement.',
  'If someone appears to be in immediate danger, encourage them to reach urgent support or call 988.',
];

export default function CommunityGuidelines() {
  return (
    <section className="max-w-3xl mx-auto space-y-6 pb-10">
      <PageHeading title="Community guidelines">
        Keeping peer support spaces calm, respectful, and safe for everyone.
      </PageHeading>

      <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-7 sm:p-9 shadow-subtle space-y-5">
        <ul className="space-y-3 text-sm text-[#131B17] leading-relaxed">
          {GUIDELINES.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <span
                className="material-symbols-rounded text-[19px] text-[#265341] mt-0.5"
                aria-hidden="true"
              >
                check_circle
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-3 pt-4 border-t border-[#E9EDE7]">
          <Link to="/community" className="btn-forest">
            Back to community
          </Link>
          <Link to="/emergency" className="btn-secondary">
            Urgent support
          </Link>
        </div>
      </div>
    </section>
  );
}
