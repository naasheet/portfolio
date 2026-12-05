import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/*
 * Theme v2 (R2.9) "Done when": every text token passes 4.5:1 on its page, in both themes. The
 * values are read from app/globals.css itself (the dark set in `@theme static`, Daylight in
 * `:root[data-theme="light"]`), so changing a token re-runs the check.
 */
const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

function block(start: string): string {
  const at = css.indexOf(start);
  if (at < 0) throw new Error(`no block ${start}`);
  return css.slice(at, css.indexOf("\n}", at));
}

function tokens(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of text.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/gi))
    out[m[1]!] = m[2]!.toLowerCase();
  return out;
}

const dark = tokens(block("@theme static {"));
const scopedDark = tokens(block('[data-theme-scope="dark"] {'));
const light = { ...dark, ...tokens(block(':root[data-theme="light"] {')) };

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Read as text on the page and on the surfaces that sit on it. */
const TEXT = ["text-primary", "text-secondary", "text-tertiary", "accent-primary", "status-danger"];
const SURFACES = ["bg-base", "surface-raised", "surface-solid"];

describe.each([
  ["OLED dark", dark],
  ["Daylight", light],
])("%s tokens (R2.9)", (_, t) => {
  it.each(SURFACES)("every text token passes 4.5:1 on %s", (surface) => {
    for (const name of TEXT) {
      const ratio = contrast(t[name]!, t[surface]!);
      expect(ratio, `${name} ${t[name]} on ${surface} ${t[surface]}: ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("text on the accent passes, at rest and on hover", () => {
    expect(contrast(t["accent-contrast"]!, t["accent-primary"]!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t["accent-contrast"]!, t["accent-primary-hover"]!)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("the island stays black in both themes (R2.9)", () => {
  it("has the same values in Daylight, and its text passes", () => {
    for (const name of ["island-bg", "island-text", "island-text-secondary", "island-accent", "island-amber", "island-danger"])
      expect(light[name], name).toBe(dark[name]);
    expect(dark["island-bg"]).toBe("#000000");
    for (const name of ["island-text", "island-text-secondary", "island-accent", "island-amber", "island-danger"])
      expect(contrast(dark[name]!, dark["island-bg"]!), name).toBeGreaterThanOrEqual(4.5);
  });

  it("Daylight's amber is a fill, not text (3.9:1); OLED's amber reads", () => {
    expect(contrast(light["accent-secondary"]!, light["bg-base"]!)).toBeLessThan(4.5);
    expect(contrast(dark["accent-secondary"]!, dark["bg-base"]!)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("the always-dark scope (R2.9: Tony, JoyStation, Smokify)", () => {
  it("re-declares exactly the OLED values", () => {
    expect(Object.keys(scopedDark).length).toBeGreaterThan(10);
    for (const [name, value] of Object.entries(scopedDark)) expect(value, name).toBe(dark[name]);
  });
});
