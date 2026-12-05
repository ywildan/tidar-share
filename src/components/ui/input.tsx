import * as React from "react";
import { cn } from "@/lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: React.ReactNode;
};

const inputClass =
  "h-11 w-full rounded-md border border-border-strong bg-card px-3.5 text-base text-foreground shadow-xs placeholder:text-subtle transition-[border-color,box-shadow] hover:border-slate-300 focus:border-primary focus:shadow-[0_0_0_3px_var(--color-indigo-100)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:focus:shadow-[0_0_0_3px_var(--color-danger-bg)] sm:text-sm";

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
