// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  SETUP_GUIDE_STATE_INITIAL,
  nextSetupStep,
  parseSetupGuideState,
  type SetupGuideState,
  type SetupGuideStep,
} from "./index";

/**
 * A server file (an API route, a Trigger task) imports the Setup Guide's types and helpers from the root entry with
 * no DOM and no React: this file runs in Vitest's node environment, where `window` and `document` do not exist.
 */
describe("Setup Guide helpers in a server file", () => {
  it("runs with no DOM", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
  });

  it("the helpers work from the root entry", () => {
    const saved: SetupGuideState = parseSetupGuideState({ version: 1, started: true, currentStepId: "a", minimized: false, later: [] });
    const steps: SetupGuideStep[] = [
      { id: "a", title: "A", required: true, href: "/a", findPath: [], section: "section:a", coach: { find: "", tip: "", todo: [] }, done: true },
      { id: "b", title: "B", required: true, href: "/b", findPath: [], section: "section:b", coach: { find: "", tip: "", todo: [] }, done: false },
    ];
    expect(nextSetupStep(steps, saved)).toBe("b");
    expect(SETUP_GUIDE_STATE_INITIAL.version).toBe(1);
  });

  it("the helpers' source imports no React and carries no client directive", () => {
    const src = readFileSync(fileURLToPath(new URL("./lib/setup-guide.ts", import.meta.url)), "utf8");
    expect(src).not.toMatch(/from ["']react/);
    expect(src).not.toMatch(/^["']use client["']/m);
    expect(src).not.toMatch(/\b(window|document)\./);
  });
});
