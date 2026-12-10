import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/*
 * v2.66.0 (HELP PAGES P-7), R-19: the way there is ONE copy, shared by the Setup Guide and help. The Setup Guide's cue
 * words, and its outline / fade / note styles, are written once in src (tests and stories aside), and SetupGuide draws
 * with the shared pieces.
 */

const SRC = join(__dirname);

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "__snapshots__" || name === "test") continue;
      out.push(...sourceFiles(p));
    } else if (/\.(ts|tsx)$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name)) {
      out.push(p);
    }
  }
  return out;
}

function filesContaining(needle: string): string[] {
  return sourceFiles(SRC)
    .filter((p) => readFileSync(p, "utf8").includes(needle))
    .map((p) => relative(SRC, p));
}

describe("the way there is one copy (R-19)", () => {
  it.each(["Scroll up to see it", "Scroll down to see it"])("the cue '%s' is written once in src", (words) => {
    expect(filesContaining(words)).toEqual(["lib/help-home.ts"]);
    const text = readFileSync(join(SRC, "lib/help-home.ts"), "utf8");
    expect(text.split(words).length - 1).toBe(1);
  });

  it.each([".sg-ring{", ".sg-note{", ".sg-fade{", ".sg-where{"])("the style '%s' is written once in src", (rule) => {
    expect(filesContaining(rule)).toEqual(["components/way-there/way-there-parts.tsx"]);
  });

  it("SetupGuide draws with the shared pieces", () => {
    const sg = readFileSync(join(SRC, "components/setup-guide/SetupGuide.tsx"), "utf8");
    expect(sg).toContain('from "../way-there/way-there-parts"');
    for (const piece of ["<WayThereCue", "<WayThereFade", "<WayThereRing", "<WayThereNote"]) expect(sg).toContain(piece);
  });
});
