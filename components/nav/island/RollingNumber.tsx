import { cn } from "@/lib/utils";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * A number whose digits roll (Island v2 board, "Live data: numbers roll digit by digit,
 * tabular"). Each digit is a 0–9 column in a one-line window, moved with `transform` (200 ms,
 * ease-out); other characters (the comma) stand still. Digits are keyed from the right, so a new
 * thousands digit doesn't make the others roll. Reduced motion: `.rolling-digit` has no
 * transition, so digits swap. Screen readers get the plain text.
 */
export function RollingNumber({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const chars = [...value];
  return (
    <span className={cn("inline-flex tabular-nums", className)}>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-flex">
        {chars.map((c, i) => {
          const key = chars.length - i;
          const d = DIGITS.indexOf(c);
          if (d === -1) return <span key={`c${key}`}>{c}</span>;
          return (
            <span
              key={`d${key}`}
              className="inline-block h-[1lh] overflow-hidden"
            >
              <span
                className="rolling-digit flex flex-col"
                style={{ transform: `translateY(${-d * 10}%)` }}
              >
                {DIGITS.map((n) => (
                  <span key={n} className="h-[1lh]">
                    {n}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
