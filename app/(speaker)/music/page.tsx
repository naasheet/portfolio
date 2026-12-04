import type { Metadata } from "next";
import { deviceCopy } from "@/content/devices";
import { routeMetadata } from "@/lib/seo";

const t = deviceCopy.music;

export const metadata: Metadata = routeMetadata(t.title, t.description, "/music");

/** /music: the speaker's Smokify (R2.5). A stand-in inside the speaker's shell until then (R2.2). */
export default function MusicPage() {
  return (
    <section className="flex min-h-dvh flex-col justify-center gap-2 px-6 md:px-12">
      <h1 className="text-large-title font-bold">{t.title}</h1>
      <p className="text-body text-text-secondary">{t.line}</p>
    </section>
  );
}
