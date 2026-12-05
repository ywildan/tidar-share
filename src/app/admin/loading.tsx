import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";
import { PageSkeleton, StatSkeleton } from "@/components/shell/page-skeleton";

export default function AdminLoading() {
  return (
    <div aria-busy="true">
      <LoadingLabel />
      <PageSkeleton titleWidth="w-44">
        <StatSkeleton />
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </PageSkeleton>
    </div>
  );
}
