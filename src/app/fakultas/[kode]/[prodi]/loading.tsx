import { Skeleton, LoadingLabel } from "@/components/ui/skeleton";

export default function ProdiLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
      <LoadingLabel />
      <Skeleton className="h-4 w-72" />
      <Skeleton className="mt-3 h-8 w-80 max-w-full" />
      <Skeleton className="mt-2 h-4 w-64" />
      <div className="mt-10 space-y-8">
        {Array.from({ length: 3 }).map((_, s) => (
          <div key={s}>
            <Skeleton className="h-4 w-28" />
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-lg" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
