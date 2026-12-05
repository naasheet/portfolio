import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** One row of a grouped list (R2.4): a label on the left, a value or control on the right. */
export function AppRow({
  label,
  children,
  className,
}: {
  label: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("cherry-row", className)}>
      <span className="min-w-0 flex-1">{label}</span>
      {children}
    </div>
  );
}
