import "./tony.css";

/**
 * The camera's open move, the DOM half (R2.2 part 3, Tony board "1 · To your eye · 0–650 ms"):
 * the round eyecup vignette tightening over the canvas's dolly into the lens, then black. The
 * TONY wordmark and the camera prompt (650–1150 ms) are R2.12. The shell animates these
 * (components/devices/moves.ts); they start hidden.
 */
export function TonyStage() {
  return (
    <div className="tony-tokens">
      <div data-move="eyecup" className="tony-eyecup invisible opacity-0" />
      <div data-move="black" className="tony-black invisible opacity-0" />
    </div>
  );
}
