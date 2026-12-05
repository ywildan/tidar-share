import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Keadaan kosong yang informatif: menjelaskan mengapa kosong dan langkah
 * berikutnya. Selalu rata kiri — teks isi tidak pernah rata tengah.
 */
function EmptyState({
  icon: Icon,
  title,
  description,
  children,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-dashed bg-card p-6 text-left sm:p-8",
        className,
      )}
    >
      {Icon ? (
        <Icon className="size-6 text-muted-foreground" aria-hidden />
      ) : null}
      <h3 className="mt-3 text-h3 font-semibold">{title}</h3>
      {description ? (
        <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      {children ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">{children}</div>
      ) : null}
    </div>
  );
}

export { EmptyState };
