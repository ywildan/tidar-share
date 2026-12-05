import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";
import { RowsSkeleton } from "@/components/shell/page-skeleton";

export default function HomeLoading() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-9"
      aria-busy="true"
    >
      <LoadingLabel />
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <Skeleton className="h-64 rounded-2xl lg:h-72" />
        <div className="space-y-4">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-36 rounded-xl" />
        ))}
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {[0, 1].map((col) => (
          <div key={col} className="overflow-hidden rounded-2xl border bg-card">
            <div className="border-b px-5 py-4">
              <Skeleton className="h-4 w-32" />
            </div>
            <RowsSkeleton count={4} />
          </div>
        ))}
      </div>
    </div>
  );
}
