import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";
import { PageSkeleton } from "@/components/shell/page-skeleton";

export default function FormLoading() {
  return (
    <div aria-busy="true">
      <LoadingLabel />
      <PageSkeleton titleWidth="w-56">
        <Skeleton className="mt-6 h-[520px] rounded-2xl" />
      </PageSkeleton>
    </div>
  );
}
