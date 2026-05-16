export function LeadTableSkeleton(): JSX.Element {
  return (
    <div className="p-4">
      {/* Desktop skeleton */}
      <div className="hidden md:block">
        <div className="mb-3 h-9 w-full skeleton" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="mb-2 flex items-center gap-4">
            <div className="h-12 flex-1 skeleton" />
          </div>
        ))}
      </div>
      {/* Mobile skeleton */}
      <div className="space-y-3 md:hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-28 w-full skeleton" />
        ))}
      </div>
    </div>
  );
}
