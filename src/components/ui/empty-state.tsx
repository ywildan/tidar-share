import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Keadaan kosong yang informatif: cekungan besar di kanvas, ikon di
 * podium terangkat. Menjelaskan mengapa kosong dan langkah berikutnya.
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
        "rounded-2xl bg-background px-6 py-10 text-left shadow-inset sm:px-8",
        className,
      )}
    >
      {Icon ? (
        <span className="grid size-12 place-items-center rounded-2xl bg-card text-accent-foreground shadow-sm">
          <Icon className="size-5" aria-hidden />
        </span>
      ) : null}
      <h3 className="mt-4 text-h3 font-bold text-foreground">{title}</h3>
      {description ? (
        <p className="mt-1 max-w-md text-small leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      {children ? (
        <div className="mt-5 flex flex-wrap items-center gap-2">{children}</div>
      ) : null}
    </div>
  );
}

export { EmptyState };
