import { Link } from 'react-router-dom';

export function DataState({
  loading,
  error,
  retry,
  empty,
  emptyMessage = 'No records yet.',
  emptyAction,
  children,
}) {
  if (loading)
    return (
      <div role="status" aria-live="polite" className="py-6 space-y-3">
        <div className="h-20 rounded-2xl bg-[#E4E9E1]/70 animate-pulse" />
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="h-24 rounded-2xl bg-[#E4E9E1]/60 animate-pulse" />
          <div className="h-24 rounded-2xl bg-[#E4E9E1]/60 animate-pulse" />
          <div className="h-24 rounded-2xl bg-[#E4E9E1]/60 animate-pulse" />
        </div>
        <span className="sr-only">Loading your records…</span>
      </div>
    );
  if (error)
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#EFCFD1] bg-[#FBEBEC]/60 p-6 space-y-4"
      >
        <p className="text-sm text-[#8A2424] font-medium">{error}</p>
        {retry && (
          <button onClick={retry} className="btn-primary text-xs">
            Try again
          </button>
        )}
      </div>
    );
  if (empty)
    return (
      <div
        role="status"
        className="rounded-2xl border border-[#DCE2DA] bg-white p-8 text-center space-y-3 shadow-subtle"
      >
        <p className="text-sm text-[#526058]">{emptyMessage}</p>
        {emptyAction && (
          <Link to={emptyAction.to} className="btn-secondary text-xs">
            {emptyAction.label}
          </Link>
        )}
      </div>
    );
  return children;
}

export function PageHeading({ title, children }) {
  return (
    <header className="mb-8">
      <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[#131B17]">{title}</h1>
      {children && <p className="text-sm text-[#526058] mt-2 max-w-[60ch]">{children}</p>}
    </header>
  );
}

export function Metric({ label, value }) {
  return (
    <div className="rounded-2xl border border-[#DCE2DA] bg-white p-6 shadow-subtle">
      <p className="text-xs font-medium text-[#526058]">{label}</p>
      <p className="text-2xl font-semibold tracking-[-0.02em] text-[#131B17] mt-2 tabular-nums">
        {value ?? 'Not recorded'}
      </p>
    </div>
  );
}
