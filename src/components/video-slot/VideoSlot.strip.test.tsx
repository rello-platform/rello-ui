import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HELP_VIDEO_STRIP_CSS } from "../help-article/help-styles";
import { VideoSlot } from "./VideoSlot";

/*
 * v3.1.0 (HELP PAGES 576): the caption that is due stands in a strip under the film, never on the picture.
 * jsdom has no text tracks and no full screen. The fakes here do what the browsers were measured to do (Chromium,
 * WebKit, Firefox); where things stand on the screen is a real browser's to prove (the KA report's browser run).
 */

const TITLE = "Add your logo";
const FILE = "/help/v.vtt"; // the page's own site: the track loads it, no fetch
const video = (captions = FILE) => ({ status: "ready" as const, src: "https://help.example/v.mp4", captions, transcript: [] });
const slot = (captions?: string) => <VideoSlot video={video(captions)} title={TITLE} />;

type Cue = { startTime: number; endTime: number; text: string; getCueAsHTML: () => DocumentFragment };
const cue = (startTime: number, endTime: number, text: string): Cue => ({
  startTime,
  endTime,
  text,
  getCueAsHTML(this: Cue) {
    const t = document.createElement("template");
    t.innerHTML = this.text;
    return t.content;
  },
});
class FakeTrack extends EventTarget {
  modes: string[] = [];
  cues: Cue[] | null = null;
  time = 0;
  #mode = "disabled";
  constructor(private list: EventTarget) {
    super();
  }
  get mode() {
    return this.#mode;
  }
  set mode(m: string) {
    this.#mode = m;
    this.modes.push(m);
    queueMicrotask(() => this.list.dispatchEvent(new Event("change")));
  }
  get activeCues() {
    return this.#mode === "disabled" ? null : (this.cues ?? []).filter((c) => c.startTime <= this.time && this.time < c.endTime);
  }
}
const lists = new WeakMap<Element, EventTarget>();
const tracks = new WeakMap<Element, FakeTrack>();
const states = new WeakMap<Element, number>();
const listOf = (v: Element) => lists.get(v) ?? lists.set(v, new EventTarget()).get(v)!;

const film = () => document.querySelector("video")!;
const el = () => document.querySelector("track")!;
const track = () => (el() as unknown as { track: FakeTrack }).track;
const strip = () => document.querySelector(".rha-vbar");
const now = () => [...document.querySelectorAll(".rha-vcap-now > span")].map((s) => s.textContent);
const stage = () => document.querySelector(".rha-vstage")!;
const flush = (f: () => void) =>
  act(async () => {
    f();
    await new Promise((r) => setImmediate(r));
  });
const CUES = () => [
  cue(1, 4, "Open Team Settings, then <i>Brand</i> &amp; Logo."),
  cue(5, 9, "First of two."),
  cue(6, 9, "Second of two."),
  cue(10, 14, "A caption with\na line break."),
];
const load = (cues = CUES()) =>
  flush(() => {
    track().cues = cues;
    states.set(el(), 2);
    el().dispatchEvent(new Event("load"));
  });
const at = (t: number) =>
  flush(() => {
    track().time = t;
    track().dispatchEvent(new Event("cuechange"));
  });

let fullEl: Element | null;
let asks: string[];
const goFull = (next: Element | null) =>
  flush(() => {
    fullEl = next;
    document.dispatchEvent(new Event("fullscreenchange"));
  });
const define = (on: object, name: string, value: PropertyDescriptor) => Object.defineProperty(on, name, { configurable: true, ...value });
function browserWithFullScreen() {
  define(document, "fullscreenEnabled", { value: true });
  define(document, "fullscreenElement", { get: () => fullEl });
  define(document, "exitFullscreen", { value: () => (asks.push("leave"), Promise.resolve()) });
  define(Element.prototype, "requestFullscreen", {
    value(this: Element) {
      asks.push(`enter ${this.className || this.tagName}`);
      return Promise.resolve();
    },
  });
}
function browserWithPopovers() {
  define(HTMLElement.prototype, "showPopover", { value: vi.fn() });
  define(HTMLElement.prototype, "offsetHeight", { get: () => 101 });
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
}

