import { cn } from "@/lib/utils";

/** Strip statistik datar dengan garis rambut antar-sel (pengganti kartu). */
function StatStrip({
  items,
  columns = 4,
  className,
}: {
  items: { label: string; value: string }[];
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border",
        columns === 3 && "sm:grid-cols-3",
        columns === 4 && "sm:grid-cols-4",
        className,
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="bg-card px-4 py-3">
          <dt className="text-caption font-medium text-muted-foreground">{item.label}</dt>
          <dd className="mt-0.5 text-h2 font-semibold tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export { StatStrip };
