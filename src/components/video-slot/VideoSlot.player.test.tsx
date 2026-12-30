import * as React from "react";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VideoSlot } from "./VideoSlot";

/*
 * v2.69.0 (HELP PAGES R-111 point 4): the player's anchor, running time and chapters.
 * jsdom keeps a <video>'s currentTime as set (readyState 0) but cannot focus a <video> and has no scrollIntoView, so
 * focus is read as a call to the video's focus() here and as document.activeElement in a real browser (Chrome and
 * WebKit, the KA report's browser run).
 */

const TITLE = "Get started with Signature";
const BASE = { status: "ready" as const, src: "https://help.example/v.mp4", captions: "https://help.example/v.vtt", transcript: [] };
const THREE = [
  { id: "open-signature", title: "Open Signature", startSeconds: 0 },
  { id: "copy-and-send-the-code", title: "Copy and send the code", startSeconds: 42 },
  { id: "check-it-works", title: "Check it works", startSeconds: 118 },
];
const FULL = { ...BASE, durationSeconds: 161, chapters: THREE };

// The new fields reach the component the way a newer bundle carries them; typed loosely so this file also compiles
// (and runs red) against a VideoSlot that does not know them yet.
const Slot = VideoSlot as unknown as React.FC<{ video: unknown; title: string; copy?: Record<string, unknown> }>;

let scrolled: Element[] = [];
let focused: Element[] = [];
beforeEach(() => {
  scrolled = [];
  focused = [];
  // The page reads the caption file itself (VideoSlot.captions.test.tsx); here no host answers.
  vi.stubGlobal("fetch", () => new Promise(() => undefined));
  Element.prototype.scrollIntoView = function (this: Element) {
    scrolled.push(this);
  };
  vi.spyOn(HTMLMediaElement.prototype, "focus").mockImplementation(function (this: HTMLMediaElement) {
    focused.push(this);
  });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
  window.history.replaceState(null, "", "/");
});

const videoOf = (c: HTMLElement) => c.querySelector("video") as HTMLVideoElement;

describe("the anchor: #video lands on the player", () => {
  it("a ready video's slot carries id=\"video\"", () => {
    const { container } = render(<Slot video={FULL} title={TITLE} />);
    const root = container.firstElementChild!;
    expect(root.tagName).toBe("FIGURE");
    expect(root.id).toBe("video");
    expect(root.contains(videoOf(container))).toBe(true);
  });
  it("an older bundle's ready video carries it too (Growth's Watch button links every ready video)", () => {
    const { container } = render(<Slot video={BASE} title={TITLE} />);
    expect(container.querySelector("figure")!.id).toBe("video");
  });
});

