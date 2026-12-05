import { Skeleton, LoadingLabel } from "@/components/ui/skeleton";

export default function MaterialDetailLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
      <LoadingLabel />
      <Skeleton className="h-4 w-64" />
      <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          <Skeleton className="h-5 w-24" />
          <Skeleton className="mt-3 h-9 w-full max-w-xl" />
          <Skeleton className="mt-2 h-9 w-2/3 max-w-xl" />
          <Skeleton className="mt-3 h-4 w-80" />
          <div className="mt-8 flex gap-2">
            <Skeleton className="h-11 w-32" />
            <Skeleton className="h-11 w-32" />
            <Skeleton className="h-11 w-28" />
          </div>
          <Skeleton className="mt-8 h-24 w-full rounded-lg" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
