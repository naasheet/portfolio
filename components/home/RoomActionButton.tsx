"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import type { RoomObjectId } from "@/content/room";

/**
 * A button that does what a desk object does (R2.1: the phone's Smokify chip), for server-rendered
 * markup. The actions load on first use, as in RoomLinks, so they stay out of first-load JS.
 */
export function RoomActionButton({
  id,
  className,
  children,
}: {
  id: RoomObjectId;
  className?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={() => void import("./roomActions").then((m) => m.openRoomObject(id, router))}
    >
      {children}
    </button>
  );
}
