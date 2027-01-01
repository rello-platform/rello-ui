import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { helpVideoPhoneCss } from "../help-article/help-styles";
import type { HelpSlotVideo } from "../../lib/help-article";
import { VideoSlot } from "./VideoSlot";

/*
 * v3.4.0 (HELP PAGES 602): a phone plays the film made for it. jsdom loads no film and lays nothing out: which files are
 * asked for, and where things stand on the screen, were measured in Chrome, WebKit and Firefox (the KA report).
 */

const TITLE = "Add your logo";
const HOST = "https://help.example/rello/video/";
const PHONE = { src: `${HOST}c3753ab9.mp4`, poster: `${HOST}fa6924e1.webp`, width: 1080, height: 1350 };
const TODAY = {
  status: "ready" as const,
  src: `${HOST}6138532d.mp4`,
  poster: `${HOST}cbf542fd.webp`,
  captions: "/help/v.vtt",
  durationSeconds: 90,
  chapters: [
    { id: "open", title: "Open it", startSeconds: 0 },
    { id: "save", title: "Save it", startSeconds: 42 },
  ],
  transcript: [],
};
const slot = (...given: [phone?: unknown]) => <VideoSlot video={{ ...TODAY, phone: given.length ? given[0] : PHONE } as HelpSlotVideo} title={TITLE} />;
const today = <VideoSlot video={TODAY} title={TITLE} />;

