import { Skeleton, LoadingLabel } from "@/components/ui/skeleton";

export default function HomeLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14" aria-busy="true">
      <LoadingLabel />
      <Skeleton className="h-3 w-56" />
      <Skeleton className="mt-4 h-9 w-full max-w-xl" />
      <Skeleton className="mt-3 h-5 w-full max-w-lg" />
      <div className="mt-6 flex max-w-2xl gap-2">
        <Skeleton className="h-12 flex-1" />
        <Skeleton className="h-12 w-36" />
      </div>
      <div className="mt-8 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-card px-4 py-3">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-2 h-6 w-10" />
          </div>
        ))}
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        {[0, 1].map((col) => (
          <div key={col}>
            <Skeleton className="h-6 w-40" />
            <div className="mt-4 divide-y rounded-lg border bg-card px-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="py-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="mt-2 h-3 w-1/2" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
