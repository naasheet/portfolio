"use client";

import { cherryCopy } from "@/content/cherryos";
import { profile } from "@/content/profile";
import { useIsTouch } from "@/lib/hooks/useIsTouch";
import { setHandMode, toggleSound, toggleTheme } from "@/lib/shortcuts";
import { useStore } from "@/lib/store";
import { AppHeader } from "./AppHeader";
import { AppRow } from "./AppRow";
import { AppScroll } from "./AppScroll";

/* Settings (R2.4 part 2; no frame on the board): the site's real switches (theme, sound, Hand
   mode, the same paths as the nav and the keys) and About this phone. */

function Switch({
  label,
  on,
  disabled,
  hint,
  onChange,
}: {
  label: string;
  on: boolean;
  disabled?: boolean;
  hint?: string;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      className="cherry-row cherry-switch-row w-full text-left"
      onClick={onChange}
    >
      <span className="min-w-0 flex-1">
        {label}
        {hint ? <span className="block text-[13px] text-[var(--cherry-label)]">{hint}</span> : null}
      </span>
      <span aria-hidden className="cherry-switch" />
    </button>
  );
}

export function SettingsApp() {
  const t = cherryCopy.settings;
  const dark = useStore((s) => s.theme.mode === "dark");
  const sound = useStore((s) => s.ui.soundEnabled);
  const hand = useStore((s) => s.ar.enabled);
  const touch = useIsTouch();
  return (
    <AppScroll>
      <AppHeader title={t.title} />
      <div className="flex flex-col gap-3 px-4">
        <div className="cherry-group">
          <AppRow label={<span className="text-[17px] font-semibold">{profile.name}</span>} className="py-3">
            <span aria-hidden className="cherry-avatar size-11" />
          </AppRow>
        </div>
        <div className="cherry-group">
          <Switch label={t.appearance} on={dark} onChange={() => toggleTheme()} />
          <Switch label={t.sound} on={sound} onChange={toggleSound} />
          <Switch
            label={t.hand}
            on={hand}
            disabled={touch}
            hint={touch ? t.handTouch : undefined}
            onChange={() => setHandMode(!hand)}
          />
        </div>
        <div>
          <p className="cherry-group-title">{t.about}</p>
          <div className="cherry-group">
            {t.rows.map((r) => (
              <AppRow key={r.label} label={r.label}>
                <span className="text-right text-[var(--cherry-label)]">{r.value}</span>
              </AppRow>
            ))}
          </div>
        </div>
      </div>
    </AppScroll>
  );
}
