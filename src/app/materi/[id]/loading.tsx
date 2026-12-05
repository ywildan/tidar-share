import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";

export default function MaterialDetailLoading() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-9"
      aria-busy="true"
    >
      <LoadingLabel />
      <Skeleton className="h-3 w-48" />
      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <div className="rounded-2xl bg-card p-5 shadow-sm sm:p-7">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="mt-4 h-8 w-4/5" />
            <Skeleton className="mt-2 h-4 w-2/3" />
            <Skeleton className="mt-4 h-20 rounded-xl" />
            <Skeleton className="mt-6 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-5/6" />
          </div>
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
