import * as React from "react";
import { cn } from "@/lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: React.ReactNode;
};

/**
 * Kolom input cekung: medan tertekan ke dalam kanvas, tanpa garis tepi.
 * Saat fokus, cincin indigo tipis muncul di dalam cekungan.
 */
const inputClass =
  "h-11 w-full rounded-md bg-background px-3.5 text-base text-foreground shadow-inset-sm placeholder:text-subtle transition-shadow hover:shadow-inset focus:shadow-inset focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-400/70 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-2 aria-invalid:ring-inset aria-invalid:ring-danger/70 sm:text-sm";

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
      <input className={cn(inputClass, "pl-10", className)} {...props} />
    </div>
  );
}

export { Input, inputClass };
