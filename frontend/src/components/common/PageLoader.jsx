const PageLoader = () => {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="flex flex-col items-center justify-center min-h-[60vh] w-full gap-3 bg-[#F4F6F3]"
    >
      <div
        className="w-8 h-8 rounded-full border-2 border-[#DCE2DA] border-t-[#153227] animate-spin"
        aria-hidden="true"
      />
      <span className="text-xs font-medium text-[#526058]">Loading…</span>
    </div>
  );
};

export default PageLoader;
