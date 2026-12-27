import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VideoSlot } from "./VideoSlot";
import main from "./__fixtures__/video-slot-main-a660f29.json";

/*
 * v2.69.0 (R-111): a bundle built before R-111 (no durationSeconds, no chapters) renders as it did on main a660f29
 * (v2.68.0). The fixture is main's own VideoSlot, rendered from its dist. The one intended difference: a ready video's
 * slot now carries id="video" (R-111 point 4: every ready video is the target of /…#video). The coming-soon card is
 * unchanged byte for byte. A ready video is compared as the server writes it: since v3.0.1 the page then changes the
 * track's address to what it has read (VideoSlot.captions.test.tsx). The help stylesheet's text is compared as a placeholder (it has its own tests).
 */

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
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

describe("an older bundle renders as on main", () => {
  it("the coming-soon card: byte for byte", () => {
    const { container } = render(<Slot video={CASES["coming-soon"]} title={main.title} />);
    expect(css(container.innerHTML)).toBe(main.cases["coming-soon"]);
  });
  it.each(["ready-poster-transcript", "ready-bare"] as const)("%s: byte for byte, plus id=\"video\" on the slot and nothing else", (name) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(<Slot video={CASES[name]} title={main.title} />);
    const head = css(container.innerHTML);
    expect(head).toBe(main.cases[name].replace('<figure class="rha-video-ready">', '<figure id="video" class="rha-video-ready">'));
    expect(head).not.toContain("rha-vhead");
    expect(head).not.toContain("rha-vchaps");
    expect(head).not.toContain("data-rello-help-video-css");
    expect(warn).not.toHaveBeenCalled(); // an older bundle has no duration or chapters: a normal state, nothing to report
    expect(error).not.toHaveBeenCalled();
  });
});
