import { cn } from "@/lib/utils";

/** Blok kerangka loading — meniru bentuk konten akhir, bukan spinner. */
function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-md bg-stone-200/80", className)}
    />
  );
}

export { Skeleton };
