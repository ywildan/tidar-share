import { Skeleton, LoadingLabel } from "@/components/ui/skeleton";

export default function ModerationLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
      <LoadingLabel />
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-2 h-4 w-96 max-w-full" />
      <Skeleton className="mt-6 h-12 w-full max-w-md rounded-lg" />
      <div className="mt-4 space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-lg border bg-card p-4 sm:p-5">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="mt-2 h-3 w-1/2" />
            <Skeleton className="mt-2 h-3 w-1/3" />
            <div className="mt-4 flex gap-2 border-t pt-4">
              <Skeleton className="h-11 w-44" />
              <Skeleton className="ml-auto h-11 w-36" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
