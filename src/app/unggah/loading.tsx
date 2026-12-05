import { Skeleton, LoadingLabel } from "@/components/ui/skeleton";

export default function FormLoading() {
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-10 sm:px-6" aria-busy="true">
      <LoadingLabel />
      <Skeleton className="h-8 w-64" />
      <Skeleton className="mt-2 h-4 w-full max-w-md" />
      <div className="mt-6 space-y-4 rounded-lg border bg-card p-5 sm:p-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i}>
            <Skeleton className="h-3 w-28" />
            <Skeleton className="mt-1.5 h-11 w-full" />
          </div>
        ))}
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}
