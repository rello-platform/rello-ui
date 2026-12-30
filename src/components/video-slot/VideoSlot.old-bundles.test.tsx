import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VideoSlot } from "./VideoSlot";
import main from "./__fixtures__/video-slot-main-a660f29.json";

/*
 * v2.69.0 (R-111): a bundle built before R-111 (no durationSeconds, no chapters) renders as it did on main a660f29
 * (v2.68.0). The fixture is main's own VideoSlot, rendered from its dist. The one intended difference: a ready video's
 * slot now carries id="video" (R-111 point 4: every ready video is the target of /…#video). The coming-soon card is
 * unchanged byte for byte. A ready video is compared twice: as the server writes it, and in the page after its effects,
 * where since v3.0.1 the track has no address while the page reads the caption file (VideoSlot.captions.test.tsx); that
 * one attribute is taken out of what is expected, never out of what was drawn. Since v3.1.0 the film stands on a stage
 * with the caption strip under it (VideoSlot.strip.test.tsx): `withoutStrip` takes out what that added, each piece once,
 * and what is left is compared. The help stylesheet's text is compared as a placeholder (it has its own tests).
 */

beforeEach(() => {
  vi.stubGlobal("fetch", () => new Promise(() => undefined)); // the caption file is still being read
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const TRANSCRIPT = [
  { t: "p", c: [{ t: "text", v: "First, open your account menu." }] },
  { t: "steps", items: [{ title: "Open Signature", body: [{ t: "p", c: [{ t: "text", v: "Click your name, then Email Signature." }] }] }] },
];
const CASES: Record<keyof typeof main.cases, unknown> = {
  "coming-soon": { status: "coming-soon" },
  "ready-poster-transcript": { status: "ready", src: "https://help.example/v.mp4", captions: "https://help.example/v.vtt", poster: "https://help.example/v.webp", transcript: TRANSCRIPT },
  "ready-bare": { status: "ready", src: "https://help.example/v.mp4", captions: "https://help.example/v.vtt", transcript: [] },
};
const Slot = VideoSlot as unknown as React.FC<{ video: unknown; title: string }>;
const css = (html: string) => html.replace(/(<style data-rello-help-css="">)[\s\S]*?(<\/style>)/g, "$1[HELP_ARTICLE_CSS]$2");

const withoutStrip = (container: ParentNode) => {
  const one = (selector: string) => {
    expect(container.querySelectorAll(selector)).toHaveLength(1);
    return container.querySelector(selector)!;
  };
  one("style[data-rello-help-strip-css]").remove();
  one("figure > noscript").remove();
  one(".rha-vstage > .rha-vbar").remove();
  const stage = one("figure > .rha-vstage");
  stage.replaceWith(...stage.childNodes);
  expect(one("video").getAttribute("playsinline")).toBe("");
  one("video").removeAttribute("playsinline");
};

describe("an older bundle renders as on main", () => {
  it("the coming-soon card: byte for byte", () => {
    const { container } = render(<Slot video={CASES["coming-soon"]} title={main.title} />);
    expect(css(container.innerHTML)).toBe(main.cases["coming-soon"]);
  });
  const TRACK_SRC = ' src="https://help.example/v.vtt"';
  const onServer = (slot: React.ReactElement) => {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(slot);
    return container;
  };
  it.each([
    ["ready-poster-transcript", "in the page"],
    ["ready-bare", "in the page"],
    ["ready-poster-transcript", "on the server"],
    ["ready-bare", "on the server"],
  ] as const)("%s, %s: byte for byte, plus id=\"video\" on the slot, the caption strip and nothing else", (name, where) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const slot = <Slot video={CASES[name]} title={main.title} />;
    const drawn = where === "in the page" ? render(slot).container.cloneNode(true) as HTMLElement : onServer(slot);
    withoutStrip(drawn);
    const head = css(drawn.innerHTML);
    const expected = main.cases[name].replace('<figure class="rha-video-ready">', '<figure id="video" class="rha-video-ready">');
    expect(expected.split(TRACK_SRC)).toHaveLength(2); // the track's address, once
    expect(head).toBe(where === "in the page" ? expected.replace(TRACK_SRC, "") : expected);
    expect(head).not.toContain("rha-vhead");
    expect(head).not.toContain("rha-vchaps");
    expect(head).not.toContain("data-rello-help-video-css");
    expect(warn).not.toHaveBeenCalled(); // an older bundle has no duration or chapters: a normal state, nothing to report
    expect(error).not.toHaveBeenCalled();
  });
});