let width = 375;
let errors: ReturnType<typeof vi.spyOn>;
let play: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  width = 375;
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: width <= parseFloat(q.split("max-width:")[1]!) }));
  vi.stubGlobal("fetch", () => new Promise(() => undefined));
  errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
  play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
});
afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const film = () => document.querySelector("video")!;
const stage = () => document.querySelector<HTMLElement>(".rha-vstage")!;
const sheet = () => document.querySelector("style[data-rello-help-phone-film-css]")?.textContent;
const names = () => [film().getAttribute("src"), film().getAttribute("poster")];
const PHONES = [PHONE.src, PHONE.poster];
const TODAYS = [TODAY.src, TODAY.poster];
/** React numbers its ids from render to render; everything else is compared as it is. */
const html = (host: Element) => host.innerHTML.replace(/[«:_]r[^"-]*?[»:_](?=-chapters)/g, "ID");
const resize = (w: number) => {
  width = w;
  act(() => void window.dispatchEvent(new Event("resize")));
};
const set = (name: "paused" | "readyState" | "error", value: unknown) => Object.defineProperty(film(), name, { configurable: true, value });

describe("which film a slot plays", () => {
  it.each([375, 639])("under 640 px (%i): the phone film with its still, in its own shape", (w) => {
    width = w;
    render(slot());
    expect(names()).toEqual(PHONES);
    expect(stage()).toHaveAttribute("data-phone-film", "on");
    expect(sheet()).toBe(helpVideoPhoneCss(PHONE));
    expect(errors).not.toHaveBeenCalled();
  });

  it.each([640, 768, 1280])("from 640 px (%i): today's film, and the page as it is without a phone film", (w) => {
    width = w;
    const withPhone = html(render(slot()).container);
    expect(names()).toEqual(TODAYS);
    cleanup();
    expect(withPhone).toBe(html(render(today).container));
  });

  it("the choice stands: neither a turned phone nor another window width swaps the film", () => {
    const { rerender } = render(slot());
    const first = film();
    resize(812);
    rerender(slot({ ...PHONE }));
    expect(names()).toEqual(PHONES);
    expect(film()).toBe(first);
    cleanup();
    width = 1280;
    const wide = render(slot());
    resize(375);
    wide.rerender(slot({ ...PHONE }));
    expect(names()).toEqual(TODAYS);
    expect(stage()).not.toHaveAttribute("data-phone-film");
  });

  it("drawn by the app itself, a phone's slot never names the computer film or its still (WebKit fetches a still named for a moment)", () => {
    const named: string[] = [];
    const real = Element.prototype.setAttribute;
    vi.spyOn(Element.prototype, "setAttribute").mockImplementation(function (this: Element, name: string, value: string) {
      if (this.tagName === "VIDEO") named.push(value);
      real.call(this, name, value);
    });
    render(slot());
    expect(named).toEqual(expect.arrayContaining(PHONES));
    expect(named.filter((v) => TODAYS.includes(v))).toEqual([]);
  });

  it.each<[string, () => unknown]>([
    ["has no matchMedia", () => vi.stubGlobal("matchMedia", undefined)],
    ["throws when asked", () => vi.stubGlobal("matchMedia", () => { throw new Error("no"); })],
  ])("a browser that %s gets today's film", (_, without) => {
    without();
    render(slot());
    expect(names()).toEqual(TODAYS);
  });
});

describe("a phone film that isn't usable", () => {
  it.each<[string, unknown]>([
    ["null", null],
    ["not an object", PHONE.src],
    ["no address", { ...PHONE, src: undefined }],
    ["an address on the page's own site (an older loader leaves it so)", { ...PHONE, src: "/rello/video/c3753ab9.mp4" }],
    ["a still on the page's own site", { ...PHONE, poster: "/rello/video/fa6924e1.webp" }],
    ["no still", { ...PHONE, poster: undefined }],
    ["a script for an address", { ...PHONE, src: "javascript:alert(1)" }],
    ["a mail address", { ...PHONE, src: "mailto:a@example.com" }],
    ["an address safeHelpHref refuses", { ...PHONE, src: `${HOST}\u0001.mp4` }],
    ["an address without a host", { ...PHONE, src: "https:///v.mp4" }],
    ["a still whose address has a query for a host", { ...PHONE, poster: "https://?still" }],
    ["a still whose address has a hash for a host", { ...PHONE, poster: "https://#" }],
    ["a film whose host no address can have", { ...PHONE, src: "https://bad host/a" }],
    ["no width", { ...PHONE, width: undefined }],
    ["a width of 0", { ...PHONE, width: 0 }],
    ["a height below 0", { ...PHONE, height: -1350 }],
    ["a height that is no number", { ...PHONE, height: Number.NaN }],
    ["a height without end", { ...PHONE, height: Number.POSITIVE_INFINITY }],
    ["a width in words", { ...PHONE, width: "1080" }],
  ])("%s: today's film as without one, and one line in the log", (_, phone) => {
    const { container, rerender } = render(slot(phone));
    rerender(<VideoSlot video={{ ...TODAY, phone, durationSeconds: undefined } as unknown as HelpSlotVideo} title={TITLE} />);
    rerender(slot(phone));
    expect(names()).toEqual(TODAYS);
    const got = html(container);
    expect(errors).toHaveBeenCalledTimes(1);
    expect(errors.mock.calls[0]).toEqual([expect.stringContaining("[rello-ui.video-slot] the phone film can't be used"), { title: TITLE, phone }]);
    cleanup();
    expect(got).toBe(html(render(today).container));
  });

  it("none at all (an older bundle): today's film, nothing in the log", () => {
    render(slot(undefined));
    expect(names()).toEqual(TODAYS);
    expect(document.body.innerHTML).not.toContain("phone-film");
    expect(errors).not.toHaveBeenCalled();
  });
});

describe("a phone film that can't be loaded", () => {
  const fail = () => act(() => void film().dispatchEvent(new Event("error")));
  const loaded = () => act(() => void film().dispatchEvent(new Event("loadedmetadata")));

  it("today's film takes its place in the same player, at the same second, playing on", () => {
    render(slot());
    const player = film();
    const focus = vi.spyOn(player, "focus");
    fireEvent.play(player);
    player.currentTime = 12.5;
    set("error", { code: 2 });
    fail();
    expect(film()).toBe(player);
    expect(names()).toEqual(TODAYS);
    expect(player.currentTime).toBe(12.5);
    expect(play).toHaveBeenCalledTimes(1);
    expect(focus).not.toHaveBeenCalled(); // it stays where the reader has it
    expect(stage()).not.toHaveAttribute("data-phone-film");
    expect(errors.mock.calls).toEqual([[expect.stringContaining("[rello-ui.video-slot] the phone film couldn't be loaded"), { title: TITLE, src: PHONE.src, code: 2 }]]);
  });

  it("a browser that lets go of the second while it loads is told it again", () => {
    render(slot());
    film().currentTime = 12.5;
    fail();
    film().currentTime = 0;
    loaded();
    expect(film().currentTime).toBe(12.5);
  });

  it("a chapter pressed before the film was there is where today's film starts", () => {
    render(slot());
    fireEvent.click(screen.getByRole("button", { name: /Save it/ }));
    film().currentTime = 0; // an engine that drops a seek made before loading
    fail();
    expect(film().currentTime).toBe(42);
    loaded();
    expect(film().currentTime).toBe(42);
  });

  it("Chrome says 'paused' at the error, and reports the pause after it: it was playing all the same", () => {
    render(slot());
    fireEvent.play(film());
    set("paused", true);
    fail();
    fireEvent.pause(film());
    expect(play).toHaveBeenCalledTimes(1);
  });

  it.each<[string, () => void]>([
    ["never started", () => undefined],
    ["stopped by the reader", () => { fireEvent.play(film()); fireEvent.pause(film()); }],
  ])("%s: it doesn't start by itself", (_, before) => {
    render(slot());
    before();
    fail();
    expect(names()).toEqual(TODAYS);
    expect(play).not.toHaveBeenCalled();
  });

  it("once: when today's film fails too, nothing more is done or logged", () => {
    render(slot());
    fireEvent.play(film());
    fail();
    fail();
    expect(names()).toEqual(TODAYS);
    expect(play).toHaveBeenCalledTimes(1);
    expect(errors).toHaveBeenCalledTimes(1);
  });

  it("today's film failing on a computer is as it was", () => {
    width = 1280;
    render(slot());
    fail();
    expect(names()).toEqual(TODAYS);
    expect(errors).not.toHaveBeenCalled();
  });

  it("another guide's phone film in the same slot is tried again", () => {
    const { rerender } = render(slot());
    fail();
    const other = { ...PHONE, src: `${HOST}feef5f79.mp4` };
    rerender(slot(other));
    expect(film().getAttribute("src")).toBe(other.src);
  });

  it.each([
    ["NotAllowedError", 2], // the browser wants a press: said in the log
    ["NotSupportedError", 1], // today's film fails too: as it is today
    ["AbortError", 1], // the reader stopped it meanwhile
  ])("play refused with %s: %i lines in the log, and nothing thrown", async (name, lines) => {
    play.mockImplementation(() => Promise.reject(new DOMException("no", name)));
    render(slot());
    fireEvent.play(film());
    fail();
    await act(async () => undefined);
    expect(errors).toHaveBeenCalledTimes(lines);
  });
});

describe("a page the server wrote", () => {
  const written = (what = slot()) => {
    const host = document.createElement("div");
    host.innerHTML = renderToString(what);
    document.body.append(host);
    return host;
  };
  const recovered = vi.fn();
  const takeOver = (host: Element, what = slot()) => act(async () => void hydrateRoot(host, what, { onRecoverableError: recovered }));

  it("names today's film for everybody, holds the phone film's room by a width rule, and takes it back without script", () => {
    const host = written();
    expect(names()).toEqual(TODAYS);
    expect(stage()).toHaveAttribute("data-phone-film", "by-width");
    expect(sheet()).toBe(helpVideoPhoneCss(PHONE));
    const rules = [...host.querySelectorAll("noscript")].map((n) => n.innerHTML).join("");
    expect(rules).toContain('.rha-vstage[data-phone-film] video{aspect-ratio:auto;max-height:none}');
    expect(rules).toContain(".rha-vbar{display:none}");
  });

  it("without a phone film it is as before: no rule, no mark", () => {
    const host = written(today);
    expect(host.innerHTML).not.toContain("phone-film");
  });

  it("taken over on a phone: the phone film, in the same player, without a warning", async () => {
    const host = written();
    const player = film();
    await takeOver(host);
    expect(film()).toBe(player);
    expect(names()).toEqual(PHONES);
    expect(stage()).toHaveAttribute("data-phone-film", "on");
    expect(play).not.toHaveBeenCalled();
    expect(recovered).not.toHaveBeenCalled();
    expect(errors).not.toHaveBeenCalled();
  });

  it("taken over on a computer: today's film, and nothing left of the phone film's rule", async () => {
    width = 1280;
    const host = written();
    await takeOver(host);
    expect(names()).toEqual(TODAYS);
    expect(host.querySelector("[data-phone-film],style[data-rello-help-phone-film-css]")).toBeNull();
    host.querySelector("noscript + div")!.before("|"); // the server's own noscripts stay: compared from the stage on
    const from = html(host).split("|")[1];
    cleanup();
    host.remove();
    const plain = written(today);
    await takeOver(plain, today);
    plain.querySelector("noscript + div")!.before("|");
    expect(from).toBe(html(plain).split("|")[1]);
    expect(recovered).not.toHaveBeenCalled();
  });

  it.each<[string, () => void]>([
    ["is playing", () => set("paused", false)],
    ["was started and stopped", () => (film().currentTime = 3)],
  ])("a film that %s before the script ran is left alone, in the room it has (a change would be heard)", async (_, started) => {
    const host = written();
    started();
    await takeOver(host);
    expect(names()).toEqual(TODAYS);
    expect(stage()).toHaveAttribute("data-phone-film", "by-width");
  });

  it("on a computer a film started before the script ran plays on too, and the mark goes", async () => {
    width = 1280;
    const host = written();
    set("paused", false);
    await takeOver(host);
    expect(names()).toEqual(TODAYS);
    expect(stage()).not.toHaveAttribute("data-phone-film");
  });

  it("a chapter in the address is where the phone film starts", async () => {
    window.history.replaceState(null, "", "/#video-save");
    Element.prototype.scrollIntoView = () => undefined;
    const host = written();
    await takeOver(host);
    expect(names()).toEqual(PHONES);
    film().currentTime = 0;
    act(() => void film().dispatchEvent(new Event("loadedmetadata")));
    expect(film().currentTime).toBe(42);
    delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
  });
});

/** React runs layout effects again when a part of the page that was put away (Suspense) is shown again. */
describe("a slot that is put away and shown again", () => {
  const pending = new Promise<never>(() => undefined);
  const Away = ({ away }: { away: boolean }) => (away ? React.use(pending) : null);
  const page = (away: boolean) => (
    <React.Suspense fallback="...">
      {slot()}
      <Away away={away} />
    </React.Suspense>
  );
  const awayAndBack = async (rerender: (ui: React.ReactElement) => void) => {
    await act(async () => rerender(page(true)));
    expect(film().style.display === "none" || film().closest("[style*='display: none']")).toBeTruthy();
    await act(async () => rerender(page(false)));
  };

  it.each([
    [375, 1280, PHONES],
    [1280, 375, TODAYS],
  ])("keeps the film it chose at %i when the window is %i by then", async (first, then, kept) => {
    width = first;
    const { rerender } = render(page(false));
    resize(then);
    await awayAndBack(rerender);
    expect(names()).toEqual(kept);
  });

  it("after a phone film that failed: the reader isn't taken back to that second", async () => {
    const { rerender } = render(page(false));
    fireEvent.play(film());
    film().currentTime = 12;
    fireEvent.error(film());
    expect(play).toHaveBeenCalledTimes(1);
    film().currentTime = 60;
    await awayAndBack(rerender);
    expect(film().currentTime).toBe(60);
    expect(play).toHaveBeenCalledTimes(1);
  });
});

describe("a phone film that fails while the slot is put away (HA-2465)", () => {
  const pending = new Promise<never>(() => undefined);
  const Away = ({ away }: { away: boolean }) => (away ? React.use(pending) : null);
  const page = (away: boolean) => (
    <React.Suspense fallback="...">
      {slot()}
      <Away away={away} />
    </React.Suspense>
  );
  const leave = () => act(async () => shownPage.rerender(page(true)));
  const back = () => act(async () => shownPage.rerender(page(false)));
  let shownPage: ReturnType<typeof render>;
  beforeEach(() => void (shownPage = render(page(false))));
  /** What a browser does with a film that fails unseen: the error stays on the film, the event has nobody to hear it. */
  const failUnseen = () => {
    set("paused", true);
    set("error", { code: 4 });
    film().dispatchEvent(new Event("error"));
    film().dispatchEvent(new Event("pause"));
  };

  it("today's film is there on return, at the same second, playing on, and it is said once", async () => {
    const player = film();
    fireEvent.play(player);
    player.currentTime = 12.5;
    await leave();
    failUnseen();
    let asked: unknown[] = [];
    play.mockImplementation(() => {
      asked = [...names(), film().currentTime];
      return Promise.resolve();
    });
    await back();
    expect(film()).toBe(player);
    expect(names()).toEqual(TODAYS);
    expect(player.currentTime).toBe(12.5);
    expect(play).toHaveBeenCalledTimes(1);
    expect(asked).toEqual([...TODAYS, 12.5]); // it is today's film that is told to play, not the one that failed
    expect(errors.mock.calls).toEqual([[expect.stringContaining("the phone film couldn't be loaded"), { title: TITLE, src: PHONE.src, code: 4 }]]);
  });

  it("when today's film fails too, there is no loop, seen or unseen", async () => {
    fireEvent.play(film());
    await leave();
    failUnseen();
    await back();
    fireEvent.error(film());
    await leave();
    failUnseen();
    await back();
    expect(names()).toEqual(TODAYS);
    expect(play).toHaveBeenCalledTimes(1);
    expect(errors).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["was playing", true],
    ["stood still", false],
  ])("HA-2490: also under StrictMode, which runs every effect twice, it is handled once (the film %s)", async (_, playing) => {
    cleanup();
    const strict = (away: boolean) => <React.StrictMode>{page(away)}</React.StrictMode>;
    const { rerender } = render(strict(false));
    const player = film();
    fireEvent.play(player);
    if (!playing) fireEvent.pause(player);
    player.currentTime = 21.25;
    await act(async () => rerender(strict(true)));
    failUnseen();
    const told: string[] = [];
    const which = () => (names()[0] === PHONE.src ? "phone" : "today");
    play.mockImplementation(() => {
      told.push(`play ${which()} at ${player.currentTime}`);
      return Promise.resolve();
    });
    errors.mockImplementation(() => void told.push(`log on ${which()}`));
    const real = Element.prototype.setAttribute;
    vi.spyOn(Element.prototype, "setAttribute").mockImplementation(function (this: Element, name: string, value: string) {
      real.call(this, name, value);
      if (this !== player || name !== "src") return;
      told.push(`source ${which()}`);
      set("error", null); // what a browser does with a new address
      player.currentTime = 0;
    });
    await act(async () => rerender(strict(false)));
    expect(film()).toBe(player);
    expect(told).toEqual(["log on phone", "source today", ...(playing ? ["play today at 21.25"] : [])]);
    expect(player.currentTime).toBe(21.25);
    // and when today's film fails too, nothing more is done or said, seen or unseen
    fireEvent.error(player);
    await act(async () => rerender(strict(true)));
    failUnseen();
    await act(async () => rerender(strict(false)));
    expect(told).toHaveLength(playing ? 3 : 2);
  });

  it("a film that stood still when the slot was put away doesn't start", async () => {
    fireEvent.play(film());
    fireEvent.pause(film());
    await leave();
    failUnseen();
    await back();
    expect(names()).toEqual(TODAYS);
    expect(play).not.toHaveBeenCalled();
  });

  it("a film that was stopped unseen and fails later doesn't start; one that plays on does", async () => {
    fireEvent.play(film());
    await leave();
    set("paused", true);
    await back();
    fireEvent.error(film());
    expect(play).not.toHaveBeenCalled();
    cleanup();
    shownPage = render(page(false));
    await leave();
    set("paused", false); // started from the keyboard's play key
    await back();
    fireEvent.error(film());
    expect(play).toHaveBeenCalledTimes(1);
  });
});

/** Another guide without a reload: the slot stays, its film is another one. */
describe("what belongs to one film ends with it (HA-2466, HA-2469)", () => {
  const PHONE_B = { ...PHONE, src: `${HOST}feef5f79.mp4`, poster: `${HOST}a6e51527.webp` };
  const B = { ...TODAY, src: `${HOST}b4549182.mp4`, poster: `${HOST}c87b0bb3.webp`, phone: PHONE_B };
  const guide = (video: unknown, title = TITLE) => <VideoSlot video={video as HelpSlotVideo | null} title={title} />;
  const A = { ...TODAY, phone: PHONE };
  const PHONES_B = [PHONE_B.src, PHONE_B.poster];

  it("a chapter asked for in one guide isn't where the next guide's film starts", () => {
    const { rerender } = render(guide(A));
    fireEvent.click(screen.getByRole("button", { name: /Save it/ }));
    rerender(guide(B, "B"));
    expect(film().currentTime).toBe(0);
    fireEvent(film(), new Event("loadedmetadata"));
    expect(film().currentTime).toBe(0);
  });

  it("a film that fails as the next guide comes starts nothing there", () => {
    const { rerender } = render(guide(A));
    fireEvent.play(film());
    act(() => {
      film().dispatchEvent(new Event("error"));
      rerender(guide(B, "B"));
    });
    expect(names()).toEqual(PHONES_B);
    expect(play).not.toHaveBeenCalled();
  });

  it("back at a guide whose phone film failed, it is tried again", () => {
    const { rerender } = render(guide(A));
    fireEvent.error(film());
    expect(names()).toEqual(TODAYS);
    rerender(guide(B, "B"));
    expect(names()).toEqual(PHONES_B);
    rerender(guide(A));
    expect(names()).toEqual(PHONES);
  });

  it.each<[string, unknown, number, number, string[]]>([
    ["nothing", null, 1280, 375, PHONES],
    ["nothing", null, 375, 1280, TODAYS],
    ["a card", { status: "coming-soon" }, 1280, 375, PHONES],
    ["a video that can't be shown", { ...A, captions: "" }, 1280, 375, PHONES],
    ["another film", B, 1280, 375, PHONES],
  ])("after %s, the width is the one at which the film is first shown (%#)", (_, before, was, now, kept) => {
    width = was;
    const { rerender } = render(guide(before));
    resize(now);
    rerender(guide(A));
    expect(names()).toEqual(kept);
  });

  it("a film started before the script ran speaks for itself only", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    host.innerHTML = renderToString(guide(A));
    set("paused", false);
    let root!: ReturnType<typeof hydrateRoot>;
    await act(async () => void (root = hydrateRoot(host, guide(A))));
    expect(names()).toEqual(TODAYS);
    await act(async () => root.render(guide(B, "B")));
    expect(names()).toEqual(PHONES_B);
    await act(async () => root.unmount());
  });

  it("an equal new video, other words or another title keep the film as it stands", () => {
    const { rerender } = render(guide(A));
    const player = film();
    fireEvent.click(screen.getByRole("button", { name: /Save it/ }));
    rerender(<VideoSlot video={{ ...A, phone: { ...PHONE } } as HelpSlotVideo} title="Other" copy={{ chapters: "Parts" }} />);
    expect(film()).toBe(player);
    film().currentTime = 0;
    fireEvent(film(), new Event("loadedmetadata"));
    expect(film().currentTime).toBe(42);
  });

  it("captions a reader turned off stay off in the next guide, and its buttons are there at once", () => {
    const { rerender } = render(guide(A));
    fireEvent.click(screen.getByRole("button", { name: "Captions on" }));
    rerender(guide(B, "B"));
    expect(screen.getByRole("button", { name: "Captions off" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Captions off" }));
    rerender(guide(A));
    expect(screen.getByRole("button", { name: "Captions on" })).toBeVisible();
  });

  it("a problem is said once, also when the reader comes back to the guide", () => {
    const bad = { ...A, phone: null };
    const { rerender } = render(guide(bad));
    rerender(guide(B, "B"));
    rerender(guide(bad));
    expect(errors).toHaveBeenCalledTimes(1);
  });
});

describe("the phone film's sheet", () => {
  it("gives the film's shape by width before the choice (on a screen, not on paper), and at every width after it", () => {
    const room = "aspect-ratio:1080 / 1350;max-height:100vh;max-height:100svh";
    const css = helpVideoPhoneCss(PHONE);
    expect(css).toContain(`@media screen and (max-width: 639.98px){.rha-vstage[data-phone-film="by-width"] video{${room}}}`);
    expect(css).toContain(`\n.rha-vstage[data-phone-film="on"] video{${room}}`);
  });
});
