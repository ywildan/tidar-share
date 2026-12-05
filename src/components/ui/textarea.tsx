import * as React from "react";
import { cn } from "@/lib/utils";
import { inputClass } from "./input";

function Textarea({
  className,
  rows = 3,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={rows}
      className={cn(inputClass, "h-auto min-h-11 py-2.5 leading-relaxed", className)}
      {...props}
    />
  );
}

export { Textarea };
