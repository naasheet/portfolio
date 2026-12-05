import { forwardRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const R = 9;
export const RING_C = 2 * Math.PI * R;

/**
 * The island's small ring (Island v2 board): a game's time left, a message sending, Hand mode's
 * minimal. `value` 0–1 is how full it is; pass a ref to the arc and write `stroke-dashoffset`
 * from a ticker for live values (`RING_C × (1 − value)`), so nothing re-renders. `spin` turns a
 * quarter arc for an unknown wait (the sending ring; still under reduced motion).
 */
export const Ring = forwardRef<
  SVGCircleElement,
  {
    value?: number;
    spin?: boolean;
    className?: string;
    children?: ReactNode;
  }
>(function Ring({ value = 1, spin = false, className, children }, ref) {
  return (
    <span
      className={cn(
        "relative flex size-6 shrink-0 items-center justify-center",
        className,
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className={cn("absolute inset-0 -rotate-90", spin && "island-spin")}
      >
        <circle
          cx={12}
          cy={12}
          r={R}
          fill="none"
          strokeWidth={2}
          className="stroke-island-border"
        />
        <circle
          ref={ref}
          cx={12}
          cy={12}
          r={R}
          fill="none"
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray={RING_C}
          strokeDashoffset={RING_C * (1 - (spin ? 0.28 : value))}
          className="stroke-current"
        />
      </svg>
      {children}
    </span>
  );
});
