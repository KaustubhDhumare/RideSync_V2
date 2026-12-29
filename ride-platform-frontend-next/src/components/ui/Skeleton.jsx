export function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-surface-raised/80 ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="plate rounded-xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-line overflow-hidden">
        {[0, 1, 2].map((i) => (
          <div key={i} className="p-5 sm:p-6 flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="h-6 w-6 rounded-md" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="plate rounded-xl divide-y divide-line">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="p-4 sm:p-5 flex items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3.5 w-36" />
                </div>
                <Skeleton className="h-9 w-24 rounded-lg shrink-0" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <Skeleton className="h-7 w-28" />
          <div className="plate rounded-xl p-6 space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function RideListSkeleton({ rows = 4 }) {
  return (
    <div className="divide-y divide-line">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-4 w-12 rounded" />
            </div>
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <div className="flex items-center gap-6 shrink-0">
            <Skeleton className="h-4 w-14" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="h-9 w-24 rounded-lg shrink-0" />
        </div>
      ))}
    </div>
  );
}

export function HistoryTableSkeleton({ rows = 5 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="border-b border-line last:border-0">
          <td className="px-5 py-4 space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-28" />
          </td>
          <td className="px-5 py-4 space-y-2">
            <Skeleton className="h-3.5 w-48" />
            <Skeleton className="h-3.5 w-44" />
          </td>
          <td className="px-5 py-4 space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-3 w-12" />
          </td>
          <td className="px-5 py-4">
            <Skeleton className="h-5 w-20 rounded" />
          </td>
        </tr>
      ))}
    </>
  );
}

export function RideRoomSkeleton() {
  return (
    <div className="flex flex-col lg:flex-row gap-5 lg:h-[calc(100vh-4rem)]">
      <div className="w-full lg:w-[360px] shrink-0 flex flex-col gap-4">
        <div className="plate rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-7 w-44" />
              <div className="flex gap-2">
                <Skeleton className="h-4 w-14" />
                <Skeleton className="h-4 w-14" />
              </div>
            </div>
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
          <div className="pt-3 border-t border-line space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-9 w-3/4" />
          </div>
        </div>

        <div className="plate rounded-xl p-5 flex-1 space-y-3">
          <Skeleton className="h-5 w-32" />
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-2.5 rounded-lg bg-ground border border-line"
            >
              <Skeleton className="h-8 w-8 rounded-lg" />
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-[52vh] lg:h-full plate rounded-xl p-4">
        <Skeleton className="w-full h-full rounded-lg" />
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="space-y-8">
      <div className="plate rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <Skeleton className="h-24 w-24 rounded-xl shrink-0" />
          <div className="space-y-2">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>
        <Skeleton className="h-10 w-28 rounded-lg" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 plate rounded-xl p-6 space-y-4">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="lg:col-span-7 space-y-6">
          <div className="plate rounded-xl p-6 grid grid-cols-2 gap-6">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
          <div className="plate rounded-xl p-6 space-y-3">
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function FormCardSkeleton() {
  return (
    <div className="plate rounded-xl p-6 sm:p-8 space-y-6">
      <Skeleton className="h-7 w-40" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full md:col-span-2" />
      </div>
      <Skeleton className="h-10 w-36 rounded-lg" />
    </div>
  );
}
