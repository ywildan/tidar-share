import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground hover:bg-primary-strong active:bg-teal-900",
        secondary:
          "border border-border-strong bg-card text-foreground hover:bg-muted active:bg-stone-200",
        ghost: "text-foreground hover:bg-muted active:bg-stone-200",
        danger:
          "bg-danger-solid text-white hover:bg-danger-strong active:bg-red-900",
        dangerOutline:
          "border border-danger-border bg-card text-danger hover:bg-danger-bg active:bg-danger-bg",
      },
      size: {
        /* Sasaran sentuh ≥44px di layar kecil; rapat hanya di ≥sm. */
        sm: "min-h-11 px-3 sm:min-h-9",
        default: "min-h-11 px-4",
        lg: "min-h-12 px-6 text-base",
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
