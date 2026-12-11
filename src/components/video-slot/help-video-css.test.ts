import { describe, expect, it } from "vitest";
import { HELP_VIDEO_PLAYER_CSS } from "../help-article/help-styles";

/* v2.69.0 (R-111 point 4): the player sheet keeps the platform's CSS rules. */
describe("the video player's sheet", () => {
  it("every var(--x) carries a fallback", () => {
    const vars = HELP_VIDEO_PLAYER_CSS.match(/var\(--[^,)]+[,)]/g) ?? [];
    expect(vars.length).toBeGreaterThan(5);
    expect(vars.filter((v) => v.endsWith(")"))).toEqual([]);
  });
  it("no typed colour outside a fallback", () => {
    const outside = HELP_VIDEO_PLAYER_CSS.replace(/var\(--[^,]+,\s*[^()]*(?:\([^()]*\))?[^()]*\)/g, "").match(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g);
    expect(outside).toBeNull();
  });
  it("a chapter button is at least 44 px tall and shows a focus ring; so does the video", () => {
    expect(HELP_VIDEO_PLAYER_CSS).toMatch(/\.rha-vchap\{[^}]*min-height:44px/);
    expect(HELP_VIDEO_PLAYER_CSS).toMatch(/\.rha-vchap:focus-visible,\.rha-video-ready video:focus-visible\{outline:2px solid/);
  });
});
