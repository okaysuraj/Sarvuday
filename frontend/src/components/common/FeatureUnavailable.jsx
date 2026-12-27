import { Link } from 'react-router-dom';
import { PageHeading } from './DataState';

export default function FeatureUnavailable({
  title,
  message,
  actionLabel = 'Back to dashboard',
  actionTo = '/normal-user-dashboard',
}) {
  return (
    <section className="max-w-2xl space-y-6 pb-10">
      <PageHeading title={title} />
      <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-7 sm:p-8 shadow-subtle space-y-4">
        <p className="text-sm text-[#526058] leading-relaxed">{message}</p>
        <Link to={actionTo} className="btn-secondary text-xs">
          {actionLabel}
        </Link>
      </div>
    </section>
  );
}
