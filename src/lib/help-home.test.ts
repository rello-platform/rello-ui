import { afterEach, describe, expect, it, vi } from "vitest";
import {
  HELP_CENTER_HOME_DEFAULT_COPY,
  HELP_CLIENT_EVENT_ID_PATTERN,
  formatHelpShortDate,
  helpAgeMinutes,
  helpHighlight,
  helpPopularArticles,
  helpRecentArticles,
  helpSearchCanRun,
  helpSearchQueryKey,
  helpSearchReason,
  helpSha7,
  mintHelpClientEventId,
} from "./help-home";
import { HOME_ARTICLES } from "../test/help-home-fixture";

/* v2.66.0 (HELP PAGES P-7): the pure contract of the home, search, Help tab and way there. */

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("clientEventId (R-34): ^[A-Za-z0-9_-]{8,100}$, minted per event", () => {
  it("the pattern is the one apps accept (PFP U-6)", () => {
    expect(HELP_CLIENT_EVENT_ID_PATTERN.source).toBe("^[A-Za-z0-9_-]{8,100}$");
  });

  it("with crypto.randomUUID: a UUID with its dashes kept; 200 mints, 200 distinct, all matching", () => {
    const ids = Array.from({ length: 200 }, () => mintHelpClientEventId());
    for (const id of ids) {
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
      expect(id).toMatch(HELP_CLIENT_EVENT_ID_PATTERN);
    }
    expect(new Set(ids).size).toBe(200);
  });

  it("without randomUUID (older Safari): 32 hex characters from getRandomValues", () => {
    const real = globalThis.crypto;
    vi.stubGlobal("crypto", { getRandomValues: (a: Uint8Array) => real.getRandomValues(a) });
    const id = mintHelpClientEventId();
    expect(id).toMatch(/^[0-9a-f]{32}$/);
    expect(id).toMatch(HELP_CLIENT_EVENT_ID_PATTERN);
  });

  it("without Web Crypto at all: still 8–100 letters and digits", () => {
    vi.stubGlobal("crypto", undefined);
    const ids = Array.from({ length: 50 }, () => mintHelpClientEventId());
    for (const id of ids) expect(id).toMatch(HELP_CLIENT_EVENT_ID_PATTERN);
    expect(new Set(ids).size).toBe(50);
  });

  it("a randomUUID that throws falls back, logged", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const real = globalThis.crypto;
    vi.stubGlobal("crypto", {
      randomUUID: () => {
        throw new Error("insecure context");
      },
      getRandomValues: (a: Uint8Array) => real.getRandomValues(a),
    });
    expect(mintHelpClientEventId()).toMatch(/^[0-9a-f]{32}$/);
    expect(warn).toHaveBeenCalled();
  });
});

describe("search helpers", () => {
  it("2 characters or more can be searched (one emoji is one character)", () => {
    expect(helpSearchCanRun("a")).toBe(false);
    expect(helpSearchCanRun("  b  ")).toBe(false);
    expect(helpSearchCanRun("😀")).toBe(false);
    expect(helpSearchCanRun("ab")).toBe(true);
    expect(helpSearchCanRun(null)).toBe(false);
  });

  it("the query key is trimmed, lowercased and at most 100 characters (HelpSearchMissEvent.query)", () => {
    expect(helpSearchQueryKey("  Website RATES ")).toBe("website rates");
    expect(helpSearchQueryKey("x".repeat(150))).toHaveLength(100);
    expect(helpSearchQueryKey(42)).toBe("");
  });

  it("the reason is read from help-content's result; a plain array is 'unknown', never 'no-match'", () => {
    expect(helpSearchReason(Object.assign([], { reason: "no-match" }))).toBe("no-match");
    expect(helpSearchReason(Object.assign([], { reason: "too-short" }))).toBe("too-short");
    expect(helpSearchReason([])).toBe("unknown");
    expect(helpSearchReason(Object.assign([], { reason: "weird" }))).toBe("unknown");
  });

  it("matched words are marked, whole words only, case-insensitively", () => {
    expect(helpHighlight("Put your rates on your website", ["website", "rates"])).toEqual([
      { text: "Put your ", mark: false },
      { text: "rates", mark: true },
      { text: " on your ", mark: false },
      { text: "website", mark: true },
    ]);
    expect(helpHighlight("Pirates", ["rates"])).toEqual([{ text: "Pirates", mark: false }]);
    expect(helpHighlight("Turn on your lenders", [])).toEqual([{ text: "Turn on your lenders", mark: false }]);
  });
});

describe("home helpers", () => {
  it("sha7 of a commit; anything else is null", () => {
    expect(helpSha7("1D0E9F010EDDA0609EF36210EDE6B4BFE286D40C")).toBe("1d0e9f0");
    expect(helpSha7("main")).toBeNull();
    expect(helpSha7(undefined)).toBeNull();
  });

  it("the footer's age words", () => {
    const now = Date.parse("2026-12-10T15:00:00Z");
    const age = (iso: string) => HELP_CENTER_HOME_DEFAULT_COPY.age(helpAgeMinutes(iso, now)!);
    expect(age("2026-12-10T14:59:40Z")).toBe("just now");
    expect(age("2026-12-10T14:59:00Z")).toBe("1 minute ago");
    expect(age("2026-12-10T14:15:00Z")).toBe("45 minutes ago");
    expect(age("2026-12-10T12:00:00Z")).toBe("3 hours ago");
    expect(age("2026-12-07T15:00:00Z")).toBe("3 days ago");
    expect(helpAgeMinutes("not a date", now)).toBeNull();
    expect(helpAgeMinutes("2026-12-11T00:00:00Z", now)).toBe(0); // a clock ahead never reads as negative
  });

  it("M1's short date", () => {
    expect(formatHelpShortDate("2026-12-09T23:11:57.000Z")).toBe("Dec 9");
    expect(formatHelpShortDate("")).toBeNull();
  });

  it("Recently updated: the newest 5", () => {
    expect(helpRecentArticles(HOME_ARTICLES).map((a) => a.slug)).toEqual([
      "put-your-rates-on-your-website",
      "turn-on-your-lenders",
      "create-your-signature",
      "set-the-sample-borrower",
      "get-started-with-rates",
    ]);
  });

  it("Popular this week (R-13): the stats' order, known slugs only; not a list → null, never an invented one", () => {
    expect(helpPopularArticles(["change-your-plan", "gone", "turn-on-your-lenders"], HOME_ARTICLES)!.map((a) => a.slug)).toEqual([
      "change-your-plan",
      "turn-on-your-lenders",
    ]);
    expect(helpPopularArticles(null, HOME_ARTICLES)).toBeNull();
    expect(helpPopularArticles(undefined, HOME_ARTICLES)).toBeNull();
    expect(helpPopularArticles("nope", HOME_ARTICLES)).toBeNull();
    expect(helpPopularArticles(["gone"], HOME_ARTICLES)).toEqual([]);
  });
});
