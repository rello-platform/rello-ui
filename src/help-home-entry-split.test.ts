import { describe, expect, it } from "vitest";
import * as root from "./index";
import * as client from "./client";

/*
 * Two-entry split (CLAUDE.md § Two-entry split), v2.66.0 (HELP PAGES P-7): the home, search, Help tab and way-there
 * components reach apps only through `@rello-platform/ui/client`; their words, the event-id minting and the search
 * helpers are pure, in the root entry.
 */
const COMPONENTS = ["HelpSearch", "HelpCenterHome", "HelpTab", "WayThere"] as const;
const HELPERS = [
  "HELP_SEARCH_DEFAULT_COPY",
  "HELP_CENTER_HOME_DEFAULT_COPY",
  "HELP_TAB_DEFAULT_COPY",
  "WAY_THERE_DEFAULT_COPY",
  "HELP_CLIENT_EVENT_ID_PATTERN",
  "HELP_SEARCH_MIN_CHARS",
  "mintHelpClientEventId",
  "helpSearchCanRun",
  "helpSearchQueryKey",
  "helpSearchReason",
  "helpHighlight",
  "readHelpHits",
  "helpSha7",
  "helpAgeMinutes",
  "formatHelpShortDate",
  "helpRecentArticles",
  "helpPopularArticles",
] as const;

describe("Help home entry split", () => {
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
  it("the internal pieces (the shared way-there parts, the home stylesheet) are exported from neither entry", () => {
    for (const name of ["WayThereCue", "WayThereFade", "WayThereRing", "WayThereNote", "findGuideEl", "HELP_HOME_CSS", "HelpHomeStyles", "WAY_THERE_OVERLAY_CSS"]) {
      expect(name in root).toBe(false);
      expect(name in client).toBe(false);
    }
  });
});
