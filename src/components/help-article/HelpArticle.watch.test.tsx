import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HelpArticle, type HelpArticleProps } from "./HelpArticle";
import { HELP_ARTICLE_CSS } from "./help-styles";
import { VideoSlot } from "../video-slot/VideoSlot";
import type { HelpSlotVideo } from "../../lib/help-article";
import { FIXTURE_ARTICLE, FIXTURE_GLOSSARY, FIXTURE_PLANS, withPictures } from "../../test/help-article-fixture";

/*
 * v3.8.0 (HELP PAGES 638, R-242): "Watch the video instead (1:34)" beside a guide's reading time. One press brings the
 * video into view and starts it, inside the press itself. jsdom plays nothing and lays nothing out: here is what the page
 * asks of the browser; that the film then moves was seen in Chromium and WebKit.
 */

const HOST = "https://help.example/";
const READY = { status: "ready", src: `${HOST}today.mp4`, captions: `${HOST}c.vtt`, poster: `${HOST}today.webp`, transcript: [], durationSeconds: 94 };
const PHONE = { src: `${HOST}phone.mp4`, poster: `${HOST}phone.webp`, width: 720, height: 1280 };
const CHAPTERS = [
  { id: "open-it", title: "Open it", startSeconds: 0 },
  { id: "save-it", title: "Save it", startSeconds: 42 },
];

/** A video the way a bundle carries it, right or wrong. */
function props(video: unknown, over: Partial<HelpArticleProps> = {}): HelpArticleProps {
  return {
    article: { ...FIXTURE_ARTICLE, video } as HelpArticleProps["article"],
    images: withPictures(),
    glossary: FIXTURE_GLOSSARY,
    plans: FIXTURE_PLANS,
    userPlanKeys: ["rates"],
    seePlansHref: "/dashboard/upgrade",
    articleHref: (slug) => `/dashboard/help/${slug}`,
    onFeedback: vi.fn(),
    onMessageUs: vi.fn(),
    variant: "page",
    ...over,
  };
}
const guide = (video: unknown, over?: Partial<HelpArticleProps>) => <HelpArticle {...props(video, over)} />;

let width = 1280;
let lessMotion = false;
/** What the page asked of the browser, in order. */
let asked: string[] = [];
let scrolls: { el: Element; how: unknown }[] = [];
let focused: unknown[] = [];
let errors: ReturnType<typeof vi.spyOn>;
let play: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  width = 1280;
  lessMotion = false;
  asked = [];
  scrolls = [];
  focused = [];
  vi.stubGlobal("matchMedia", (q: string) => ({
    matches: q.includes("reduced-motion") ? lessMotion : width <= parseFloat(q.split("max-width:")[1]!),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
  vi.stubGlobal("fetch", () => new Promise(() => undefined));
  Element.prototype.scrollIntoView = function (this: Element, how?: unknown) {
    asked.push("scroll");
    scrolls.push({ el: this, how });
  };
  errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(HTMLMediaElement.prototype, "focus").mockImplementation((how?: unknown) => {
    asked.push("focus");
    focused.push(how);
  });
  play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => {
    asked.push("play");
    return Promise.resolve();
  });
});
afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
});

const line = () => screen.queryByRole("button", { name: /^Watch the video instead/ });
const press = () => fireEvent.click(line()!);
const film = () => document.querySelector("video")!;
const set = (name: "paused" | "ended" | "error", value: unknown) => Object.defineProperty(film(), name, { configurable: true, value });

