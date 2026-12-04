"use client";

import { useRouter } from "next/navigation";
import { deviceCopy } from "@/content/devices";
import { closeDevice } from "@/lib/devices";
import { setHandMode } from "@/lib/shortcuts";
import "./tony.css";

const t = deviceCopy.tony;

/**
 * Tony's placeholder viewfinder (R2.2 part 3), until the real camera (R2.12): black, the four
 * focus corners, one line, and Hand mode, which the camera turned on before Tony existed. Starting
 * it puts the camera down so the hand can use the desk.
 */
export function Viewfinder() {
  const router = useRouter();
  return (
    <div className="tony-tokens">
      <div className="tony-viewfinder">
        <span aria-hidden className="tony-corner top-[22%] left-[22%] border-t-2 border-l-2" />
        <span aria-hidden className="tony-corner top-[22%] right-[22%] border-t-2 border-r-2" />
        <span aria-hidden className="tony-corner bottom-[22%] left-[22%] border-b-2 border-l-2" />
        <span aria-hidden className="tony-corner right-[22%] bottom-[22%] border-r-2 border-b-2" />
        <p className="tony-line text-callout">{t.line}</p>
        <button
          type="button"
          className="tony-button cursor-pointer text-subhead font-semibold"
          onClick={() => {
            setHandMode(true);
            closeDevice(router);
          }}
        >
          {t.hand}
        </button>
      </div>
    </div>
  );
}
