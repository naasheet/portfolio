import { CherryMark } from "@/components/media/icons/CherryMark";
import "./tictacos.css";

/**
 * The laptop's open move, the DOM half (R2.2 part 2, tictacOS board "Opening the laptop"): the
 * bezel that takes over from the particle screen where the camera's dolly stops (600 ms) and
 * pushes past the viewport edges (600–850), then on a first visit the boot: black, the cherry,
 * a thin bar (850–1900). The shell sizes and animates these (components/devices/moves.ts); they
 * start hidden. The login screen is R2.3.
 */
export function LaptopStage() {
  return (
    <div className="tictac-tokens">
      <div data-move="bezel" className="tictac-bezel invisible opacity-0" />
      <div data-move="boot" className="tictac-boot invisible opacity-0">
        <CherryMark className="size-14" />
        <div className="tictac-track">
          <div data-move="boot-bar" className="tictac-fill" />
        </div>
      </div>
    </div>
  );
}