describe("the line under a guide's title", () => {
  it("stands beside the reading time, before the plan, with the video's own running time", () => {
    const { container } = render(guide(READY));
    const row = container.querySelector(".rha-meta")!;
    expect(row.children[1]).toBe(line());
    expect(row.children[1]!.nextElementSibling).toHaveClass("rha-plan");
    expect(line()!.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(line()).toHaveTextContent("Watch the video instead (1:34)");
    expect(line()).toHaveAccessibleName("Watch the video instead, Running time: 1 minute 34 seconds");
    expect(container.querySelector(".rha-vtime")).toHaveTextContent("1:34"); // written the way the player writes it
  });

  it.each<[string, unknown]>([
    ["coming soon", { status: "coming-soon" }],
    ["a status we don't know", { ...READY, status: "draft" }],
    ["none", null],
    ["missing, in an old bundle", undefined],
    ["not an object", "video"],
    ["a film's address we won't load", { ...READY, src: "javascript:alert(1)" }],
    ["a captions address we won't load", { ...READY, captions: "//elsewhere.example/c.vtt" }],
  ])("video %s: no line", (_, video) => {
    const { container } = render(guide(video));
    expect(line()).toBeNull();
    expect(container.querySelector(".rha-meta")!.children[1]).toHaveClass("rha-plan");
    expect(container.querySelector("video")).toBeNull();
  });

  it.each<[string, unknown]>([
    ["missing, in a bundle from before running times", undefined],
    ["zero", 0],
    ["negative", -94],
    ["NaN", Number.NaN],
    ["null", null],
    ["text", "94"],
    ["not whole", 94.5],
  ])("running time %s: the same words without brackets", (_, durationSeconds) => {
    render(guide({ ...READY, durationSeconds }));
    expect(line()!.textContent).toBe("Watch the video instead");
    expect(line()).toHaveAccessibleName("Watch the video instead");
  });

  it("an app's own words and spoken time are used", () => {
    render(guide(READY, { videoCopy: { watchInstead: "Ver el video", runningTimeLabel: (s) => `${s} segundos` } }));
    expect(screen.getByRole("button", { name: "Ver el video, 94 segundos" })).toHaveTextContent("Ver el video (1:34)");
  });

  it("the steps stay first and the video stays after them", () => {
    const { container } = render(guide(READY));
    const steps = container.querySelectorAll("li.rha-step");
    const after = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(steps).toHaveLength(7);
    expect(after(line()!, steps[0]!)).toBe(true);
    expect(after(steps[6]!, film())).toBe(true);
    expect(container.querySelectorAll("video")).toHaveLength(1);
  });

  it("the help panel has no video, so no line", () => {
    const { container } = render(guide(READY, { variant: "panel" }));
    expect(container.querySelector("video")).toBeNull();
    expect(container).not.toHaveTextContent("Watch the video");
  });

  it("is 44 px to touch without a taller row, and not on paper", () => {
    const rule = /\.rha-watch\{([^}]*)\}/.exec(HELP_ARTICLE_CSS)![1]!;
    expect(rule).toContain("min-height:44px");
    expect(rule).toContain("padding:12px 10px");
    expect(rule).toContain("margin:-12px -10px");
    expect(HELP_ARTICLE_CSS).toMatch(/@media print\{\.rha-watch\{display:none!important\}\}/);
  });
});

