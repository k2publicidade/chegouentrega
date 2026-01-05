import { Skeleton } from '@/components/ui/skeleton';

export default function ApartmentsLoading() {
  return (
    <div className="space-y-8">
      {/* Header and search skeleton */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>

        {/* Search bar */}
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
          <Skeleton className="h-12 w-full lg:max-w-md" />
          <div className="ml-auto">
            <Skeleton className="h-12 w-32" />
          </div>
        </div>
      </div>

      {/* Desktop table skeleton */}
      <div className="hidden md:block rounded-[2rem] border border-slate-100 overflow-hidden">
        <div className="bg-slate-50/50 p-6 space-y-4">
          {/* Table headers */}
          <div className="grid grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </div>

          {/* Table rows */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="grid grid-cols-6 gap-4">
                {[...Array(6)].map((_, j) => (
                  <Skeleton key={j} className="h-12 w-full" />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile card skeleton */}
      <div className="md:hidden space-y-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="p-6 bg-white border border-slate-100 rounded-[2rem] space-y-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3 flex-1">
                <Skeleton className="h-12 w-12 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </div>
              <Skeleton className="h-8 w-16" />
            </div>
            <div className="space-y-2 py-4 border-y border-slate-50">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-40" />
            </div>
            <div className="flex justify-between items-center">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-20" />
            </div>
          </div>
        ))}
      </div>

      {/* Footer skeleton */}
      <Skeleton className="h-12 w-full rounded-2xl" />
    </div>
  );
}
