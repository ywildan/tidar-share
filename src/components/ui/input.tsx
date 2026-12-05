import * as React from "react";
import { cn } from "@/lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: React.ReactNode;
};

/**
 * Kolom input cekung dengan border tipis yang tegas.
 *
 * Border 1px --color-control-border (#64748b) wajib ada: kontrasnya 4.08:1
 * terhadap kanvas, memenuhi WCAG 1.4.11 (Non-text Contrast ≥3:1). Bayangan
 * inset tetap dipakai sebagai tekstur, bukan satu-satunya penanda batas.
 *
 * Fokus memakai OUTLINE global (lihat globals.css), bukan ring: `ring` di
 * Tailwind adalah box-shadow dan akan ditimpa utility shadow-* di sini.
 */
const inputClass =
  "h-11 w-full rounded-md border border-control-border bg-background px-3.5 text-base text-foreground shadow-inset-sm placeholder:text-subtle transition-[box-shadow,border-color] hover:border-control-border-hover hover:shadow-inset focus:border-primary focus:shadow-inset disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none aria-invalid:border-danger aria-invalid:shadow-none sm:h-10 sm:text-sm";

function Input({ className, icon, ...props }: InputProps) {
  if (!icon) {
    return <input className={cn(inputClass, className)} {...props} />;
  }
  return (
    <div className="relative">
      <span
        aria-hidden
        className="pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 text-faint [&_svg]:size-4"
      >
        {icon}
      </span>
      <input className={cn(inputClass, "border-control-border pl-10", className)} {...props} />
    </div>
  );
}

export { Input, inputClass };
