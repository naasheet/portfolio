import "./joystation.css";

/** How many light streaks (JoyStation board "2 · Light streaks"). */
export const STREAKS = 60;

const TINTS = ["blue", "cyan", "violet"] as const;

/**
 * The controller's open move, the DOM half (R2.2 part 3, JoyStation board "Picking up the
 * controller"): the blue glow where it sits while the canvas zooms past it (0–500 ms), the
 * console's navy, and the light streaks racing in to the centre and collapsing (500–1300 ms). The
 * JoyStation mark and Who's playing are R2.6. The shell places and animates these
 * (components/devices/moves.ts); they start hidden. Lengths and tints are fixed by index, so the
 * server and client render the same markup.
 */
export function JoyStationStage() {
  return (
    <div className="joy-tokens">
      <div data-move="glow" className="joy-glow invisible opacity-0" />
      <div data-move="navy" className="joy-navy invisible opacity-0" />
      {Array.from({ length: STREAKS }, (_, i) => (
        <div
          key={i}
          data-move="streak"
          data-tint={TINTS[i % TINTS.length]}
          className="joy-streak invisible opacity-0"
          style={{ width: `${60 + ((i * 37) % 100)}px` }}
        />
      ))}
    </div>
  );
}
