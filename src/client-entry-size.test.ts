// @vitest-environment node
import { transformWithEsbuild } from "vite";
import { describe, expect, it } from "vitest";
import * as client from "../dist/client.js";
import * as help from "../dist/help.js";
import { readDist, sourcesOf } from "./test/built-entry";

/*
 * v3.0.0: dist/client.js is one file, so every page of an app that shows any component carries all of it. The help
 * components took it from 90,058 bytes (v2.63.0, minified and compressed) to 119,607 (v2.69.0) before they moved to
 * their own entry, `@rello-platform/ui/help`. This keeps them out, and keeps the file from growing unseen.
 *
 * If the ceiling refuses your change: first ask whether what you added belongs on every page. If it does, raise the
 * number in the same PR, to just above what the version needs, and say what it bought.
 *
 * v3.6.0: measured in minified bytes, no longer compressed. What gzip makes of a file depends on the machine's zlib
 * (v3.5.0: 93,724 bytes on a Mac, 94,020 on the publish runner), so a check could be green at the push and red at the
 * publish. The minified bytes depend only on the esbuild that `vite` brings (another esbuild gives other numbers: measure
 * with this test). The numbers below v3.6.0 are compressed ones.
 *
 * v3.8.0 (ceiling unchanged): 366,349 → 366,354 minified bytes, one condition more in the room below a page. The line under a
 * guide's title is in the help file, not in this one.
 *
 * v3.7.0 (ceiling 366,400): 366,057 → 366,349 minified bytes. The ceiling goes up for the room at every width (the help
 * button and the small guide button are measured on tablets and computers too) and for the rules that keep both buttons
 * and their room off paper.
 *
 * v3.6.0 (ceiling 366,200): 363,457 (v3.5.0) → 366,057 minified bytes. On a phone the page gets room for the round help
 * button alone, as one sum with the Setup Guide's, and only a page longer than the window gets it, whatever the page is
 * made of: the room itself never changes that answer.
 *
 * v3.2.0 (93,000 → 94,000): 91,974 → 93,996 bytes. The Setup Guide, which is on every page of an app that mounts it,
 * now covers less of it: it looks for words and controls under the blue note and tries other places, holds the words
 * itself when none is clear, gives a phone's page room below its card that doesn't slip away, and asks for the help
 * button to stand to its left on a computer.
 */
const CLIENT_MINIFIED_CEILING = 366_400;

/** Where the help components live. The bubble, the way there and the setup guide are not among them. */
const HELP_DIRS = [
  "glossary-term",
  "help-article",
  "help-center-home",
  "help-search",
  "help-tab",
  "help-unavailable",
  "plan-badge",
  "quick-answer",
  "step-screenshot",
  "video-slot",
  "was-this-helpful",
];
/** Drawn by WayThere (its close button), which stays in the client entry. */
const ALLOWED = ["src/components/help-article/help-icons.tsx"];

const isHelp = (path: string) => HELP_DIRS.some((d) => path.startsWith(`src/components/${d}/`));

describe("the built client entry (dist/client.js)", () => {
  it("exports none of the help entry's components", () => {
    const names = Object.keys(help);
    expect(names).toContain("HelpArticle"); // the instrument sees the help entry
    expect(Object.keys(client)).toContain("HelpBubble"); // and the client entry
    expect(names.filter((n) => n in client)).toEqual([]);
  });

  it("carries no help component's code, exported or pulled in by another component", () => {
    // Control: the same reading of the help file finds them.
    const dirs = new Set(sourcesOf("help.js").filter(isHelp).map((p) => p.split("/")[2]));
    expect([...dirs].sort()).toEqual(HELP_DIRS);
    expect(sourcesOf("client.js").filter((p) => isHelp(p) && !ALLOWED.includes(p))).toEqual([]);
  });

  it(`is at most ${CLIENT_MINIFIED_CEILING.toLocaleString("en-US")} bytes minified`, async () => {
    const { code } = await transformWithEsbuild(readDist("client.js"), "client.js", { minify: true, sourcemap: false });
    const bytes = Buffer.byteLength(code);
    expect(bytes).toBeGreaterThan(200_000); // a truncated or empty file is not a small one
    expect(bytes).toBeLessThanOrEqual(CLIENT_MINIFIED_CEILING);
  });
});

describe("the client directive", () => {
  it.each(["client.js", "help.js"])("dist/%s starts with it", (name) => {
    expect(readDist(name).startsWith('"use client";')).toBe(true);
  });
  it("dist/index.js does not carry it", () => {
    expect(readDist("index.js")).not.toMatch(/^["']use client["']/m);
  });
});
