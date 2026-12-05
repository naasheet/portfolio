"use client";

import { Download } from "lucide-react";
import { cherryCopy } from "@/content/cherryos";
import { profile } from "@/content/profile";
import { AppHeader } from "./AppHeader";

/** The résumé PDF inside the phone in hand (the browser's viewer in a frame) with Download. */
export function ResumeApp() {
  const t = cherryCopy.resume;
  return (
    <div className="cherry-app-dark flex h-full flex-col">
      <AppHeader
        title={t.title}
        trailing={
          <a
            className="cherry-glass cherry-glass--dark cherry-pill-btn cherry-press"
            href={profile.resume}
            download
          >
            <Download className="size-4" />
            {t.download}
          </a>
        }
      />
      <iframe title={t.frame} src={profile.resume} className="cherry-pdf" />
    </div>
  );
}
