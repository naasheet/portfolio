"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { cherryCopy } from "@/content/cherryos";
import { toHome } from "../apps";

/** Photos, Indore, Calendar, Settings and Links until R2.4 part 2: the app's name and a line. */
export function SoonApp({ title }: { title: string }) {
  const router = useRouter();
  return (
    <div className="cherry-app-dark flex h-full flex-col px-5">
      <div className="cherry-msg-head px-0!">
        <button
          type="button"
          aria-label={cherryCopy.messages.back}
          className="cherry-glass cherry-glass--dark cherry-round-sm cherry-press"
          onClick={() => toHome(router)}
        >
          <ChevronLeft className="size-5" />
        </button>
      </div>
      <h2 className="mt-2 text-[34px] leading-tight font-bold">{title}</h2>
      <p className="mt-1 text-[17px] opacity-60">{cherryCopy.soon}</p>
    </div>
  );
}