let errors: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  fullEl = null;
  asks = [];
  define(HTMLTrackElement.prototype, "track", {
    get(this: Element) {
      const media = this.closest("video");
      if (!tracks.has(this) && media) tracks.set(this, new FakeTrack(listOf(media)));
      return tracks.get(this);
    },
  });
  define(HTMLTrackElement.prototype, "readyState", { get(this: Element) { return states.get(this) ?? 0; } });
  define(HTMLMediaElement.prototype, "textTracks", { get(this: Element) { return listOf(this); } });
  vi.stubGlobal("fetch", () => new Promise(() => undefined));
  errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  for (const [on, names] of [
    [HTMLTrackElement.prototype, ["track", "readyState"]],
    [HTMLMediaElement.prototype, ["textTracks"]],
    [document, ["fullscreenEnabled", "fullscreenElement", "exitFullscreen"]],
    [Element.prototype, ["requestFullscreen"]],
    [HTMLElement.prototype, ["showPopover", "offsetHeight"]],
  ] as const)
    for (const name of names) delete (on as unknown as Record<string, unknown>)[name];
});

describe("the caption that is due, in the strip", () => {
  it("each jump shows what is due there: tags out, &amp; as &, two at once in order, a line break kept, nothing between", async () => {
    render(slot());
    await load();
    for (const [t, words] of [
      [2, ["Open Team Settings, then Brand & Logo."]],
      [4.5, []],
      [7, ["First of two.", "Second of two."]],
      [12, ["A caption with\na line break."]],
      [2, ["Open Team Settings, then Brand & Logo."]],
    ] as const) {
      await at(t);
      expect(now()).toEqual(words);
    }
  });

  it("the words are out of the cues before the track is showing, so the browser has none to draw on the picture", async () => {
    render(slot());
    expect(track().mode).toBe("hidden"); // while the file loads
    const cues = CUES();
    let atShowing: string[] | null = null;
    const real = Object.getOwnPropertyDescriptor(FakeTrack.prototype, "mode")!;
    Object.defineProperty(track(), "mode", { configurable: true, get: real.get, set(m: string) { if (m === "showing") atShowing = cues.map((c) => c.text); real.set!.call(this, m); } });
    await load(cues);
    expect(track().mode).toBe("showing"); // Chrome's own menu says "Off" for a hidden track, and its "Off" then does nothing
    expect(atShowing).toEqual(["", "", "", ""]);
  });

  it("the browser showing the track by itself while the file loads → hidden again, still on", async () => {
    render(slot());
    await flush(() => (track().mode = "showing"));
    expect(track().mode).toBe("hidden");
    expect(screen.getByRole("button", { name: "Captions on" })).toBeInTheDocument();
  });

  it("no live region; the words are plain text, and the room for the tallest is kept out of a screen reader's way", async () => {
    render(slot());
    await load();
    await at(7);
    expect(strip()!.closest("[aria-live],[role=status],[role=alert]")).toBeNull();
    expect(strip()!.querySelector("[aria-live],[role=status],[role=alert]")).toBeNull();
    expect(document.querySelector(".rha-vcap-now")!.closest("[aria-hidden]")).toBeNull();
    const rooms = [...document.querySelectorAll(".rha-vcap-room")];
    expect(rooms.every((r) => r.getAttribute("aria-hidden") === "true")).toBe(true);
    // Every group that can be due at once, two at once among them.
    expect(rooms.map((r) => [...r.children].map((s) => s.textContent))).toContainEqual(["First of two.", "Second of two."]);
    expect(rooms).toHaveLength(4);
  });
});

