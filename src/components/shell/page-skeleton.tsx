import { Skeleton } from "@/components/ui/skeleton";

/** Kerangka bersama: judul + deskripsi + isi. */
export function PageSkeleton({
  children,
  titleWidth = "w-56",
}: {
  children?: React.ReactNode;
  titleWidth?: string;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-9">
      <Skeleton className="h-3 w-40" />
      <Skeleton className={`mt-3 h-8 ${titleWidth}`} />
      <Skeleton className="mt-2.5 h-4 w-full max-w-xl" />
      {children}
    </div>
  );
}

/** Kartu-kartu statistik 4 kolom. */
export function StatSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-card px-4 py-3.5">
          <Skeleton className="h-2.5 w-20" />
          <Skeleton className="mt-2 h-6 w-10" />
        </div>
      ))}
    </div>
  );
}

/** Daftar baris di dalam kartu. */
export function RowsSkeleton({ count = 5 }: { count?: number }) {
  return (
    <ul className="mt-4 divide-y overflow-hidden rounded-2xl border bg-card">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i} className="flex items-center gap-3 px-5 py-4">
          <div className="flex-1">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="mt-2 h-3 w-1/2" />
          </div>
          <Skeleton className="h-8 w-16" />
        </li>
      ))}
    </ul>
  );
}
