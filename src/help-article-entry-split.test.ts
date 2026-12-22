import { describe, expect, it } from "vitest";
import * as root from "./index";
import * as client from "./client";
import * as help from "./help";

/**
 * Two-entry split (CLAUDE.md § Two-entry split), v2.65.0 (HELP PAGES P-6): the help article pieces are React
 * components, so they reach apps only through `@rello-platform/ui/help` (v3.0.0; `/client` before). Their words, plan reading and link rules are
 * pure, in the root entry (an RSC page can read them). The help types are not re-exported: apps import them from
 * `@rello-platform/help-content` (one source).
 */
const COMPONENTS = ["QuickAnswer", "PlanBadge", "StepScreenshot", "ScreenshotLightbox", "VideoSlot", "GlossaryTerm", "HelpArticle", "HelpUnavailable", "WasThisHelpful"] as const;
const HELPERS = [
  "QUICK_ANSWER_DEFAULT_COPY",
  "PLAN_BADGE_DEFAULT_COPY",
  "STEP_SCREENSHOT_DEFAULT_COPY",
  "VIDEO_SLOT_DEFAULT_COPY",
  "GLOSSARY_TERM_DEFAULT_COPY",
  "WAS_THIS_HELPFUL_NOTE_DEFAULT_COPY",
  "HELP_ARTICLE_DEFAULT_COPY",
  "HELP_UNAVAILABLE_DEFAULT_COPY",
  "HELP_NOTE_MAX_CHARS",
  "resolveHelpCopy",
  "readHelpPlans",
  "helpArticlePlans",
  "helpStepAnchorId",
  "collectHelpSteps",
  "readHelpGoTo",
  "findHelpGlossaryTerm",
  "helpInlineText",
  "safeHelpHref",
  "formatHelpUpdated",
  "helpReadMinutes",
  "helpSupportEmail",
  "helpMarkerBox",
  "helpOrList",
  "helpAndList",
] as const;

describe("Help article entry split", () => {
  it.each(COMPONENTS)("%s is exported from the help entry", (name) => {
    expect((help as Record<string, unknown>)[name]).toBeDefined();
  });
  it.each(COMPONENTS)("%s is NOT exported from the client entry (v3.0.0)", (name) => {
    expect(name in client).toBe(false);
  });
  it.each(COMPONENTS)("%s is NOT exported from the root entry", (name) => {
    expect(name in root).toBe(false);
  });
  it.each(HELPERS)("%s is exported from the root entry", (name) => {
    expect((root as Record<string, unknown>)[name]).toBeDefined();
  });
  it.each(HELPERS)("%s is NOT exported from the client or help entry", (name) => {
    expect(name in client).toBe(false);
    expect(name in help).toBe(false);
  });
  it("the internal pieces (stylesheet, inline and block renderers, the feedback core) are exported from no entry", () => {
    for (const name of ["HELP_ARTICLE_CSS", "HelpStyles", "HelpInlines", "HelpBlocks", "HelpFeedback", "HelpPicture", "numberHelpSteps"]) {
      expect(name in root).toBe(false);
      expect(name in client).toBe(false);
      expect(name in help).toBe(false);
    }
  });
});
