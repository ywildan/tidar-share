import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";
import { PageSkeleton, RowsSkeleton } from "@/components/shell/page-skeleton";

export default function SearchLoading() {
  return (
    <div aria-busy="true">
      <LoadingLabel />
      <PageSkeleton>
        <div className="mt-5 rounded-2xl border bg-card p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Skeleton className="h-12 flex-1 rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl sm:w-36" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-4 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="h-2.5 w-16" />
                <Skeleton className="mt-1.5 h-11 w-full rounded-md" />
              </div>
            ))}
          </div>
        </div>
        <Skeleton className="mt-4 h-4 w-40" />
        <RowsSkeleton count={6} />
      </PageSkeleton>
    </div>
  );
}
