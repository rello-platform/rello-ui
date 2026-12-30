import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VideoSlot } from "./VideoSlot";
import { CAPTION_READ_LIMIT_MS } from "./use-caption-file";

/*
 * v3.0.1 (HELP PAGES 540): the page reads a caption file from another site itself and gives the <track> an object URL.
 * jsdom loads no track, so these hold what the page asks for and what the <track> is given; that captions then show is a
 * real browser's to prove (Chromium and WebKit, the KA report's browser run).
 */

const TITLE = "Add your logo";
const FILE = "https://help.example/v.vtt";
const OTHER = "https://help.example/w.vtt";
const VTT = "WEBVTT\n\n00:00:01.000 --> 00:00:05.000\nOpen Team Settings\n";
const video = (captions: string) => ({
  status: "ready" as const,
  src: "https://help.example/v.mp4",
  captions,
  transcript: [{ t: "p" as const, c: [{ t: "text" as const, v: "Open Team Settings in the menu." }] }],
});
const slot = (captions = FILE, title = TITLE) => <VideoSlot video={video(captions)} title={title} />;

type Ask = { url: string; init: RequestInit; answer: (r: Response) => void; refuse: (e: unknown) => void };
let asks: Ask[];
let made: { url: string; blob: Blob }[];
let live: Set<string>;
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  asks = [];
  made = [];
  live = new Set();
  // As a browser's fetch: an abort refuses the read with an AbortError.
  vi.stubGlobal("fetch", (url: string, init: RequestInit) =>
    new Promise<Response>((answer, refuse) => {
      asks.push({ url, init, answer, refuse });
      init.signal?.addEventListener("abort", () => refuse(new DOMException("aborted", "AbortError")));
    }),
  );
  URL.createObjectURL = (blob) => {
    const url = `blob:page/${made.length + 1}`;
    made.push({ url, blob: blob as Blob });
    live.add(url);
    return url;
  };
  URL.revokeObjectURL = (url) => void live.delete(url);
  errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete (URL as { createObjectURL?: unknown }).createObjectURL;
  delete (URL as { revokeObjectURL?: unknown }).revokeObjectURL;
});

const film = (c: ParentNode) => c.querySelector("video")!;
const track = (c: ParentNode) => {
  expect(c.querySelectorAll("track")).toHaveLength(1);
  return c.querySelector("track")!;
};
const settle = (f: () => void) =>
  act(async () => {
    f();
    await new Promise((r) => setImmediate(r));
  });
const last = () => asks[asks.length - 1]!;
const asIs = (c: ParentNode) => {
  expect(film(c)).toHaveAttribute("src", "https://help.example/v.mp4");
  expect(film(c).hasAttribute("crossorigin")).toBe(false);
  expect(c.querySelector("details")).toHaveTextContent("Open Team Settings in the menu.");
};

describe("reading the caption file", () => {
  it("asks once, without credentials and past any kept copy, and never marks the film crossorigin", async () => {
    const { container } = render(slot());
    expect(asks.map((a) => a.url)).toEqual([FILE]);
    expect(last().init).toMatchObject({ credentials: "omit", cache: "reload", mode: "cors" });
    asIs(container);
    await settle(() => last().answer(new Response(VTT)));
    asIs(container);
    expect(asks).toHaveLength(1);
  });

  it("while it is read the first track stays, on by default, with no address", () => {
    const { container } = render(slot());
    expect(track(container).hasAttribute("src")).toBe(false);
    expect(track(container).default).toBe(true);
  });

  it("the file read → a new track with the object URL, captions on by default, nothing logged", async () => {
    const { container } = render(slot());
    const first = track(container);
    await settle(() => last().answer(new Response(VTT)));
    const now = track(container);
    expect(now).toHaveAttribute("src", "blob:page/1");
    expect(now).not.toBe(first);
    expect(now.default).toBe(true);
    expect(now).toHaveAttribute("kind", "captions");
    expect(now).toHaveAttribute("srclang", "en");
    expect(now).toHaveAttribute("label", "Captions");
    expect(made[0]!.blob.type).toBe("text/vtt");
    expect(made[0]!.blob.size).toBe(VTT.length);
    expect(errors).not.toHaveBeenCalled();
  });

  it.each([
    ["a byte order mark", "\uFEFFWEBVTT\n\n"],
    ["a heading", "WEBVTT - Add your logo\n\n"],
    ["Windows line ends", "WEBVTT\r\n\r\n"],
  ])("a WebVTT file with %s is taken", async (_name, text) => {
    const { container } = render(slot());
    await settle(() => last().answer(new Response(text)));
    expect(track(container)).toHaveAttribute("src", "blob:page/1");
  });

  it("a parent's re-render, or a new title, does not read again", async () => {
    const { container, rerender } = render(slot());
    await settle(() => last().answer(new Response(VTT)));
    const before = track(container);
    rerender(slot(FILE, "Another title"));
    expect(asks).toHaveLength(1);
    expect(track(container)).toBe(before);
    expect(live.size).toBe(1);
  });
});

