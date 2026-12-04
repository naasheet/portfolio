import { describe, expect, it } from "vitest";
import { projects } from "@/content/projects";
import { skillAreas } from "@/content/skills";
import { buildIndex, search } from "../spotlightIndex";

const index = buildIndex();

describe("Spotlight (R2.3)", () => {
  it("indexes every project, the apps, the pages, skills and commands", () => {
    const kinds = new Set(index.map((h) => h.kind));
    expect([...kinds].sort()).toEqual([
      "app",
      "command",
      "page",
      "project",
      "skill",
    ]);
    expect(index.filter((h) => h.kind === "project")).toHaveLength(
      projects.length,
    );
    expect(index.some((h) => h.kind === "page" && h.route === "/music")).toBe(
      true,
    );
    const skills = new Set(
      skillAreas.flatMap((a) => a.skills.map((s) => s.name.toLowerCase())),
    );
    expect(index.filter((h) => h.kind === "skill")).toHaveLength(skills.size);
  });

  it("an empty query finds nothing", () => {
    expect(search(index, "   ")).toEqual([]);
  });

  it("ranks a title prefix first, and projects before other kinds on a tie", () => {
    const first = projects[0];
    if (!first) return;
    const hits = search(index, first.title.slice(0, 3));
    expect(hits[0]?.title).toBe(first.title);
  });

  it("finds a terminal command by name, and pages by their route", () => {
    expect(search(index, "whoami")[0]).toMatchObject({
      kind: "command",
      title: "whoami",
    });
    expect(
      search(index, "/contact").some(
        (h) => h.kind === "page" && h.route === "/contact",
      ),
    ).toBe(true);
  });

  it("matches word starts inside titles", () => {
    expect(
      search(index, "analyzer").some((h) => h.title === "Eco Waste Analyzer"),
    ).toBe(true);
  });

  it("caps the list", () => {
    expect(search(index, "e", 5).length).toBeLessThanOrEqual(5);
  });
});
