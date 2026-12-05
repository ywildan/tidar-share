import { Skeleton, LoadingLabel } from "@/components/ui/skeleton";

export default function FacultiesLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
      <LoadingLabel />
      <Skeleton className="h-3 w-44" />
      <Skeleton className="mt-3 h-8 w-72" />
      <Skeleton className="mt-2 h-4 w-full max-w-xl" />
      <div className="mt-8 space-y-10">
        {Array.from({ length: 3 }).map((_, s) => (
          <div key={s}>
            <Skeleton className="h-6 w-64" />
            <Skeleton className="mt-2 h-4 w-full max-w-2xl" />
            <div className="mt-3 divide-y rounded-lg border bg-card">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3.5 sm:px-5">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-5 w-14" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