describe("the running time", () => {
  it("2:41 beside the title, with spoken words for screen readers and a machine-readable duration", () => {
    const { container } = render(<Slot video={FULL} title={TITLE} />);
    const head = container.querySelector(".rha-vhead")!;
    expect(head).not.toBeNull();
    expect(head.querySelector("b")).toHaveTextContent("Video walk-through");
    const time = head.querySelector("time")!;
    expect(time).toHaveAttribute("datetime", "PT161S");
    expect(time.querySelector('[aria-hidden="true"]')).toHaveTextContent(/^2:41$/);
    expect(time.querySelector(".rha-sr")).toHaveTextContent("Running time: 2 minutes 41 seconds");
    // above the video
    expect(head.compareDocumentPosition(videoOf(container)) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it("over an hour → h:mm:ss", () => {
    const { container } = render(<Slot video={{ ...BASE, durationSeconds: 3725 }} title={TITLE} />);
    expect(container.querySelector(".rha-vhead time")).toHaveTextContent("1:02:05");
  });
  it.each<[string, unknown]>([
    ["zero", 0],
    ["negative", -3],
    ["NaN", Number.NaN],
    ["Infinity", Number.POSITIVE_INFINITY],
    ["null", null],
    ["not whole", 160.5],
    ["text", "161"],
  ])("%s (invalid) → no time shown (never 0:00), the video still plays, logged once as an error with the article title", (_name, durationSeconds) => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const video = { ...BASE, durationSeconds };
    const { container, rerender } = render(<Slot video={video} title={TITLE} />);
    rerender(<Slot video={{ ...video }} title={TITLE} />);
    expect(container.querySelector(".rha-vhead")).toBeNull();
    expect(container.querySelector("time")).toBeNull();
    expect(container.textContent).not.toContain("0:00");
    expect(videoOf(container)).not.toBeNull();
    const calls = err.mock.calls.filter((c) => String(c[0]).includes("durationSeconds"));
    expect(calls).toHaveLength(1);
    expect(String(calls[0]![0])).toContain("not a whole number");
    expect(calls[0]![1]).toMatchObject({ title: TITLE });
    expect(warn).not.toHaveBeenCalled();
  });

  // R-4 / HA-1060: absent and invalid keep separate outcomes, and only invalid is reported. Every video built before R-111
  // has no durationSeconds and no chapters; that is a normal state, not a problem to log.
  it("an older ready video (no durationSeconds, no chapters) renders with nothing logged, even across a re-render", () => {
    const spies = (["error", "warn", "log", "info", "debug"] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => undefined));
    const { container, rerender } = render(<Slot video={{ ...BASE }} title={TITLE} />);
    rerender(<Slot video={{ ...BASE }} title={TITLE} />);
    expect(container.querySelector("figure")!.id).toBe("video");
    expect(videoOf(container)).not.toBeNull();
    expect(container.querySelector(".rha-vhead")).toBeNull();
    expect(container.querySelector("time")).toBeNull();
    expect(container.querySelector("nav")).toBeNull();
    expect(container.textContent).not.toContain("0:00");
    for (const spy of spies) expect(spy).not.toHaveBeenCalled();
  });
});

describe("the chapters", () => {
  it("a list of buttons under the video, each with id video-<chapter id>, its start and its title", () => {
    const { container } = render(<Slot video={FULL} title={TITLE} />);
    const nav = screen.getByRole("navigation", { name: "Chapters" });
    const buttons = [...nav.querySelectorAll("button")];
    expect(buttons.map((b) => b.id)).toEqual(["video-open-signature", "video-copy-and-send-the-code", "video-check-it-works"]);
    expect(buttons.map((b) => b.textContent)).toEqual(["0:00Open Signature", "0:42Copy and send the code", "1:58Check it works"]);
    expect(buttons.every((b) => b.getAttribute("type") === "button")).toBe(true);
    expect(screen.getByRole("button", { name: "Go to Copy and send the code, at 0:42 in the video" })).toBe(buttons[1]);
    expect(videoOf(container).compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("a button moves the video to the chapter's start and puts focus on the video, without playing it", () => {
    const { container } = render(<Slot video={FULL} title={TITLE} />);
    const video = videoOf(container);
    fireEvent.click(screen.getByRole("button", { name: /Copy and send the code/ }));
    expect(video.currentTime).toBe(42);
    expect(focused).toEqual([video]);
    fireEvent.click(screen.getByRole("button", { name: /Check it works/ }));
    expect(video.currentTime).toBe(118);
    fireEvent.click(screen.getByRole("button", { name: /Open Signature/ }));
    expect(video.currentTime).toBe(0);
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  });

  it("the words are the app's to set (VideoSlotCopy)", () => {
    render(
      <Slot
        video={FULL}
        title={TITLE}
        copy={{ readyTitle: "Watch", chapters: "Parts", chapterLabel: (t: string, at: string) => `${at} — ${t}`, runningTimeLabel: (s: number) => `${s} seconds long` }}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Parts" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "0:42 — Copy and send the code" })).toBeInTheDocument();
    expect(document.querySelector(".rha-vhead b")).toHaveTextContent("Watch");
    expect(document.querySelector(".rha-vhead .rha-sr")).toHaveTextContent("161 seconds long");
  });

  it("an empty list → no chapter list and nothing logged (a video with no chapters)", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { container } = render(<Slot video={{ ...FULL, chapters: [] }} title={TITLE} />);
    expect(container.querySelector("nav")).toBeNull();
    expect(container.querySelector(".rha-vhead time")).toHaveTextContent("2:41");
    expect(err).not.toHaveBeenCalled();
  });

  it("no chapters field (an older bundle) → no chapter list and no chapter log (absent is not invalid)", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { container } = render(<Slot video={{ ...BASE, durationSeconds: 161 }} title={TITLE} />);
    expect(container.querySelector("nav")).toBeNull();
    expect(err.mock.calls.filter((c) => String(c[0]).includes("chapters"))).toHaveLength(0);
  });

  it.each<[string, unknown]>([
    ["unordered", [THREE[0], THREE[2], THREE[1]]],
    ["a duplicate id", [THREE[0], { ...THREE[1], id: "open-signature" }]],
    ["a start past the end", [THREE[0], { ...THREE[1], startSeconds: 200 }]],
    ["a start given as text", [THREE[0], { ...THREE[1], startSeconds: "42" }]],
    ["a first start other than 0", [{ ...THREE[0], startSeconds: 3 }, THREE[1]]],
    ["not a list", "open-signature"],
  ])("%s → the chapter list is dropped, the video and its time stay, logged once (invalid, not empty)", (_name, chapters) => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    Object.defineProperty(document, "fullscreenEnabled", { configurable: true, value: true });
    Object.defineProperty(Element.prototype, "requestFullscreen", { configurable: true, value: () => Promise.resolve() });
    const { container, rerender } = render(<Slot video={{ ...FULL, chapters }} title={TITLE} />);
    rerender(<Slot video={{ ...FULL, chapters }} title={TITLE} />);
    delete (document as unknown as Record<string, unknown>).fullscreenEnabled;
    delete (Element.prototype as unknown as Record<string, unknown>).requestFullscreen;
    expect(container.querySelector("nav")).toBeNull();
    expect(container.querySelectorAll(".rha-vchap")).toHaveLength(0);
    // Nothing on the slot can be pressed but the strip's own two (HA-2310).
    expect([...container.querySelectorAll("button, a, [role=button], [role=link]")].map((b) => b.textContent)).toEqual(["Captions on", "Full screen"]);
    expect(videoOf(container)).not.toBeNull();
    expect(container.querySelector(".rha-vhead time")).toHaveTextContent("2:41");
    const logs = err.mock.calls.filter((c) => String(c[0]).includes("chapters break the contract"));
    expect(logs).toHaveLength(1);
    expect(logs[0]![1]).toMatchObject({ title: TITLE });
  });
});

describe("a chapter in the address", () => {
  it("#video-<chapter id> on load → the video scrolled into view, at that chapter, not playing", () => {
    window.history.replaceState(null, "", "/dashboard/help/get-started-with-signature#video-copy-and-send-the-code");
    const { container } = render(<Slot video={FULL} title={TITLE} />);
    const video = videoOf(container);
    expect(video.currentTime).toBe(42);
    expect(scrolled).toContain(container.querySelector("figure"));
    expect(focused).toEqual([]);
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  });
  it("a hash that changes after load does the same", () => {
    const { container } = render(<Slot video={FULL} title={TITLE} />);
    act(() => {
      window.history.replaceState(null, "", "#video-check-it-works");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(videoOf(container).currentTime).toBe(118);
  });
  it("an unknown chapter → lands on the video (scrolled into view), at the start", () => {
    window.history.replaceState(null, "", "/dashboard/help/x#video-no-such-chapter");
    const { container } = render(<Slot video={FULL} title={TITLE} />);
    expect(scrolled).toEqual([container.querySelector("figure")]);
    expect(videoOf(container).currentTime).toBe(0);
  });
  it("#video on load → the video scrolled into view, at the start (even where the browser does not jump to it)", () => {
    window.history.replaceState(null, "", "/dashboard/help/x#video");
    const { container } = render(<Slot video={FULL} title={TITLE} />);
    expect(scrolled).toEqual([container.querySelector("figure")]);
    expect(videoOf(container).currentTime).toBe(0);
  });
  // HA-1061: the slot's fallback (`#video`, `#video-<unknown>`) brings the slot into view at 0 every time, also after an
  // earlier seek. It never plays.
  const goTo = (hash: string) =>
    act(() => {
      window.history.replaceState(null, "", hash);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
  describe.each<[string, string]>([
    ["#video", "#video"],
    ["an unknown #video-<id>", "#video-no-such-chapter"],
  ])("%s after an earlier seek", (_name, fallbackHash) => {
    it("returns the video to 0, scrolls the slot into view, does not focus and never plays", () => {
      const { container } = render(<Slot video={FULL} title={TITLE} />);
      const video = videoOf(container);
      fireEvent.click(screen.getByRole("button", { name: /Copy and send the code/ }));
      expect(video.currentTime).toBe(42);
      focused = [];
      scrolled = [];
      goTo(fallbackHash);
      expect(video.currentTime).toBe(0);
      expect(scrolled).toEqual([container.querySelector("figure")]);
      expect(focused).toEqual([]);
      expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    });
    it("does so every time: chapter, back to the slot, chapter, back to the slot", () => {
      const { container } = render(<Slot video={FULL} title={TITLE} />);
      const video = videoOf(container);
      goTo("#video-check-it-works");
      expect(video.currentTime).toBe(118);
      goTo(fallbackHash);
      expect(video.currentTime).toBe(0);
      goTo("#video-copy-and-send-the-code");
      expect(video.currentTime).toBe(42);
      goTo(fallbackHash);
      expect(video.currentTime).toBe(0);
      expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    });
    it("while the metadata is still pending, the video ends at 0 once it loads (a stale chapter start is not applied)", () => {
      const { container } = render(<Slot video={FULL} title={TITLE} />);
      const video = videoOf(container);
      expect(video.readyState).toBe(0); // preload="none": nothing loaded yet
      fireEvent.click(screen.getByRole("button", { name: /Check it works/ }));
      goTo(fallbackHash);
      // an engine that drops a seek made before loading puts the video somewhere else; loading must leave it at 0
      video.currentTime = 30;
      fireEvent(video, new Event("loadedmetadata"));
      expect(video.currentTime).toBe(0);
      expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    });
    it("with the metadata already loaded it seeks to 0 at once and leaves nothing pending", () => {
      const { container } = render(<Slot video={FULL} title={TITLE} />);
      const video = videoOf(container);
      Object.defineProperty(video, "readyState", { configurable: true, value: 4 });
      fireEvent.click(screen.getByRole("button", { name: /Check it works/ }));
      expect(video.currentTime).toBe(118);
      goTo(fallbackHash);
      expect(video.currentTime).toBe(0);
      video.currentTime = 30; // a later load event has nothing pending to apply
      fireEvent(video, new Event("loadedmetadata"));
      expect(video.currentTime).toBe(30);
      expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    });
  });
  it("#video and an unknown #video-<id> on load never play either", () => {
    for (const hash of ["#video", "#video-no-such-chapter"]) {
      window.history.replaceState(null, "", `/dashboard/help/x${hash}`);
      const { container, unmount } = render(<Slot video={FULL} title={TITLE} />);
      expect(videoOf(container).currentTime).toBe(0);
      expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
      unmount();
    }
  });
  it("a hash for something else on the page is left alone", () => {
    window.history.replaceState(null, "", "/dashboard/help/x#step-2");
    const { container } = render(<Slot video={FULL} title={TITLE} />);
    expect(scrolled).toEqual([]);
    expect(videoOf(container).currentTime).toBe(0);
  });
});

describe("without the page's script (server render)", () => {
  it("the time is text and the chapters are links to their own anchors", () => {
    const html = renderToString(<Slot video={FULL} title={TITLE} />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector("figure")!.id).toBe("video");
    expect(doc.querySelector(".rha-vhead time")!.textContent).toContain("2:41");
    const links = [...doc.querySelectorAll("nav a")];
    expect(links.map((a) => [a.id, a.getAttribute("href"), a.textContent])).toEqual([
      ["video-open-signature", "#video-open-signature", "0:00Open Signature"],
      ["video-copy-and-send-the-code", "#video-copy-and-send-the-code", "0:42Copy and send the code"],
      ["video-check-it-works", "#video-check-it-works", "1:58Check it works"],
    ]);
    expect(doc.querySelectorAll("nav button")).toHaveLength(0);
  });
});
