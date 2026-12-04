"use client";

import { ChevronRight } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type MenuItem =
  | { kind: "separator" }
  | {
      kind?: "item";
      label: string;
      /** The shortcut shown at the right ("⌘W"). */
      keys?: string;
      action?: () => void;
      disabled?: boolean;
      /** Shows a ▸ (a submenu that isn't built yet is simply disabled). */
      submenu?: boolean;
      checked?: boolean;
    };

export type MenuSpec = {
  id: string;
  label: ReactNode;
  ariaLabel?: string;
  bold?: boolean;
  /** Open toward the left (the status menus on the right). */
  align?: "left" | "right";
  items: MenuItem[];
};

/**
 * The menu bar's menus (R2.3, board: "Menus appear instantly with a 120 ms fade; the highlight is
 * the system blue #2E7CF6"). Behaves like the real thing: click to open, then hovering another
 * title switches to it; ← → move between menus, ↑ ↓ through items, Return picks, Esc closes (and
 * stops there: it doesn't also put the laptop down). Click outside closes.
 */
export function MenuStrip({
  menus,
  open,
  setOpen,
  className,
}: {
  menus: MenuSpec[];
  open: string | null;
  setOpen: (id: string | null) => void;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("pointerdown", onDown, true);
    return () => window.removeEventListener("pointerdown", onDown, true);
  }, [open, setOpen]);

  const step = (dir: 1 | -1) => {
    const i = menus.findIndex((mm) => mm.id === open);
    const next = menus[(i + dir + menus.length) % menus.length];
    if (next) setOpen(next.id);
  };

  return (
    <div ref={root} className={cn("flex items-center", className)}>
      {menus.map((menu) => (
        <div key={menu.id} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={open === menu.id}
            aria-label={menu.ariaLabel}
            data-menu-title={menu.id}
            className={cn(
              "tictac-bar-button cursor-default",
              menu.bold && "font-bold",
            )}
            onPointerDown={(e) => {
              e.preventDefault();
              setOpen(open === menu.id ? null : menu.id);
            }}
            onPointerEnter={() => {
              if (open && open !== menu.id) setOpen(menu.id);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
                e.preventDefault();
                setOpen(menu.id);
              }
            }}
          >
            {menu.label}
          </button>
          {open === menu.id ? (
            <MenuList
              items={menu.items}
              align={menu.align}
              onClose={(refocus) => {
                setOpen(null);
                if (refocus)
                  root.current
                    ?.querySelector<HTMLElement>(
                      `[data-menu-title="${menu.id}"]`,
                    )
                    ?.focus();
              }}
              onStep={step}
            />
          ) : null}
        </div>
      ))}
    </div>
  );
}

function MenuList({
  items,
  onClose,
  onStep,
  align = "left",
}: {
  items: MenuItem[];
  onClose: (refocus: boolean) => void;
  onStep: (dir: 1 | -1) => void;
  align?: "left" | "right";
}) {
  const list = useRef<HTMLDivElement>(null);

  // Focus the first enabled item, so the keyboard works at once.
  useEffect(() => {
    list.current
      ?.querySelector<HTMLElement>("[role=menuitem]:not([aria-disabled=true])")
      ?.focus();
  }, []);

  const move = (dir: 1 | -1) => {
    const all = [
      ...(list.current?.querySelectorAll<HTMLElement>(
        "[role=menuitem]:not([aria-disabled=true])",
      ) ?? []),
    ];
    const i = all.indexOf(document.activeElement as HTMLElement);
    all[(i + dir + all.length) % all.length]?.focus();
  };

  return (
    <div
      ref={list}
      role="menu"
      className={cn(
        "tictac-menu tictac-menu-in absolute top-[calc(100%+2px)] z-10 min-w-56 p-[5px]",
        align === "right" ? "right-0" : "left-0",
      )}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          onClose(true);
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          move(1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          move(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          onStep(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          onStep(-1);
        } else if (e.key === "Tab") {
          onClose(false);
        }
      }}
    >
      {items.map((item, i) =>
        item.kind === "separator" ? (
          <div
            key={i}
            role="separator"
            className="mx-[10px] my-[5px] h-px bg-[var(--tt-hairline)]"
          />
        ) : (
          <button
            key={i}
            type="button"
            role="menuitem"
            tabIndex={-1}
            aria-disabled={item.disabled || !item.action || undefined}
            className="tictac-menu-item w-full cursor-default text-left"
            onPointerUp={() => {
              if (item.disabled || !item.action) return;
              onClose(false);
              item.action();
            }}
            onKeyDown={(e) => {
              if (
                (e.key === "Enter" || e.key === " ") &&
                !item.disabled &&
                item.action
              ) {
                e.preventDefault();
                onClose(false);
                item.action();
              }
            }}
          >
            <span className="flex items-center gap-1.5">
              <span className="w-3 text-[11px]">{item.checked ? "✓" : ""}</span>
              {item.label}
            </span>
            {item.submenu ? (
              <ChevronRight className="size-3 opacity-60" />
            ) : item.keys ? (
              <span className="tictac-menu-key">{item.keys}</span>
            ) : null}
          </button>
        ),
      )}
    </div>
  );
}

export { MenuList };
