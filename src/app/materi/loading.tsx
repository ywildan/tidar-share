import { Skeleton, LoadingLabel } from "@/components/ui/skeleton";

export default function SearchLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
      <LoadingLabel />
      <Skeleton className="h-3 w-44" />
      <Skeleton className="mt-3 h-8 w-56" />
      <div className="mt-6 rounded-lg border bg-card p-4 sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Skeleton className="h-11 flex-1" />
          <Skeleton className="h-11 w-full sm:w-40" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-1.5 h-11 w-full" />
            </div>
          ))}
        </div>
      </div>
      <Skeleton className="mt-5 h-4 w-52" />
      <div className="mt-4 divide-y rounded-lg border bg-card px-4 sm:px-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="py-4">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="mt-2 h-3 w-1/2" />
            <Skeleton className="mt-2 h-3 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
