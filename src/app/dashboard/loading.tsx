import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";
import { PageSkeleton, StatSkeleton, RowsSkeleton } from "@/components/shell/page-skeleton";

export default function DashboardLoading() {
  return (
    <div aria-busy="true">
      <LoadingLabel />
      <PageSkeleton titleWidth="w-64">
        <StatSkeleton />
        <Skeleton className="mt-6 h-4 w-28" />
        <RowsSkeleton count={4} />
      </PageSkeleton>
    </div>
  );
}
