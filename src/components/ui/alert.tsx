import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import {
  AlertTriangle,
  CheckCircle2,
  CircleAlert,
  Info,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Kotak pesan soft-UI: permukaan bernada yang sedikit terangkat dengan
 * garis aksen tipis di tepi kiri berupa cincin dalam.
 */
const alertVariants = cva(
  "flex items-start gap-2.5 rounded-lg px-3.5 py-3 text-sm leading-relaxed shadow-[3px_3px_8px_rgb(163_177_198/0.4),-3px_-3px_8px_rgb(255_255_255/0.8)]",
  {
    variants: {
      variant: {
        success: "bg-success-bg text-success",
        warning: "bg-warning-bg text-warning",
        danger: "bg-danger-bg text-danger",
        info: "bg-info-bg text-info",
        neutral: "bg-background text-muted-foreground",
      },
    },
    defaultVariants: { variant: "info" },
  },
);

const ICONS: Record<string, LucideIcon> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: CircleAlert,
  info: Info,
  neutral: Info,
};

type AlertProps = React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof alertVariants> & {
    title?: string;
  };

function Alert({ className, variant, title, children, role, ...props }: AlertProps) {
  const Icon = ICONS[variant ?? "info"];
  return (
    <div
      role={role ?? "status"}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0">
        {title ? <p className="font-bold">{title}</p> : null}
        {children ? <div className={title ? "mt-0.5" : undefined}>{children}</div> : null}
      </div>
    </div>
  );
}

export { Alert, alertVariants };