describe("a file that can't be read or used: the film and transcript as they are, one line in the console", () => {
  const once = (reason: RegExp) => {
    expect(errors).toHaveBeenCalledTimes(1);
    expect(String(errors.mock.calls[0]![0])).toBe("[rello-ui.video-slot] the caption file could not be read");
    expect(errors.mock.calls[0]![1]).toMatchObject({ title: TITLE, captions: FILE });
    expect(String((errors.mock.calls[0]![1] as { reason: unknown }).reason)).toMatch(reason);
  };

  it.each<[string, () => Response, RegExp]>([
    ["404", () => new Response(VTT, { status: 404 }), /404/],
    ["503", () => new Response(VTT, { status: 503 }), /503/],
    ["a page instead of WebVTT", () => new Response("<!doctype html><p>Sign in</p>"), /not WebVTT/],
    ["a word that only starts like WebVTT", () => new Response("WEBVTTX\n"), /not WebVTT/],
    ["an empty file", () => new Response(""), /empty/],
  ])("%s", async (_name, answer, reason) => {
    const { container } = render(slot());
    await settle(() => last().answer(answer()));
    expect(track(container).hasAttribute("src")).toBe(false);
    asIs(container);
    expect(made).toEqual([]);
    once(reason);
  });

  it("the browser refuses the read (no header, no connection) → a new track with the file's own address", async () => {
    const { container } = render(slot());
    const first = track(container);
    await settle(() => last().refuse(new TypeError("Failed to fetch")));
    expect(track(container)).toHaveAttribute("src", FILE);
    expect(track(container)).not.toBe(first);
    asIs(container);
    once(/Failed to fetch/);
  });

  it("a browser that makes no object URL", async () => {
    URL.createObjectURL = () => {
      throw new Error("no object URLs here");
    };
    const { container } = render(slot());
    await settle(() => last().answer(new Response(VTT)));
    asIs(container);
    once(/no object URLs here/);
  });

  it.each<[string, () => void]>([
    ["never answers", () => undefined],
    ["starts and never ends", () => last().answer(new Response(new ReadableStream({ start: (s) => s.enqueue(new TextEncoder().encode("WEBVTT\n\n")) })))],
  ])("a host that %s → given up at the time limit, not before", async (_name, begin) => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const { container } = render(slot());
    await settle(begin);
    await settle(() => vi.advanceTimersByTime(CAPTION_READ_LIMIT_MS - 1));
    expect(errors).not.toHaveBeenCalled();
    expect(last().init.signal!.aborted).toBe(false);
    await settle(() => vi.advanceTimersByTime(1));
    expect(last().init.signal!.aborted).toBe(true);
    expect(track(container).hasAttribute("src")).toBe(false);
    asIs(container);
    once(/15 seconds/);
  });

  it("an answer after the time limit counts for nothing, even from a fetch that ignores the abort", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    let answer!: (r: Response) => void;
    vi.stubGlobal("fetch", () => new Promise<Response>((r) => (answer = r)));
    const { container } = render(slot());
    await settle(() => vi.advanceTimersByTime(CAPTION_READ_LIMIT_MS));
    await settle(() => answer(new Response(VTT)));
    expect(made).toEqual([]);
    expect(track(container).hasAttribute("src")).toBe(false);
    once(/15 seconds/);
  });

  it("a file read in time leaves no timer that reports it later", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    render(slot());
    await settle(() => last().answer(new Response(VTT)));
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("leaving, and another address", () => {
  it("left while reading: the read is aborted, nothing is made, nothing is logged, no timer stays", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const { unmount } = render(slot());
    unmount();
    expect(last().init.signal!.aborted).toBe(true);
    await settle(() => undefined);
    expect(made).toEqual([]);
    expect(errors).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("left after reading: the object URL is revoked", async () => {
    const { unmount } = render(slot());
    await settle(() => last().answer(new Response(VTT)));
    expect([...live]).toEqual(["blob:page/1"]);
    unmount();
    expect(live.size).toBe(0);
  });

  it("another address: the first is aborted or revoked, the second is read; back again gets a new URL, never the revoked one", async () => {
    const { container, rerender } = render(slot());
    await settle(() => last().answer(new Response(VTT)));
    rerender(slot(OTHER));
    expect(asks.map((a) => a.url)).toEqual([FILE, OTHER]);
    expect(live.size).toBe(0);
    expect(track(container).hasAttribute("src")).toBe(false);
    rerender(slot(FILE)); // before OTHER has answered
    expect(asks[1]!.init.signal!.aborted).toBe(true);
    expect(track(container).hasAttribute("src")).toBe(false);
    await settle(() => last().answer(new Response(VTT)));
    expect(track(container)).toHaveAttribute("src", "blob:page/2");
    expect([...live]).toEqual(["blob:page/2"]);
    expect(errors).not.toHaveBeenCalled();
  });

  it("a video of the page's own site in between: back again, the revoked URL is not given to a track even once", async () => {
    const { container, rerender } = render(slot());
    await settle(() => last().answer(new Response(VTT)));
    rerender(slot("/help/v.vtt"));
    expect(live.size).toBe(0);
    const set = vi.spyOn(Element.prototype, "setAttribute");
    rerender(slot(FILE));
    await settle(() => last().answer(new Response(VTT)));
    expect(track(container)).toHaveAttribute("src", "blob:page/2");
    // v3.1.0: a track gets nothing but the address of what was read, once.
    expect(set.mock.calls.filter(([name]) => name === "src").map(([, value]) => value)).toEqual(["blob:page/2"]);
  });

  it("the track the server wrote stays while its file is read, and when that fails: WebKit's film may be waiting for it", async () => {
    const container = document.body.appendChild(document.createElement("div"));
    container.innerHTML = renderToString(slot());
    const written = track(container);
    let root!: ReturnType<typeof hydrateRoot>;
    await settle(() => void (root = hydrateRoot(container, slot())));
    expect(track(container)).toBe(written);
    expect(written.hasAttribute("src")).toBe(false);
    await settle(() => last().answer(new Response("", { status: 404 })));
    expect(track(container)).toBe(written);
    await settle(() => root.unmount());
    container.remove();
  });

  it("React's double run of effects: the first read is aborted, and leaving leaves no object URL", async () => {
    const { container, unmount } = render(<React.StrictMode>{slot()}</React.StrictMode>);
    expect(asks.map((a) => a.init.signal!.aborted)).toEqual([true, false]);
    await settle(() => last().answer(new Response(VTT)));
    expect(track(container)).toHaveAttribute("src", "blob:page/1");
    expect(made).toHaveLength(1);
    unmount();
    expect(live.size).toBe(0);
    expect(errors).not.toHaveBeenCalled();
  });
});

describe("what stays as it was", () => {
  it.each([["a path", "/help/v.vtt"], ["a full address", `${window.location.origin}/help/v.vtt`]])(
    "a caption file on the page's own site (%s) is the track's to load: same address, no read",
    async (_name, own) => {
      const { container } = render(slot(own));
      await settle(() => undefined);
      expect(asks).toEqual([]);
      expect(track(container)).toHaveAttribute("src", own);
      expect(track(container).default).toBe(true);
    },
  );

  it("the server writes the file's own address, and the page takes that HTML over without a warning", async () => {
    const html = renderToString(slot());
    const host = document.createElement("div");
    host.innerHTML = html;
    expect(track(host)).toHaveAttribute("src", FILE);
    expect(track(host).hasAttribute("default")).toBe(true);
    expect(asks).toEqual([]);
    const recovered = vi.fn();
    let root!: ReturnType<typeof hydrateRoot>;
    await settle(() => (root = hydrateRoot(host, slot(), { onRecoverableError: recovered })));
    expect(recovered).not.toHaveBeenCalled();
    expect(errors).not.toHaveBeenCalled();
    expect(asks).toHaveLength(1);
    act(() => root.unmount());
  });

  it("no video, a video still to come, or one whose address we won't load reads nothing", () => {
    render(<VideoSlot video={null} title={TITLE} />);
    render(<VideoSlot video={{ status: "coming-soon" }} title={TITLE} />);
    render(<VideoSlot video={{ ...video(FILE), src: "javascript:alert(1)" }} title={TITLE} />);
    expect(asks).toEqual([]);
  });
});
