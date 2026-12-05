import * as React from "react";
import { cn } from "@/lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: React.ReactNode;
};

const inputClass =
  "h-11 w-full rounded-md border border-border-strong bg-card px-3 text-base text-foreground placeholder:text-stone-500 transition-colors hover:border-stone-400 focus:border-primary disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:hover:border-danger sm:text-sm";

function Input({ className, icon, ...props }: InputProps) {
  if (!icon) {
    return <input className={cn(inputClass, className)} {...props} />;
  }
  return (
    <div className="relative">
      <span
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 text-muted-foreground [&_svg]:size-4"
      >
        {icon}
      </span>
      <input className={cn(inputClass, "pl-10", className)} {...props} />
    </div>
  );
}

export { Input, inputClass };
