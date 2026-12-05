import { useId } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Tanda TidarShare: kotak membulat bergradien indigo→violet dengan ikon
 * buku terbuka. Bukan logo/lambang universitas — hanya penanda produk.
 */
export function TidarMark({
  className,
  symbolClassName,
}: {
  className?: string;
  symbolClassName?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-[10px] text-white shadow-sm ring-1 ring-inset ring-white/20",
        className,
      )}
      aria-hidden
    >
      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 40 40"
        preserveAspectRatio="none"
        focusable="false"
      >
        <defs>
          <linearGradient id={`tidar-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="55%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" fill={`url(#tidar-${id})`} />
      </svg>
      <BookOpen className={cn("relative size-5", symbolClassName)} strokeWidth={2.25} />
    </span>
  );
}

/** Inisial dari nama tampilan, maksimal dua huruf. */
export function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}
