import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Tombol soft-UI: permukaan kanvas yang terangkat dengan bayangan cahaya
 * kiri-atas + bayangan biru kanan-bawah. Saat ditekan, bayangan berbalik
 * menjadi cekungan — tombol terasa "masuk" ke dalam layar.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-[background-color,color,box-shadow,transform,border-color] duration-150 disabled:pointer-events-none disabled:opacity-45 disabled:shadow-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.985]",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground shadow-primary hover:bg-indigo-500 active:bg-indigo-600 active:shadow-primary-inset",
        secondary:
          "bg-background text-foreground shadow-raised hover:bg-[#eef2f8] active:shadow-inset",
        ghost:
          "text-foreground hover:bg-white/45 hover:shadow-raised active:shadow-inset",
        subtle:
          "bg-primary-soft text-accent-foreground shadow-sm hover:bg-indigo-100 active:shadow-soft-inset",
        danger:
          "bg-danger-solid text-white shadow-danger hover:bg-danger-strong active:shadow-danger-inset",
        dangerOutline:
          "bg-background text-danger shadow-raised hover:bg-[#f3e6e5] active:shadow-inset",
        inverse:
          "bg-white/90 text-navy-900 shadow-inverse hover:bg-white active:shadow-inset",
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