describe("one press", () => {
  it("brings the video into view, starts it inside the press, and puts the focus on it without a second jump", () => {
    const { container } = render(guide(READY));
    press();
    expect([...asked].sort()).toEqual(["focus", "play", "scroll"]); // all before the press is over
    expect(scrolls).toEqual([{ el: container.querySelector("figure#video"), how: { block: "start", behavior: "smooth" } }]);
    expect(focused).toEqual([{ preventScroll: true }]);
    expect(play.mock.contexts[0]).toBe(film());
  });

  it("a reader who asked for less motion is taken there at once", () => {
    lessMotion = true;
    render(guide(READY));
    press();
    expect(scrolls[0]!.how).toEqual({ block: "start", behavior: "auto" });
  });

  it("a guide with no steps", () => {
    const body = FIXTURE_ARTICLE.body.filter((b) => b.t !== "steps");
    render(guide(READY, { article: { ...FIXTURE_ARTICLE, body, video: READY } as unknown as HelpArticleProps["article"] }));
    press();
    expect(scrolls[0]!.el).toBe(film().closest("figure"));
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("is a plain button, so Enter and the space bar press it", () => {
    render(guide(READY));
    expect(line()!.tagName).toBe("BUTTON");
    expect(line()).toHaveAttribute("type", "button");
    expect(line()).not.toHaveAttribute("tabindex");
  });

  it("twice fast: the same film, nothing set back", () => {
    render(guide(READY));
    press();
    film().currentTime = 0.3;
    press();
    expect(film().currentTime).toBe(0.3);
    expect(errors).not.toHaveBeenCalled();
  });

  it.each([["playing", { paused: false }], ["stopped halfway", { paused: true }]])("while the film is %s: it goes there and plays on from that second", (_, was) => {
    render(guide(READY));
    film().currentTime = 31;
    set("paused", was.paused);
    press();
    expect(film().currentTime).toBe(31);
    expect(play).toHaveBeenCalledTimes(1);
    expect(scrolls).toHaveLength(1);
  });

  it("after the end: the browser's own start, which begins again", () => {
    render(guide(READY));
    film().currentTime = 94;
    set("ended", true);
    press();
    expect(play).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["NotAllowedError", 1], // the browser won't start it
    ["NotSupportedError", 1], // the film can't be loaded
    ["AbortError", 0], // the reader stopped it meanwhile
  ])("refused with %s: the reader stands at the video, %i lines in the log, no error on the page", async (name, lines) => {
    play.mockImplementation(() => Promise.reject(new DOMException("no", name)));
    const { container } = render(guide(READY));
    const before = container.textContent;
    press();
    await act(async () => undefined);
    expect(errors).toHaveBeenCalledTimes(lines);
    expect(container.textContent).toBe(before);
    expect(film().controls).toBe(true);
    expect(scrolls).toHaveLength(1);
    expect(focused).toHaveLength(1);
  });

  /* React hands an error thrown in a press to the window, so a press that breaks halfway shows there. */
  it.each<[string, () => void, string[]]>([
    ["whose play() gives nothing back", () => void play.mockImplementation(() => void asked.push("play") as never), ["play", "focus", "scroll"]],
    ["that can't scroll to it", () => void delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView, ["play", "focus"]],
    ["that can't be asked about motion", () => void vi.stubGlobal("matchMedia", undefined), ["play", "focus", "scroll"]],
  ])("a browser %s: the rest still happens", (_, without, rest) => {
    render(guide(READY));
    without();
    const thrown = vi.fn((e: Event) => e.preventDefault());
    window.addEventListener("error", thrown);
    press();
    window.removeEventListener("error", thrown);
    expect(thrown).not.toHaveBeenCalled();
    expect(asked).toEqual(rest);
  });
});

describe("the film it starts", () => {
  it("on a phone, the one made for it", () => {
    width = 375;
    render(guide({ ...READY, phone: PHONE }));
    press();
    expect((play.mock.contexts[0] as HTMLVideoElement).getAttribute("src")).toBe(PHONE.src);
  });

  it("a phone film that fails gives way to today's, which plays on", async () => {
    width = 375;
    render(guide({ ...READY, phone: PHONE }));
    press();
    fireEvent.play(film());
    set("error", { code: 4 });
    act(() => void film().dispatchEvent(new Event("error")));
    await act(async () => undefined);
    expect(film().getAttribute("src")).toBe(READY.src);
    expect(play).toHaveBeenCalledTimes(2);
  });

  it("the next guide's film, after the page changed guides", () => {
    const { rerender } = render(guide(READY));
    const other = { ...READY, src: `${HOST}other.mp4`, durationSeconds: 61 };
    rerender(guide(other));
    expect(line()).toHaveTextContent("(1:01)");
    press();
    expect((play.mock.contexts[0] as HTMLVideoElement).getAttribute("src")).toBe(other.src);
  });
});

describe("the slot's startRef", () => {
  it("holds the start while a film is shown, and nothing once it is gone", () => {
    const start: React.RefObject<(() => void) | null> = { current: null };
    const slot = (video: unknown) => <VideoSlot video={video as HelpSlotVideo} title="A guide" startRef={start} />;
    const { rerender } = render(slot(READY));
    start.current!();
    expect(play).toHaveBeenCalledTimes(1);
    rerender(slot({ status: "coming-soon" }));
    expect(start.current).toBeNull();
  });

  it("a video that isn't drawn says one thing in the log: why", () => {
    render(<VideoSlot video={{ ...READY, src: "ftp://help.example/v.mp4", durationSeconds: 0 } as HelpSlotVideo} title="A guide" />);
    expect(errors.mock.calls.map(([words]) => words)).toEqual(["[rello-ui.video-slot] video or captions address not allowed; no video shown"]);
  });
});

describe("the video's own addresses", () => {
  it("#video lands on it and doesn't play; the line then starts it", () => {
    window.history.replaceState(null, "", "/#video");
    render(guide(READY));
    expect(scrolls).toHaveLength(1);
    expect(play).not.toHaveBeenCalled();
    press();
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("a chapter's address: the line starts the film at that chapter, also once it has loaded", () => {
    window.history.replaceState(null, "", "/#video-save-it");
    render(guide({ ...READY, chapters: CHAPTERS }));
    expect(play).not.toHaveBeenCalled();
    press();
    film().currentTime = 0; // an engine that drops a seek made before loading
    act(() => void film().dispatchEvent(new Event("loadedmetadata")));
    expect(film().currentTime).toBe(42);
  });
});

describe("a page the server wrote", () => {
  const recovered = vi.fn();
  it("has a link to the video until the script runs, then the button, in the same place", async () => {
    const host = document.createElement("div");
    host.innerHTML = renderToString(guide(READY));
    document.body.append(host);
    const link = screen.getByRole("link", { name: /^Watch the video instead/ });
    expect(link).toHaveAttribute("href", "#video");
    expect(link).toHaveTextContent("Watch the video instead (1:34)");
    const inside = link.innerHTML;
    await act(async () => void hydrateRoot(host, guide(READY), { onRecoverableError: recovered }));
    expect(recovered).not.toHaveBeenCalled();
    expect(line()!.innerHTML).toBe(inside);
    expect(line()!.className).toBe(link.className);
    expect(screen.queryByRole("link", { name: /^Watch the video/ })).toBeNull();
  });
});
