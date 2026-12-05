import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary-strong active:bg-indigo-800",
        secondary:
          "border border-border-strong bg-card text-foreground shadow-xs hover:border-slate-300 hover:bg-muted active:bg-slate-100",
        ghost: "text-foreground hover:bg-muted active:bg-slate-200",
        subtle:
          "bg-primary-soft text-accent-foreground hover:bg-indigo-100 active:bg-indigo-200",
        danger:
          "bg-danger-solid text-white shadow-xs hover:bg-danger-strong active:bg-red-900",
        dangerOutline:
          "border border-danger-border bg-card text-danger hover:bg-danger-bg active:bg-danger-bg",
        inverse:
          "bg-white text-navy-900 shadow-sm hover:bg-navy-50 active:bg-navy-100",
      },
      size: {
        /* Sasaran sentuh ≥44px di layar kecil; rapat hanya di ≥sm. */
        xs: "min-h-9 px-2.5 text-xs sm:min-h-8",
        sm: "min-h-11 px-3 sm:min-h-9",
        default: "min-h-11 px-4 sm:min-h-10",
        lg: "min-h-12 px-5 text-[0.9375rem] sm:text-base",
        icon: "size-11 sm:size-10",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
  };

function Button({
  className,
  variant,
  size,
  loading,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

export { Button, buttonVariants };
