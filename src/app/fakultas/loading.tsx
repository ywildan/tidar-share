import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";
import { PageSkeleton } from "@/components/shell/page-skeleton";

export default function FacultiesLoading() {
  return (
    <div aria-busy="true">
      <LoadingLabel />
      <PageSkeleton titleWidth="w-72">
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, s) => (
            <div key={s} className="overflow-hidden rounded-2xl border bg-card">
              <div className="border-b bg-muted/40 px-5 py-4">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="mt-2 h-3 w-1/2" />
              </div>
              <div className="divide-y">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between px-5 py-3">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-5 w-12 rounded-full" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </PageSkeleton>
    </div>
  );
}
