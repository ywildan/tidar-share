import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";
import { PageSkeleton } from "@/components/shell/page-skeleton";

export default function FacultyLoading() {
  return (
    <div aria-busy="true">
      <LoadingLabel />
      <PageSkeleton titleWidth="w-80">
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[68px] rounded-xl" />
          ))}
        </div>
      </PageSkeleton>
    </div>
  );
}
