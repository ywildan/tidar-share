import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Lencana status: bentuk pil yang ditekan ke dalam permukaan (inset),
 * dengan teks berwarna semantik. Tidak ada garis tepi.
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-caption font-semibold shadow-[inset_1.5px_1.5px_3px_rgb(163_177_198/0.45),inset_-1.5px_-1.5px_3px_rgb(255_255_255/0.85)] [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        secondary: "bg-background text-slate-700",
        primary: "bg-primary-soft text-accent-foreground",
        success: "bg-success-bg text-success",
        warning: "bg-warning-bg text-warning",
        danger: "bg-danger-bg text-danger",
        info: "bg-info-bg text-info",
        teal: "bg-teal-bg text-teal",
        outline: "bg-background text-foreground",
      },
    },
    defaultVariants: { variant: "secondary" },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
