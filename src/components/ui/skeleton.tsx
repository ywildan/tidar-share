import { cn } from "@/lib/utils";

/**
 * Blok kerangka loading — cekungan lembut yang berdenyut tipis, meniru
 * bentuk konten akhir tanpa spinner.
 */
function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "animate-pulse rounded-md bg-background-deep shadow-[inset_2px_2px_4px_rgb(163_177_198/0.4),inset_-2px_-2px_4px_rgb(255_255_255/0.8)]",
        className,
      )}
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
