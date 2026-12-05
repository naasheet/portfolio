"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { cherryCopy } from "@/content/cherryos";
import { toHome } from "../apps";

/**
 * An app's top (R2.4): the round back button (Home) on the left, an optional control on the right,
 * then the large title (SF Pro Display 34, bold, as the board's Photos) with an optional line.
 */
export function AppHeader({
  title,
  sub,
  trailing,
}: {
  title: string;
  sub?: ReactNode;
  trailing?: ReactNode;
}) {
  const router = useRouter();
  return (
    <header className="cherry-app-head">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label={cherryCopy.backHome}
          className="cherry-glass cherry-glass--dark cherry-round-sm cherry-press"
          onClick={() => toHome(router)}
        >
          <ChevronLeft className="size-5" />
        </button>
        {trailing}
      </div>
      <h2 className="cherry-large-title">{title}</h2>
      {sub ? <p className="cherry-app-sub">{sub}</p> : null}
    </header>
  );
}
