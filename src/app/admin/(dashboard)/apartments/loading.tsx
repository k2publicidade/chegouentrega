export default function ApartmentsLoading() {
  return (
    <div className="space-y-8 md:space-y-10 pb-20 pt-16 lg:pt-0 animate-fade-in">
      {/* Header Skeleton */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-1">
        <div className="space-y-1.5">
          <div className="h-10 w-48 bg-slate-200 rounded-lg animate-pulse" />
          <div className="h-4 w-64 bg-slate-100 rounded animate-pulse" />
        </div>
        <div className="h-12 w-40 bg-slate-200 rounded-[1.2rem] animate-pulse" />
      </div>

      {/* List Skeleton */}
      <div className="bg-white border border-slate-100 shadow-premium rounded-[2.5rem] overflow-hidden p-4 md:p-8 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-4 p-4 border border-slate-100 rounded-2xl">
            <div className="h-12 w-12 bg-slate-100 rounded-xl animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-32 bg-slate-200 rounded animate-pulse" />
              <div className="h-4 w-24 bg-slate-100 rounded animate-pulse" />
            </div>
            <div className="h-8 w-8 bg-slate-100 rounded-lg animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
