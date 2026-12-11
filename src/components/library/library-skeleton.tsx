import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';

export function LibrarySkeleton({ isTable = true }: { isTable?: boolean }) {
  return (
    <div className="flex flex-col gap-6 pt-5">
      <div className="flex flex-col gap-4 rounded-sm border-2 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-full max-w-md" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Skeleton className="h-9 w-24" />
        </div>
      </div>

      <div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden rounded-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Skeleton className="h-9 w-full md:w-sm" />
          <div className="flex w-full flex-col gap-2 md:w-fit md:flex-row">
            <div className="flex w-full gap-2">
              <Skeleton className="h-9 w-full md:w-40" />
              <Skeleton className="h-9 w-full md:w-40" />
            </div>

            <div className="flex w-full gap-1 md:w-fit">
              <Skeleton className="h-9 flex-1 md:w-9 md:flex-none" />
              <Skeleton className="h-9 flex-1 md:w-9 md:flex-none" />
            </div>
          </div>
        </div>

        {!isTable && <GridSkeleton />}
        {isTable && <TableSkeleton />}
      </div>
    </div>
  );
}

// Helper Functions
function GridSkeleton() {
  return (
    <div className="mx-auto grid w-full grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5">
      {Array.from({ length: 10 }).map((_, index) => (
        <div key={index} className="flex flex-col gap-3 rounded-lg border p-4">
          <Skeleton className="aspect-3/4 w-full rounded-md" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="border-border-strong rounded-sm border-2 p-2">
      <Table>
        <TableBody>
          {Array.from({ length: 15 }).map((_, index) => (
            <TableRow key={index} className="hover:bg-transparent">
              {Array.from({ length: 5 }).map((_, i) => (
                <TableCell key={i}>
                  <Skeleton className="h-5 w-full max-w-32" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
