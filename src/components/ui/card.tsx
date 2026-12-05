import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Permukaan soft-UI: kanvas yang terangkat, tanpa garis tepi. Gunakan
 * `elevated` untuk sorotan, `inset` untuk area tertanam (daftar di dalam
 * kartu), dan `flush` untuk bagian dalam kartu yang tidak perlu bayangan.
 */
function Card({
  className,
  tone = "raised",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  tone?: "raised" | "elevated" | "inset";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-card text-card-foreground",
        tone === "raised" && "shadow-sm",
        tone === "elevated" && "shadow-md",
        tone === "inset" && "shadow-inset",
        className,
      )}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-5 pt-5 sm:px-6", className)} {...props} />;
}

function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-h3 font-bold tracking-tight text-foreground", className)}
      {...props}
    />
  );
}

function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("mt-1 text-small leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-5 py-5 sm:px-6", className)} {...props} />;
}

/** Lencana angka kecil yang tampak tertekan ke dalam permukaan. */
function StatPill({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl bg-background px-4 py-3.5 shadow-inset",
        className,
      )}
      {...props}
    />
  );
}

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  StatPill,
};
