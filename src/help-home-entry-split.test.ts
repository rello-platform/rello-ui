import { describe, expect, it } from "vitest";
import * as root from "./index";
import * as client from "./client";
import * as help from "./help";

/*
 * Two-entry split (CLAUDE.md § Two-entry split), v2.66.0 (HELP PAGES P-7): the home, search and Help tab reach apps only
 * through `@rello-platform/ui/help` (v3.0.0; `/client` before), WayThere through `@rello-platform/ui/client`; their words, the event-id minting and the search
 * helpers are pure, in the root entry.
 */
const HELP_COMPONENTS = ["HelpSearch", "HelpCenterHome", "HelpTab"] as const;
const CLIENT_COMPONENTS = ["WayThere"] as const;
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
  it.each(HELP_COMPONENTS)("%s is exported from the help entry, not the client entry (v3.0.0)", (name) => {
    expect((help as Record<string, unknown>)[name]).toBeDefined();
    expect(name in client).toBe(false);
  });
  it.each(CLIENT_COMPONENTS)("%s is exported from the client entry, not the help entry", (name) => {
    expect((client as Record<string, unknown>)[name]).toBeDefined();
    expect(name in help).toBe(false);
  });
  it.each([...HELP_COMPONENTS, ...CLIENT_COMPONENTS])("%s is NOT exported from the root entry", (name) => {
    expect(name in root).toBe(false);
  });
  it.each(HELPERS)("%s is exported from the root entry", (name) => {
    expect((root as Record<string, unknown>)[name]).toBeDefined();
  });
  it.each(HELPERS)("%s is NOT exported from the client or help entry", (name) => {
    expect(name in client).toBe(false);
    expect(name in help).toBe(false);
  });
  it("the internal pieces (the shared way-there parts, the home stylesheet) are exported from no entry", () => {
    for (const name of ["WayThereCue", "WayThereFade", "WayThereRing", "WayThereNote", "findGuideEl", "HELP_HOME_CSS", "HelpHomeStyles", "WAY_THERE_OVERLAY_CSS"]) {
      expect(name in root).toBe(false);
      expect(name in client).toBe(false);
      expect(name in help).toBe(false);
    }
  });
});
