import { describe, expect, it } from "vitest";
import * as root from "./index";
import * as client from "./client";

/**
 * Two-entry split (CLAUDE.md § Two-entry split): <SetupGuide> and <SetupGuideLayout> are React components, so they
 * reach consumers only through `@rello-platform/ui/client`. The data contract (types + pure helpers) is in the root
 * entry, so a spoke's API route can parse the saved state with the same rules.
 */
const COMPONENTS = ["SetupGuide", "SetupGuideLayout"] as const;
const HELPERS = ["SETUP_GUIDE_STATE_INITIAL", "parseSetupGuideState", "nextSetupStep"] as const;

describe("Setup Guide entry split", () => {
  it.each(COMPONENTS)("%s is exported from the client entry", (name) => {
    expect((client as Record<string, unknown>)[name]).toBeDefined();
  });

  it.each(COMPONENTS)("%s is NOT exported from the root entry", (name) => {
    expect(name in root).toBe(false);
  });

  it.each(HELPERS)("%s is exported from the root entry", (name) => {
    expect((root as Record<string, unknown>)[name]).toBeDefined();
  });

  it.each(HELPERS)("%s is NOT exported from the client entry (no client-reference proxy for a pure helper)", (name) => {
    expect(name in client).toBe(false);
  });

  it("the internal step filter is exported from neither entry", () => {
    expect("validSetupSteps" in root).toBe(false);
    expect("validSetupSteps" in client).toBe(false);
  });
});
