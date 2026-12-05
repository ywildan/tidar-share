import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";
import { PageSkeleton, RowsSkeleton } from "@/components/shell/page-skeleton";

export default function ModerationLoading() {
  return (
    <div aria-busy="true">
      <LoadingLabel />
      <PageSkeleton titleWidth="w-40">
        <Skeleton className="mt-6 h-12 rounded-xl" />
        <RowsSkeleton count={4} />
      </PageSkeleton>
    </div>
  );
}
