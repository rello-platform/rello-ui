import { describe, expect, it } from "vitest";
import * as root from "./index";
import * as client from "./client";

/**
 * Two-entry split (CLAUDE.md § Two-entry split): <HelpBubble> is a React component, so it reaches apps only through
 * `@rello-platform/ui/client`. Its contract (failure codes, words, the screenshot rule, the corner placement) is in the
 * root entry, so an app's relay route can answer with the same codes the bubble reads.
 */
const COMPONENTS = ["HelpBubble"] as const;
const HELPERS = [
  "HELP_BUBBLE_CODES",
  "HELP_BUBBLE_DEFAULT_COPY",
  "HELP_BUBBLE_SEND_TIMEOUT_MS",
  "HELP_BUBBLE_SCREENSHOT_ACCEPT",
  "HELP_BUBBLE_SCREENSHOT_MAX_BYTES",
  "helpBubbleScreenshotProblem",
  "helpBubbleFailure",
  "helpBubbleCornerPlacement",
  "resolveHelpBubbleCopy",
] as const;

describe("Help bubble entry split", () => {
  it.each(COMPONENTS)("%s is exported from the client entry", (name) => {
    expect((client as Record<string, unknown>)[name]).toBeDefined();
  });
  it.each(COMPONENTS)("%s is NOT exported from the root entry", (name) => {
    expect(name in root).toBe(false);
  });
  it.each(HELPERS)("%s is exported from the root entry", (name) => {
    expect((root as Record<string, unknown>)[name]).toBeDefined();
  });
  it.each(HELPERS)("%s is NOT exported from the client entry", (name) => {
    expect(name in client).toBe(false);
  });
  it("the send-intent store and the corner store are exported from neither entry", () => {
    for (const name of ["sendIntentId", "readSendDraft", "clearSendIntent", "reportCornerOccupant", "subscribeCorner"]) {
      expect(name in root).toBe(false);
      expect(name in client).toBe(false);
    }
  });
});
