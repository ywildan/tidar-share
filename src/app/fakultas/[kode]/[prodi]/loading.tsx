import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";
import { PageSkeleton } from "@/components/shell/page-skeleton";

export default function ProdiLoading() {
  return (
    <div aria-busy="true">
      <LoadingLabel />
      <PageSkeleton titleWidth="w-72">
        <div className="mt-8 space-y-6">
          {Array.from({ length: 2 }).map((_, s) => (
            <div key={s}>
              <Skeleton className="h-3 w-24" />
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 rounded-xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </PageSkeleton>
    </div>
  );
}
