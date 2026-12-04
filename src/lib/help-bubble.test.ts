import { describe, expect, it } from "vitest";
import { PLATFORM_BRAND } from "@rello-platform/slugs";
import {
  HELP_BUBBLE_CODES,
  HELP_BUBBLE_DEFAULT_COPY,
  HELP_BUBBLE_SCREENSHOT_ACCEPT,
  HELP_BUBBLE_SCREENSHOT_MAX_BYTES,
  helpBubbleCornerPlacement,
  helpBubbleFailure,
  helpBubbleScreenshotProblem,
  resolveHelpBubbleCopy,
} from "./help-bubble";

const copy = HELP_BUBBLE_DEFAULT_COPY;
const REST_BOTTOM = "calc(env(safe-area-inset-bottom, 0px) + 16px)";
const REST_RIGHT = "max(16px, calc(env(safe-area-inset-right, 0px) + 16px))";

describe("help-bubble words (scope §5 proposals, as defaults)", () => {
  it("the platform name comes from PLATFORM_BRAND", () => {
    expect(copy.intro).toBe(`Send us a message. ${PLATFORM_BRAND.name} Support will answer you by email.`);
    expect(copy.sent({ ticket: "10", email: "a@b.co" })).toBe(
      `We got your message. Your ticket number is #10. ${PLATFORM_BRAND.name} Support will answer you at a@b.co.`,
    );
  });

  it("an unknown number or email is left out, never shown as a placeholder", () => {
    expect(copy.sent({ ticket: null, email: null })).toBe(`We got your message. ${PLATFORM_BRAND.name} Support will answer you by email.`);
    expect(copy.sent({ ticket: "  ", email: "" })).toBe(`We got your message. ${PLATFORM_BRAND.name} Support will answer you by email.`);
  });

  it("overrides replace only what they name; blank or wrong-typed overrides are ignored", () => {
    const c = resolveHelpBubbleCopy({ title: "Support", intro: "", placeholder: 5 as unknown as string });
    expect(c.title).toBe("Support");
    expect(c.intro).toBe(copy.intro);
    expect(c.placeholder).toBe(copy.placeholder);
    expect(resolveHelpBubbleCopy(null)).toEqual(copy);
  });
});

describe("helpBubbleFailure — every way a send fails is a sentence the person can act on", () => {
  it("the app's own sentence wins", () => {
    expect(helpBubbleFailure({ ok: false, error: "Nope.", code: "REFUSED" }, copy).message).toBe("Nope.");
  });
  it("by code when the app gave no sentence", () => {
    expect(helpBubbleFailure({ ok: false, code: HELP_BUBBLE_CODES.REFUSED }, copy).message).toBe(copy.refused);
    expect(helpBubbleFailure({ ok: false, code: HELP_BUBBLE_CODES.UNAVAILABLE }, copy).message).toBe(copy.unavailable);
    expect(helpBubbleFailure({ ok: false, code: null }, copy).message).toBe(copy.unconfirmed);
    expect(helpBubbleFailure({ ok: false, code: "SOMETHING_NEW" }, copy).message).toBe(copy.unconfirmed);
  });
  it("a throw, an abort or nonsense is unconfirmed: retry is safe", () => {
    for (const r of [new Error("x"), undefined, null, "str", { ok: "yes" }]) {
      expect(helpBubbleFailure(r, copy).message).toBe(copy.unconfirmed);
    }
  });
  it("REQUEST_ID_REUSED clears the intent; SCREENSHOT_REFUSED marks the screenshot", () => {
    expect(helpBubbleFailure({ ok: false, code: HELP_BUBBLE_CODES.REQUEST_ID_REUSED }, copy).clearIntent).toBe(true);
    expect(helpBubbleFailure({ ok: false, code: HELP_BUBBLE_CODES.UNCONFIRMED }, copy).clearIntent).toBe(false);
    expect(helpBubbleFailure({ ok: false, code: HELP_BUBBLE_CODES.SCREENSHOT_REFUSED }, copy).screenshotFailed).toBe(true);
  });
});

describe("helpBubbleScreenshotProblem (moved from Rello chat-screenshot-rules)", () => {
  it("PNG, JPEG, WebP up to 5 MB", () => {
    expect(HELP_BUBBLE_SCREENSHOT_ACCEPT).toBe("image/png,image/jpeg,image/webp");
    expect(HELP_BUBBLE_SCREENSHOT_MAX_BYTES).toBe(5 * 1024 * 1024);
    expect(helpBubbleScreenshotProblem("image/png", 10)).toBeNull();
    expect(helpBubbleScreenshotProblem("image/gif", 10)).toBe(copy.screenshotWrongType);
    expect(helpBubbleScreenshotProblem("image/png", 0)).toBe(copy.screenshotEmpty);
    expect(helpBubbleScreenshotProblem("image/png", Number.NaN)).toBe(copy.screenshotEmpty);
    expect(helpBubbleScreenshotProblem("image/png", HELP_BUBBLE_SCREENSHOT_MAX_BYTES + 1)).toBe(copy.screenshotTooLarge);
  });
});

describe("helpBubbleCornerPlacement — one shared offset with the Setup Guide", () => {
  const vp = { viewportWidth: 1280, viewportHeight: 800 };
  it("nothing in the corner: rest", () => {
    expect(helpBubbleCornerPlacement({ occupant: null, ...vp })).toEqual({ bottom: REST_BOTTOM, right: REST_RIGHT, stack: "rest" });
  });
  it("above an occupant, 12 px clear", () => {
    expect(helpBubbleCornerPlacement({ occupant: { fromBottom: 64, fromRight: 236 }, ...vp })).toEqual({ bottom: "76px", right: REST_RIGHT, stack: "above" });
  });
  it("beside an occupant too tall to clear", () => {
    expect(helpBubbleCornerPlacement({ occupant: { fromBottom: 776, fromRight: 356 }, ...vp })).toEqual({ bottom: REST_BOTTOM, right: "368px", stack: "beside" });
  });
  it("no room above or beside: the highest spot that fits, flagged as overlap", () => {
    expect(helpBubbleCornerPlacement({ occupant: { fromBottom: 776, fromRight: 1270 }, ...vp })).toEqual({ bottom: "728px", right: REST_RIGHT, stack: "overlap" });
  });
  it("the app's offset lifts the rest; the higher of offset and occupant wins", () => {
    expect(helpBubbleCornerPlacement({ occupant: null, bottomOffset: 64, ...vp }).bottom).toBe("calc(env(safe-area-inset-bottom, 0px) + 80px)");
    expect(helpBubbleCornerPlacement({ occupant: { fromBottom: 200, fromRight: 236 }, bottomOffset: 64, ...vp }).bottom).toBe("212px");
  });
  it("bad numbers (NaN, negative, Infinity) are treated as no occupant / no offset", () => {
    expect(helpBubbleCornerPlacement({ occupant: { fromBottom: Number.NaN, fromRight: 10 }, ...vp }).stack).toBe("rest");
    expect(helpBubbleCornerPlacement({ occupant: { fromBottom: -5, fromRight: 10 }, ...vp }).stack).toBe("rest");
    expect(helpBubbleCornerPlacement({ occupant: null, bottomOffset: Number.POSITIVE_INFINITY, ...vp }).bottom).toBe(REST_BOTTOM);
  });
});
