import { cn } from "@/lib/utils";

/** Blok kerangka loading — meniru bentuk konten akhir, bukan spinner. */
function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-md bg-slate-200/80", className)}
    />
  );
}

/** Pengumuman ramah pembaca layar bahwa halaman sedang dimuat. */
function LoadingLabel() {
  return (
    <span role="status" className="sr-only">
      Memuat halaman…
    </span>
  );
}

export { Skeleton, LoadingLabel };
