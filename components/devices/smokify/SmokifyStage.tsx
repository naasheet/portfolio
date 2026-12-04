import "./smokify.css";

/** How many rings ripple out (Smokify board "Opening · 0–450 ms"). */
export const RINGS = 3;

/**
 * The speaker's open move, the DOM half (R2.2 part 3, Smokify board "Opening the speaker"): rings
 * ripple out from the speaker, then the app rises as a sheet (the shell slides the page itself
 * up; components/devices/moves.ts). The rings start hidden.
 */
export function SmokifyStage() {
  return (
    <div className="smokify-tokens">
      {Array.from({ length: RINGS }, (_, i) => (
        <div key={i} data-move="ring" className="smokify-ring invisible opacity-0" />
      ))}
    </div>
  );
}
