import * as React from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Label + kontrol + petunjuk + galat, terhubung lewat aria-describedby.
 * Field menyuntikkan aria-describedby & aria-invalid ke kontrol anak
 * sehingga pemakaian tidak bisa lupa menghubungkannya.
 */
function Field({
  id,
  label,
  required,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: React.ReactNode;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  let control = children;
  if (React.isValidElement(children)) {
    const childProps = children.props as Record<string, unknown>;
    control = React.cloneElement(
      children as React.ReactElement<Record<string, unknown>>,
      {
        id: (childProps.id as string) ?? id,
        "aria-describedby": (childProps["aria-describedby"] as string) ?? describedBy,
        "aria-invalid":
          (childProps["aria-invalid"] as boolean | undefined) ??
          (error ? true : undefined),
      },
    );
  }

  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-foreground"
      >
        {label}
        {required ? (
          <>
            <span aria-hidden className="text-danger"> *</span>
            <span className="sr-only">(wajib diisi)</span>
          </>
        ) : null}
      </label>
      {control}
      {hint ? (
        <p id={hintId} className="text-xs leading-relaxed text-subtle">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          className="flex items-center gap-1 text-xs font-medium text-danger"
        >
          <CircleAlert className="size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export { Field };
