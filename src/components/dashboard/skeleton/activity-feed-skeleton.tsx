import { Skeleton } from '@/components/ui/skeleton';

export function ActivityFeedSkeleton() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-4 w-20" />
      </div>

      <div className="pt-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-[minmax(0,1fr)_56px_88px] items-center gap-3 border-b py-3"
          >
            <div className="min-w-0 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>

            <Skeleton className="h-3 w-12 justify-self-end" />

            <Skeleton className="h-6 w-22 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