describe("off and on", () => {
  it("our button: no words, the strip stays, pressed state and words say so; on again the words are back at once", async () => {
    render(slot());
    await load();
    await at(2);
    const button = screen.getByRole("button", { name: "Captions on" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    await flush(() => fireEvent.click(button));
    expect(button).toHaveTextContent("Captions off");
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(track().mode).toBe("disabled");
    expect(now()).toEqual([]);
    expect(strip()).not.toBeNull();
    await flush(() => fireEvent.click(button));
    expect(track().mode).toBe("showing");
    expect(now()).toEqual(["Open Team Settings, then Brand & Logo."]);
  });

  it("the browser's own menu: off there is off here, on there is the strip, never words in the cue", async () => {
    render(slot());
    const cues = CUES();
    await load(cues);
    await at(2);
    await flush(() => (track().mode = "disabled"));
    expect(screen.getByRole("button", { name: "Captions off" })).toHaveAttribute("aria-pressed", "false");
    expect(now()).toEqual([]);
    await flush(() => (track().mode = "showing"));
    expect(screen.getByRole("button", { name: "Captions on" })).toBeInTheDocument();
    expect(now()).toEqual(["Open Team Settings, then Brand & Logo."]);
    expect(cues.map((c) => c.text)).toEqual(["", "", "", ""]);
  });

  it("off stays off for a new track: it is not the browser's default, and it is disabled", async () => {
    const { rerender } = render(slot());
    await load();
    await flush(() => fireEvent.click(screen.getByRole("button", { name: "Captions on" })));
    rerender(slot("/help/other.vtt"));
    await flush(() => undefined);
    expect(el().hasAttribute("default")).toBe(false);
    expect(track().mode).toBe("disabled");
    expect(screen.getByRole("button", { name: "Captions off" })).toBeInTheDocument();
  });
});

describe("when no captions come, the strip goes and the film stays as it is without one", () => {
  const gone = () => {
    expect(strip()).toBeNull();
    expect(stage().hasAttribute("data-strip")).toBe(false);
    expect(film()).toHaveAttribute("controls");
    expect(film().hasAttribute("controlslist")).toBe(false);
  };
  it("the browser could not load the file", async () => {
    browserWithFullScreen();
    render(slot());
    expect(strip()).not.toBeNull();
    expect(film()).toHaveAttribute("controlslist", "nofullscreen");
    await flush(() => el().dispatchEvent(new Event("error")));
    gone();
  });
  it("it had failed before the script ran", async () => {
    render(slot());
    cleanup();
    define(HTMLTrackElement.prototype, "readyState", { get: () => 3 });
    render(slot());
    await flush(() => undefined);
    gone();
  });
  it("a file with no captions in it", async () => {
    render(slot());
    await load([]);
    gone();
  });
  it("the page's own read of a file from another site failed; until then the strip is there", async () => {
    let answer!: (r: Response) => void;
    vi.stubGlobal("fetch", () => new Promise<Response>((r) => (answer = r)));
    render(slot("https://help.example/v.vtt"));
    await flush(() => el().dispatchEvent(new Event("error"))); // the server's address, refused by the browser: not the last word
    expect(strip()).not.toBeNull();
    await flush(() => answer(new Response("", { status: 404 })));
    gone();
  });
  it("in full screen it stays until the reader leaves: it has the button that does", async () => {
    browserWithFullScreen();
    render(slot());
    await goFull(stage());
    await flush(() => el().dispatchEvent(new Event("error")));
    expect(screen.getByRole("button", { name: "Exit full screen" })).toBeInTheDocument();
    await goFull(null);
    gone();
  });
});

describe("full screen", () => {
  it("our button puts film and strip there together, says how to leave, and has the focus back after Escape", async () => {
    browserWithFullScreen();
    render(slot());
    await load();
    const button = screen.getByRole("button", { name: "Full screen" });
    await flush(() => fireEvent.click(button));
    expect(asks).toEqual(["enter rha-vstage"]);
    await goFull(stage());
    expect(stage()).toHaveAttribute("data-full", "stage");
    expect(button).toHaveTextContent("Exit full screen");
    await flush(() => fireEvent.click(button));
    expect(asks).toEqual(["enter rha-vstage", "leave"]);
    expect(document.activeElement).not.toBe(button);
    await goFull(null); // the same event for the button and for Escape
    expect(stage().hasAttribute("data-full")).toBe(false);
    expect(document.activeElement).toBe(button);
  });

  it("the film's own button: the strip goes to the film, which leaves it room, and comes back", async () => {
    browserWithFullScreen();
    browserWithPopovers();
    render(slot());
    const cues = CUES();
    await load(cues);
    await at(2);
    await goFull(film());
    expect(strip()).toHaveAttribute("popover", "manual");
    expect(HTMLElement.prototype.showPopover).toHaveBeenCalledTimes(1);
    expect(film().style.paddingBottom).toBe("101px");
    expect(now()).toEqual(["Open Team Settings, then Brand & Logo."]);
    expect(cues[0]!.text).toBe("");
    expect(strip()!.querySelectorAll("button")).toHaveLength(0); // the browser lets none be pressed there
    await goFull(null);
    expect(strip()!.hasAttribute("popover")).toBe(false);
    expect(film().style.paddingBottom).toBe("");
    expect(strip()!.querySelectorAll("button")).toHaveLength(2);
  });

  it("the film's own button pressed on the stage leaves full screen, all the way", async () => {
    browserWithFullScreen();
    browserWithPopovers();
    render(slot());
    await goFull(stage());
    await goFull(film());
    expect(asks).toEqual(["leave"]);
    await goFull(stage()); // the film has left; the stage was under it
    expect(asks).toEqual(["leave", "leave"]);
    await goFull(null);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Full screen" }));
  });

  it.each<[string, () => Promise<void>, () => Promise<void>]>([
    ["an iPhone's own player", () => flush(() => film().dispatchEvent(new Event("webkitbeginfullscreen"))), () => flush(() => film().dispatchEvent(new Event("webkitendfullscreen")))],
    ["a browser without popovers", () => goFull(film()), () => goFull(null)],
  ])("%s: the browser's own captions while it lasts, and only then", async (_name, begin, end) => {
    browserWithFullScreen();
    render(slot());
    const cues = CUES();
    await load(cues);
    await begin();
    expect(cues.map((c) => c.text)).toEqual(CUES().map((c) => c.text));
    expect(track().mode).toBe("showing");
    await end();
    expect(cues.map((c) => c.text)).toEqual(["", "", "", ""]);
  });

  it("with no captions the film's own full screen is left alone", async () => {
    browserWithFullScreen();
    browserWithPopovers();
    render(slot());
    await load([]);
    await goFull(film());
    expect(film().style.paddingBottom).toBe("");
    expect(HTMLElement.prototype.showPopover).not.toHaveBeenCalled();
    expect(asks).toEqual([]);
  });

  it("a browser that can't: no button of ours, and its own is not switched off", async () => {
    render(slot());
    await load();
    expect(screen.queryByRole("button", { name: "Full screen" })).toBeNull();
    expect(screen.getByRole("button", { name: "Captions on" })).toBeInTheDocument();
    expect(film().hasAttribute("controlslist")).toBe(false);
  });

  it("Safari's older names are used where the others are missing", async () => {
    define(document, "webkitFullscreenEnabled", { value: true });
    define(document, "webkitFullscreenElement", { get: () => fullEl });
    define(Element.prototype, "webkitRequestFullscreen", { value: () => void asks.push("enter") });
    try {
      render(slot());
      await flush(() => fireEvent.click(screen.getByRole("button", { name: "Full screen" })));
      expect(asks).toEqual(["enter"]);
      await flush(() => {
        fullEl = stage();
        document.dispatchEvent(new Event("webkitfullscreenchange"));
      });
      expect(stage()).toHaveAttribute("data-full", "stage");
    } finally {
      for (const n of ["webkitFullscreenEnabled", "webkitFullscreenElement"]) delete (document as unknown as Record<string, unknown>)[n];
      delete (Element.prototype as unknown as Record<string, unknown>).webkitRequestFullscreen;
    }
  });

  it("refused: one line in the console, nothing thrown, the page as it was", async () => {
    browserWithFullScreen();
    define(Element.prototype, "requestFullscreen", { value: () => Promise.reject(new TypeError("no")) });
    render(slot());
    await flush(() => fireEvent.click(screen.getByRole("button", { name: "Full screen" })));
    expect(errors).toHaveBeenCalledTimes(1);
    expect(String(errors.mock.calls[0]![0])).toContain("refused a full-screen change");
    expect(stage().hasAttribute("data-full")).toBe(false);
  });
});

describe("our full screen turns a phone sideways for a film that is wider than high", () => {
  let turns: string[];
  const phone = (lock: () => unknown = () => Promise.resolve()) => {
    turns = [];
    browserWithFullScreen();
    define(window.screen, "orientation", { value: { lock: (to: string) => (turns.push(`lock ${to}`), lock()), unlock: () => void turns.push("unlock") } });
  };
  const sized = (width: number, height: number) => {
    define(film(), "videoWidth", { get: () => width });
    define(film(), "videoHeight", { get: () => height });
  };
  afterEach(() => {
    delete (window.screen as unknown as Record<string, unknown>).orientation;
  });

  it("asks once the stage is in full screen, and lets go when it is left by the button or Escape", async () => {
    phone();
    render(slot());
    sized(1440, 900);
    await flush(() => fireEvent.click(screen.getByRole("button", { name: "Full screen" })));
    expect(turns).toEqual([]); // not there yet
    await goFull(stage());
    expect(turns).toEqual(["lock landscape"]);
    await goFull(null);
    expect(turns).toEqual(["lock landscape", "unlock"]);
  });

  it("lets go when the film's own button leaves, and when the slot goes away", async () => {
    phone();
    const { unmount } = render(slot());
    sized(1440, 900);
    await goFull(stage());
    await goFull(film());
    expect(turns).toEqual(["lock landscape", "unlock"]);
    await goFull(null);
    await goFull(stage());
    unmount();
    expect(turns).toEqual(["lock landscape", "unlock", "lock landscape", "unlock"]);
  });

  it("a film not loaded yet: asks when its size is known, if it is still in full screen", async () => {
    phone();
    render(slot());
    sized(0, 0);
    await goFull(stage());
    expect(turns).toEqual([]);
    sized(1440, 900);
    await flush(() => fireEvent(film(), new Event("loadedmetadata")));
    expect(turns).toEqual(["lock landscape"]);
    await goFull(null);
    await flush(() => fireEvent(film(), new Event("loadedmetadata")));
    expect(turns).toEqual(["lock landscape", "unlock"]);
  });

  it("not for a film that is higher than wide, nor in the film's own full screen; and nothing to let go", async () => {
    phone();
    browserWithPopovers();
    render(slot());
    sized(900, 1440);
    await goFull(stage());
    await goFull(null);
    sized(1440, 900);
    await goFull(film());
    await goFull(null);
    expect(turns).toEqual([]);
  });

  it.each<[string, (() => unknown) | null]>([
    ["refuses", () => Promise.reject(new DOMException("not here", "NotSupportedError"))],
    ["throws", () => { throw new Error("not here"); }],
    ["has no such function", null],
  ])("a browser that %s: full screen as it is, nothing thrown, nothing logged", async (_name, lock) => {
    phone(lock ?? undefined);
    if (lock === null) define(window.screen, "orientation", { value: {} });
    render(slot());
    sized(1440, 900);
    await goFull(stage());
    expect(stage()).toHaveAttribute("data-full", "stage");
    await goFull(null);
    expect(errors).not.toHaveBeenCalled();
  });
});

describe("the server's HTML", () => {
  const written = () => {
    const host = document.createElement("div");
    host.innerHTML = renderToString(slot());
    document.body.append(host);
    return host;
  };
  it("has the strip with its buttons held back, the browser's own captions and full screen, and hides the strip without script", () => {
    written();
    expect(strip()).not.toBeNull();
    expect(document.querySelector<HTMLElement>(".rha-vbtns")!.style.visibility).toBe("hidden");
    expect(document.querySelectorAll(".rha-vbtn")).toHaveLength(2);
    expect(el().hasAttribute("default")).toBe(true);
    expect(film().hasAttribute("controlslist")).toBe(false);
    expect(film().hasAttribute("playsinline")).toBe(true);
    expect(film().hasAttribute("autoplay")).toBe(false);
    expect(film().hasAttribute("muted")).toBe(false);
    expect(document.querySelector("noscript")!.innerHTML).toContain(".rha-vbar{display:none}");
  });
  it("is taken over without a warning; a file the track had already loaded is in the strip", async () => {
    const host = written();
    const cues = CUES();
    track().cues = cues;
    states.set(el(), 2);
    track().time = 2;
    const recovered = vi.fn();
    let root!: ReturnType<typeof hydrateRoot>;
    await flush(() => (root = hydrateRoot(host, slot(), { onRecoverableError: recovered })));
    expect(recovered).not.toHaveBeenCalled();
    expect(errors).not.toHaveBeenCalled();
    expect(now()).toEqual(["Open Team Settings, then Brand & Logo."]);
    expect(document.querySelector<HTMLElement>(".rha-vbtns")!.style.visibility).toBe("");
    act(() => root.unmount());
    expect(cues.map((c) => c.text)).toEqual(CUES().map((c) => c.text)); // left as they were found
  });
});

it("React's double run of effects: the words are still there", async () => {
  define(HTMLTrackElement.prototype, "readyState", { get: () => 2 });
  const make = HTMLTrackElement.prototype;
  const get = Object.getOwnPropertyDescriptor(make, "track")!.get!;
  define(make, "track", { get(this: Element) { const t = get.call(this) as FakeTrack; t.cues ??= CUES(); t.time = 2; return t; } });
  render(<React.StrictMode>{slot()}</React.StrictMode>);
  await flush(() => undefined);
  expect(now()).toEqual(["Open Team Settings, then Brand & Logo."]);
});

it("the words are the app's to set (VideoSlotCopy)", async () => {
  browserWithFullScreen();
  render(<VideoSlot video={video()} title={TITLE} copy={{ captionsOn: "Words on", captionsOff: "Words off", fullScreen: "Bigger", exitFullScreen: "Smaller" }} />);
  await flush(() => fireEvent.click(screen.getByRole("button", { name: "Words on" })));
  expect(screen.getByRole("button", { name: "Words off" })).toBeInTheDocument();
  await goFull(stage());
  expect(screen.getByRole("button", { name: "Smaller" })).toBeInTheDocument();
  await goFull(null);
  expect(screen.getByRole("button", { name: "Bigger" })).toBeInTheDocument();
});

describe("the strip's sheet", () => {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi! + 0.05) / (lo! + 0.05);
  };
  const token = (name: string) => HELP_VIDEO_STRIP_CSS.match(new RegExp(`var\\(--help-strip-${name}, (#[0-9A-F]{6})\\)`))![1]!;
  it("every var(--x) carries a fallback, and no color is typed outside one", () => {
    const vars = HELP_VIDEO_STRIP_CSS.match(/var\(--[^,)]+[,)]/g) ?? [];
    expect(vars.length).toBeGreaterThan(5);
    expect(vars.filter((v) => v.endsWith(")"))).toEqual([]);
    expect(HELP_VIDEO_STRIP_CSS.replace(/var\(--[^)]*\)/g, "").match(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g)).toBeNull();
  });
  it("words at 4.5:1 or more, on the strip and on a button under the pointer; a button's edge at 3:1", () => {
    expect(contrast(token("text"), token("bg"))).toBeGreaterThan(4.5);
    expect(contrast(token("text"), token("hover"))).toBeGreaterThan(4.5);
    expect(contrast(token("border"), token("bg"))).toBeGreaterThan(3);
  });
  it("buttons are at least 44 px; the strip has its height before a caption is in", () => {
    expect(HELP_VIDEO_STRIP_CSS).toMatch(/\.rha-vbtn\{min-height:44px;min-width:44px/);
    expect(HELP_VIDEO_STRIP_CSS).toMatch(/\.rha-vcap\{[^}]*min-height:6\.75em/);
  });
});
