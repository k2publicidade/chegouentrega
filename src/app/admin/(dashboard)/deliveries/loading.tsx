import { Skeleton } from '@/components/ui/skeleton';

export default function DeliveriesLoading() {
  return (
    <div className="space-y-8">
      {/* Header and filters skeleton */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
          <Skeleton className="h-12 w-full lg:max-w-md" />
          <div className="flex gap-2 w-full lg:w-auto">
            <Skeleton className="h-12 w-48" />
            <Skeleton className="h-12 w-12" />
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
            {[...Array(8)].map((_, i) => (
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
        {[...Array(5)].map((_, i) => (
          <div key={i} className="p-6 bg-white border border-slate-100 rounded-[2rem] space-y-4">
            <div className="flex justify-between items-start">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-6 w-20" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>

      {/* Footer skeleton */}
      <Skeleton className="h-12 w-full rounded-2xl" />
    </div>
  );
}
