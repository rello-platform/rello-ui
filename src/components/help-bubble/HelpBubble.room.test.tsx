/**
 * v3.6.0 (HELP PAGES R-234 to R-238): on a phone the page gets room below it for the round help button alone, as one sum
 * with the Setup Guide's. jsdom has no layout, so a page's length, the windows and the button's place are worked out here
 * from what the package writes; the pictures in real browsers are the proof of the geometry. What counts is where the
 * content ends, an empty element; the box it stands in may be taller (`least`), fixed (`fixed`) or filled (`fills`).
 */
import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HelpBubble, type HelpBubbleProps } from "./HelpBubble";
import { SetupGuide, SetupGuideLayout } from "../setup-guide/SetupGuide";
import { SETUP_GUIDE_STATE_INITIAL, type SetupGuideState } from "../../lib/setup-guide";

const LARGE = 812; // the upright window with the phone's bars away
let large: number; // the same, as the phone is held
let inner: number; // the window as it is now
let width: number;
let content: number; // where the page's content ends, with no room of anybody's
let least: number; // the element that gets the room is stretched to at least this (min-height, border-box)
let fixed: number | null; // or has this height, whatever is in it
let fills: boolean; // and its content is as high as what is left inside that box (height:100%)
let after: number; // how much of the content follows the last guide page that is drawn
let over: number; // something hangs this far out over its end
let scrolled: number; // how far the reader has scrolled the document
let safe: number;
let drawn: boolean; // the app's CSS lets the round button be drawn
let readable: boolean;
/** Who watches what, over all the tests: nobody may be left behind. */
const observers = new Map<() => void, Element[]>();
const tellWhoWatches = (of: string) => act(() => observers.forEach((els, tell) => els.some((x) => x.matches(of)) && tell()));
let writes: string[];
let touches: number; // how often the element's style was written at all, a room taken off and put back at once included

const host = () => document.querySelector<HTMLElement>("[data-setup-guide-content]") ?? document.body;
const room = () => host().style.marginBottom;
const px = (v: string) => parseFloat(v) || 0;
const drawnArticles = () => Array.from(document.querySelectorAll<HTMLElement>(".rha-page")).filter((a) => !a.closest("[hidden]"));
const articleEnd = () => (drawnArticles().length ? 88 + safe : 0);
/** What is written on the element, or else what the app's CSS gives it: below the content, inside the box. */
const padding = () => px(host().style.paddingBottom || window.getComputedStyle(host()).paddingBottom);
const end = () => (fills ? fixed! - padding() : content + articleEnd());
const edge = () => fixed ?? Math.max(least, end() + padding());
const pageNow = () => Math.max(inner, edge() + px(room()), end() + over);
/** The browser cuts the place back to the page's end as soon as the layout is read. */
const place = () => (scrolled = Math.min(scrolled, pageNow() - inner));
const scrollTo = vi.fn((to: { top: number }) => void (scrolled = to.top));

const frames = async (n = 6) => {
  for (let i = 0; i < n; i++) await act(async () => void (await new Promise((r) => requestAnimationFrame(() => setTimeout(r)))));
};
/** Something of the page changed its length: the browser tells whoever watches. */
const lengthIs = async (next: number) => {
  content = next;
  tellWhoWatches("body");
  await frames();
};
const windowIs = async (w: number, h: number, bars = 0) => {
  large = h + bars;
  width = w;
  inner = h;
  act(() => void window.dispatchEvent(new Event("resize")));
  await frames();
};

beforeEach(() => {
  [inner, large, width, content, safe, drawn, readable] = [LARGE, LARGE, 375, 2000, 0, true, true];
  [least, fixed, fills, after, over, scrolled] = [0, null, false, 0, 0, 0];
  [writes, touches] = [[], 0];
  window.localStorage.clear();
  vi.stubGlobal("ResizeObserver", class {
    tell: () => void;
    constructor(cb: () => void) { this.tell = cb; }
    observe(el: Element) { observers.set(this.tell, [...(observers.get(this.tell) ?? []), el]); }
    unobserve(el: Element) { observers.set(this.tell, (observers.get(this.tell) ?? []).filter((x) => x !== el)); }
    disconnect() { observers.delete(this.tell); }
  });
  Object.defineProperty(window, "innerWidth", { configurable: true, get: () => width });
  Object.defineProperty(window, "innerHeight", { configurable: true, get: () => inner });
  Object.defineProperty(window, "matchMedia", { configurable: true, writable: true, value: (q: string) => ({ matches: q.includes("max-width") && width <= 640, media: q, addEventListener: vi.fn(), removeEventListener: vi.fn() }) });
  vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(function (this: Element) { return this === document.documentElement && readable ? pageNow() : 0; });
  vi.spyOn(Element.prototype, "scrollTop", "get").mockImplementation(function (this: Element) { return this === document.documentElement ? place() : 0; });
  Object.defineProperty(Element.prototype, "scrollTo", { configurable: true, value: scrollTo });
  scrollTo.mockClear();
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (this: HTMLElement) {
    if (this.style.height.endsWith("vh")) return large;
    return this.matches(".rhb-launcher") && drawn ? 56 : 0;
  });
  const real = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
    const s = real(el, pseudo);
    const lift = el.matches(".rhb-launcher") ? (el as HTMLElement).style.getPropertyValue("--rhb-bottom") : null;
    // "calc(env(safe-area-inset-bottom, 0px) + 16px)" at rest, "76px" above the guide
    if (lift !== null) return new Proxy(s, { get: (t, k) => (k === "bottom" ? `${(lift.includes("env(") ? safe : 0) + px(lift.match(/([\d.]+)px\)?$/)![1]!)}px` : Reflect.get(t, k, t)) });
    if (el.matches(".rha-page")) return new Proxy(s, { get: (t, k) => (k === "paddingBottom" ? `${articleEnd()}px` : Reflect.get(t, k, t)) });
    return s;
  });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    // the element the package looks at; one that isn't the last any more stands somewhere up in the page
    if (this.matches("body > [aria-hidden=true], [data-setup-guide-content] > [aria-hidden=true]")) {
      const top = readable ? (this === this.parentElement!.lastElementChild ? end() : 10) - place() : 0;
      return { top, bottom: top, height: 0, left: 0, right: width, width, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    }
    if (this.matches(".rha-page")) {
      const drawn = drawnArticles(), last = drawn.at(-1) === this;
      let bottom = this.closest("[data-over]") ? px(this.closest<HTMLElement>("[data-over]")!.dataset.over!) : end() - after - (last ? 0 : 600) - place();
      for (let p = this.parentElement!; last && p !== host() && p !== document.body; p = p.parentElement!) bottom -= px(p.style.paddingBottom);
      const height = drawn.includes(this) ? 300 : 0;
      return { top: bottom - height, bottom: height ? bottom : 0, height, left: 0, right: width, width, x: 0, y: bottom - height, toJSON: () => ({}) } as DOMRect;
    }
    if (this.matches("[data-tall]")) return { top: 0, bottom: 120, height: 120, left: 0, right: width, width, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
    const from = this.matches(".sg-pill") ? [64, 48] : this.matches(".sg-card") ? [312, 300] : [0, 0];
    return { top: inner - from[0]!, bottom: inner - from[0]! + from[1]!, height: from[1]!, left: 100, right: 340, width: from[1] ? 240 : 0, x: 100, y: 0, toJSON: () => ({}) } as DOMRect;
  });
});
afterEach(() => {
  cleanup();
  document.body.removeAttribute("style");
  Reflect.deleteProperty(Element.prototype, "scrollTo"); // jsdom has none
  // @ts-expect-error jsdom has no matchMedia; tests add one
  delete window.matchMedia;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const Bubble = (p: Partial<HelpBubbleProps>) => <HelpBubble appSlug="app" userId="u1" send={vi.fn()} {...p} />;
let turn: (next: Partial<SetupGuideState>) => void;
function WithGuide({ layout, from, bubble = true, page = "page" }: { layout?: boolean; from: Partial<SetupGuideState>; bubble?: boolean; page?: React.ReactNode }) {
  const [state, setState] = React.useState<SetupGuideState>({ ...SETUP_GUIDE_STATE_INITIAL, later: [], started: true, currentStepId: "a", ...from });
  turn = (next) => setState((was) => ({ ...was, ...next }));
  const guide = <SetupGuide steps={[{ id: "a", title: "A", required: true, href: "/a", findPath: [], section: "section:a", coach: { find: "Find.", tip: "Tip.", todo: ["Do."] }, done: false }]} state={state} onStateChange={setState} onNavigate={vi.fn()} />;
  return <>{layout ? <SetupGuideLayout guide={guide}>{page}</SetupGuideLayout> : guide}{bubble ? <Bubble /> : null}</>;
}
/** Every room the page has had from here on, in order. */
const watchRoom = () => {
  writes = [room()];
  touches = 0;
  const look = new MutationObserver((records) => {
    touches += records.length;
    if (writes.at(-1) !== room()) writes.push(room());
  });
  look.observe(host(), { attributes: true, attributeFilter: ["style"] });
  return () => look.disconnect();
};

describe("v3.6.0: on a phone the page ends above the round help button alone", () => {
  it("no guide, no layout: the body gets it, on top of its own margin, and has its own back when the bubble leaves", async () => {
    Object.assign(document.body.style, { margin: "8px", paddingBottom: "10px" });
    const { unmount } = render(<Bubble />);
    await frames();
    expect([room(), document.body.style.marginRight, document.body.style.paddingBottom]).toEqual(["80px", "8px", "10px"]);
    unmount();
    expect([room(), document.body.style.marginRight, document.body.style.paddingBottom]).toEqual(["8px", "8px", "10px"]);
  });

  it("the body's padding is the app's: changed while the button is there, it stays as it is when the button leaves", async () => {
    document.body.style.paddingBottom = "4px";
    const { unmount } = render(<Bubble />);
    await frames();
    document.body.style.paddingBottom = "68px"; // a bar of the app's own
    await lengthIs(1800);
    unmount();
    expect([room(), document.body.style.paddingBottom]).toEqual(["", "68px"]);
  });

  it("with the layout: its content gets it, also when the bubble is drawn outside the layout; the body gets nothing", async () => {
    render(<><SetupGuideLayout guide={null}>page</SetupGuideLayout><Bubble /></>);
    await frames();
    expect([room(), document.body.style.marginBottom]).toEqual(["72px", ""]);
    expect(document.querySelectorAll("[data-setup-guide-content] > [aria-hidden=true]")).toHaveLength(1); // the layout's own
  });

  it("in React's StrictMode: once, and nothing stays behind", async () => {
    const { unmount } = render(<React.StrictMode><SetupGuideLayout guide={null}>page</SetupGuideLayout><Bubble /></React.StrictMode>);
    await frames();
    expect(room()).toBe("72px");
    unmount();
    expect([document.body.style.marginBottom, observers.size]).toEqual(["", 0]);
  });

  it("the layout leaves the page: the body takes over, and a bubble mounted late gets its room", async () => {
    const view = (layout: boolean, bubble: boolean) => <>{layout ? <SetupGuideLayout guide={null}>page</SetupGuideLayout> : null}{bubble ? <Bubble key="b" /> : null}</>;
    const { rerender } = render(view(true, false));
    await frames();
    expect(room()).toBe("");
    rerender(view(true, true));
    await frames();
    expect(room()).toBe("72px");
    rerender(view(false, true));
    await frames();
    expect(document.body.style.marginBottom).toBe("72px");
  });

  it("measured from where the button stands: the app's lift and the safe area are in it", async () => {
    const { rerender } = render(<Bubble bottomOffset={80} />);
    await frames();
    expect(room()).toBe("152px");
    safe = 34;
    rerender(<Bubble bottomOffset={0} />);
    await frames();
    expect(room()).toBe("106px");
  });

  it("the panel opened and closed: the room stays; the bubble taken away with its panel open: it goes", async () => {
    const { unmount } = render(<Bubble />);
    await frames();
    const stop = watchRoom();
    fireEvent.click(screen.getByRole("button", { name: /^Open help/ }));
    await frames();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    await frames();
    fireEvent.click(screen.getByRole("button", { name: /^Open help/ }));
    await frames();
    stop();
    expect(writes).toEqual(["72px"]);
    unmount();
    expect(room()).toBe("");
  });

  it("taken away just as its button changed: no room comes back a frame later", async () => {
    const { unmount } = render(<Bubble />);
    await frames();
    tellWhoWatches(".rhb-launcher");
    unmount();
    await frames();
    expect(room()).toBe("");
  });

  it("where the app's CSS draws no round button: none, and it follows", async () => {
    drawn = false;
    render(<Bubble />);
    await frames();
    expect(room()).toBe("");
    drawn = true;
    tellWhoWatches(".rhb-launcher");
    await frames();
    expect(room()).toBe("72px");
  });

  it("wider than a phone: none, and a phone turned on its side gives it back", async () => {
    await windowIs(768, 1024);
    render(<Bubble />);
    await frames();
    expect(room()).toBe("");
    await windowIs(375, LARGE);
    expect(room()).toBe("72px");
    await windowIs(844, 390);
    expect(room()).toBe("");
  });
});

describe("v3.6.0: one sum with the Setup Guide", () => {
  it.each([["the layout's content", true], ["the body", false]])("minimized, then closed, on %s: the taller of the two, straight from 132 to 72", async (_n, layout) => {
    render(<WithGuide layout={layout} from={{ minimized: true }} />);
    await frames();
    expect(room()).toBe("132px");
    const stop = watchRoom();
    act(() => turn({ closedEarly: true }));
    await frames();
    act(() => turn({ closedEarly: undefined }));
    await frames();
    stop();
    expect(writes).toEqual(["132px", "72px", "132px"]);
  });
});

describe("v3.6.0: a screen that is one window high gains no second scroll (R-235 A, R-236)", () => {
  it.each([["the button alone", { closedEarly: true }], ["the guide minimized", { minimized: true }]])("%s: none", async (_n, from) => {
    content = LARGE;
    render(<WithGuide layout from={from} />);
    await frames();
    expect([room(), pageNow()]).toEqual(["", LARGE]);
  });

  it("the guide minimized, with no help button on the page: none", async () => {
    content = LARGE;
    render(<WithGuide layout from={{ minimized: true }} bubble={false} />);
    await frames();
    expect(room()).toBe("");
  });

  it("the open card's room stays as it was; minimized again: gone", async () => {
    content = LARGE;
    render(<WithGuide layout from={{}} />);
    await frames();
    expect(room()).toBe("380px");
    act(() => turn({ minimized: true }));
    await frames();
    expect(room()).toBe("");
  });

  it.each([[790, ""], [830, "72px"]])("the address bar comes and goes over a page of %i px: the room stands still", async (length, expected) => {
    content = length;
    inner = 700;
    render(<Bubble />);
    await frames();
    const stop = watchRoom();
    for (const h of [LARGE, 760, 700, LARGE]) {
      await windowIs(375, h, LARGE - h);
      await lengthIs(length);
    }
    stop();
    expect(writes).toEqual([expected]);
  });

  it("a phone turned on its side: the window is measured anew", async () => {
    content = 700;
    render(<Bubble />);
    await frames();
    expect(room()).toBe("");
    await windowIs(568, 320);
    expect(room()).toBe("72px");
    await windowIs(375, LARGE);
    expect(room()).toBe("");
  });

  it("data arrives late, or the next page is a one-window screen: decided again, once each time", async () => {
    content = 600;
    render(<WithGuide layout from={{ minimized: true }} />);
    await frames();
    const stop = watchRoom();
    content = 1500;
    tellWhoWatches("body");
    expect(room()).toBe(""); // in the next frame: an answer inside the notice is a loop to the browser, which reports it
    await frames();
    await lengthIs(1500);
    await lengthIs(LARGE);
    await lengthIs(LARGE);
    stop();
    expect(writes).toEqual(["", "132px", ""]);
  });

  it("an article about as long as the window: its own 88 px and the room don't take turns", async () => {
    content = LARGE - 50; // with its 88 px it is longer than the window, without them it isn't
    render(<><div className="rha-page">article</div><Bubble /></>);
    await frames();
    const stop = watchRoom();
    for (let i = 0; i < 5; i++) await lengthIs(LARGE - 50);
    stop();
    expect(writes).toEqual([""]);
    expect(articleEnd()).toBe(88);
  });

  const save = <button data-tall="">Save</button>, article = <div className="rha-page" />;
  it.each<[string, React.ReactNode, number, string, string]>([
    ["ends the page", article, 0, "", "60px"],
    ["ends the page in an app's own padding, scrolled or not", <main key="a" style={{ paddingBottom: 8 }}><div style={{ paddingBottom: 24 }}>{article}</div></main>, 0, "", "60px"],
    ["ends the page to the pixel", article, 1, "", "60px"],
    ["is the last of two", <div key="a">{article}{article}</div>, 0, "", "60px"],
    ["ends the page, with another one behind it that isn't drawn", <div key="a">{article}<div hidden>{article}</div></div>, 0, "", "60px"],
    ["has a little below it", article, 2, "72px", "132px"],
    ["has a footer below it", <div key="a"><div>{article}</div><footer data-tall="" /></div>, 120, "72px", "132px"],
    ["has a button below it in a wrapper without a box", <div key="a">{article}<div style={{ display: "contents" }}>{save}</div></div>, 44, "72px", "132px"],
    ["has bare text below it", <div key="a">{article}the last words</div>, 27, "72px", "132px"],
    ["isn't drawn, and was kept after the page's own end", <div key="a">{save}<div hidden>{article}</div></div>, 0, "72px", "132px"],
    ["lies over the page, lower than its end", <div key="a">{save}<div data-over="1900" style={{ position: "fixed" }}>{article}</div></div>, 0, "72px", "132px"],
    ["lies over the page", <div key="a">{save}<div data-over="340" style={{ position: "fixed" }}>{article}</div></div>, 0, "72px", "132px"],
  ])("a guide page that %s: its own 88 px never change, and the room gives way only where it ends the page", async (_n, page, follows, button, minimized) => {
    after = follows;
    scrolled = 300;
    const { unmount } = render(<><SetupGuideLayout guide={null}>{page}</SetupGuideLayout><Bubble /></>);
    await frames();
    expect([room(), articleEnd()]).toEqual([button, drawnArticles().length ? 88 : 0]);
    unmount();
    const guide = <SetupGuide steps={[{ id: "a", title: "A", required: true, href: "/a", findPath: [], section: "section:a", coach: { find: "Find.", tip: "Tip.", todo: ["Do."] }, done: false }]} state={{ ...SETUP_GUIDE_STATE_INITIAL, later: [], started: true, currentStepId: "a", minimized: true }} onStateChange={vi.fn()} onNavigate={vi.fn()} />;
    render(<><SetupGuideLayout guide={guide}>{page}</SetupGuideLayout><Bubble /></>);
    await frames();
    expect([room(), articleEnd()]).toEqual([minimized, drawnArticles().length ? 88 : 0]);
  });

  it.each([["the button alone", { closedEarly: true }, ""], ["the guide minimized", { minimized: true }, "60px"]])("%s: an app's own padding on the layout's content lies below the end, so a guide page still ends the page, at every look", async (_n, from, expected) => {
    const rule = document.head.appendChild(document.createElement("style"));
    rule.textContent = "[data-setup-guide-content]{padding-bottom:64px}";
    render(<WithGuide layout from={from} page={<div className="rha-page" />} />);
    await frames();
    const stop = watchRoom();
    for (let i = 0; i < 3; i++) await lengthIs(2000);
    stop();
    rule.remove();
    expect(writes).toEqual([expected]);
  });

  it("the minimized guide needs less than an article already has: nothing, and never less than nothing", async () => {
    render(<><div className="rha-page" /><WithGuide from={{ minimized: true }} bubble={false} /></>);
    await frames();
    expect([room(), articleEnd()]).toEqual(["", 88]);
  });

  it("a length that can't be read counts as longer", async () => {
    readable = false;
    render(<Bubble />);
    await frames();
    expect(room()).toBe("72px");
  });
});

describe("v3.6.0: what we write can't turn the answer round (R-237, R-238)", () => {
  const alone = { closedEarly: true }, small = { minimized: true };
  /** The browser tells of a change, again and again: what an endless coming and going needs. */
  const again = async () => {
    for (let i = 0; i < 4; i++) {
      tellWhoWatches("body");
      await frames(2);
    }
  };

  it.each([["the button alone", alone], ["the guide minimized", small]])("%s: something hangs over the end of a one-window page: none, and it stays so", async (_n, from) => {
    [content, over] = [LARGE, 20];
    render(<WithGuide layout from={from} />);
    await frames();
    const stop = watchRoom();
    await again();
    stop();
    expect([writes, pageNow()]).toEqual([[""], LARGE + 20]);
  });

  it("a body as high as the window with a long article in it: none, and the article keeps its 88 px", async () => {
    [content, fixed] = [3000, LARGE];
    render(<><div className="rha-page">article</div><Bubble /></>);
    await frames();
    const stop = watchRoom();
    await again();
    stop();
    expect([writes, articleEnd()]).toEqual([[""], 88]);
  });

  it.each([["stretched", 1], ["fixed", 0]])("a box %s to more than the window with little in it: none, until its content is longer than the window", async (_n, stretched) => {
    [content, least, fixed] = [500, LARGE + 72, stretched ? null : LARGE + 72];
    render(<Bubble />);
    await frames();
    const stop = watchRoom();
    await again();
    await lengthIs(852);
    await again();
    stop();
    expect(writes).toEqual(["", "72px"]);
  });

  it.each([["the button alone", alone, "72px"], ["the guide minimized", small, "132px"]])("%s: a box of a height of its own, filled by what is in it: the room makes nothing in it smaller, and stands still", async (_n, from, expected) => {
    [fixed, fills] = [LARGE + 40, true];
    render(<WithGuide from={from} />);
    await frames();
    const stop = watchRoom();
    await again();
    stop();
    expect([writes, touches, end()]).toEqual([[expected], 0, LARGE + 40]);
  });

  it.each([["the layout's content", true], ["the body", false]])("the next screen in the same place, %s, is one window high: the last one's room goes, also when both boxes measure the same", async (_n, layout) => {
    [content, least] = [852, LARGE + 72];
    render(<WithGuide layout={layout} from={alone} />);
    await frames();
    expect(room()).toBe("72px");
    [least] = [0];
    await lengthIs(LARGE);
    expect([room(), pageNow()]).toEqual(["", LARGE]);
  });

  it("without a layout a router puts the next page behind the element: it moves to the end, once, and the answer is that page's", async () => {
    content = 600;
    render(<Bubble />);
    await frames();
    expect(room()).toBe("");
    const next = document.body.appendChild(document.createElement("main"));
    const added = vi.fn();
    const look = new MutationObserver((records) => records.forEach(added));
    look.observe(document.body, { childList: true });
    await lengthIs(1500);
    await again();
    look.disconnect();
    expect([room(), next.nextElementSibling]).toEqual(["72px", document.body.lastElementChild]);
    expect(added).toHaveBeenCalledTimes(2); // taken from its place, put at the end
    next.remove();
  });

  it("an app that keeps an element of its own last in the body: the two don't take turns without end", async () => {
    render(<Bubble />);
    await frames();
    const mine = document.body.appendChild(document.createElement("div"));
    let back = 0;
    const app = new MutationObserver(() => {
      if (document.body.lastElementChild === mine) return;
      back += 1;
      document.body.appendChild(mine);
    });
    app.observe(document.body, { childList: true });
    await lengthIs(1500);
    await frames(20);
    app.disconnect();
    expect([back, room()]).toEqual([1, "72px"]);
    mine.remove();
  });

  it("the page gets short enough for the window while the reader is at its end: the room goes, and nobody scrolls", async () => {
    content = 1000;
    render(<Bubble />);
    await frames();
    scrolled = pageNow() - inner;
    await lengthIs(800); // 872 with the room, which goes
    expect([room(), place(), scrollTo.mock.calls.length]).toEqual(["", 0, 0]);
  });

  it("another element gets the room: asked about that one", async () => {
    const view = (layout: boolean) => <>{layout ? <SetupGuideLayout guide={null}>page</SetupGuideLayout> : null}<Bubble key="b" /></>;
    content = 900;
    const { rerender } = render(view(false));
    await frames();
    expect(room()).toBe("72px");
    content = LARGE;
    rerender(view(true));
    await frames();
    expect([room(), document.body.style.marginBottom]).toEqual(["", ""]);
  });

  it("an app's own rule pads the layout's content while the guide's card is open, and lets go later: the room is there once, and the app's is never the page's length", async () => {
    const rule = document.head.appendChild(document.createElement("style"));
    rule.textContent = "[data-setup-guide-content]{padding-bottom:380px;margin-right:356px}";
    content = LARGE;
    render(<WithGuide layout from={{}} />);
    await frames();
    expect([room(), pageNow()]).toEqual(["380px", LARGE + 380]);
    expect(window.getComputedStyle(host()).marginRight).toBe("356px"); // an app's place for the docked column
    act(() => turn({ minimized: true }));
    await frames();
    expect([room(), host().style.paddingBottom]).toEqual(["", ""]);
    await again();
    expect([room(), pageNow()]).toEqual(["", LARGE + 380]);
    rule.textContent = "";
    await again();
    expect([room(), pageNow()]).toEqual(["", LARGE]);
    rule.remove();
  });

  it("an app's own padding on the layout's content gives way to the room, written in the element or in a rule, and comes back", async () => {
    const rule = document.head.appendChild(document.createElement("style"));
    rule.textContent = "[data-setup-guide-content]{padding-bottom:64px}";
    const { rerender } = render(<><SetupGuideLayout guide={null}>page</SetupGuideLayout><Bubble /></>);
    await frames();
    expect([room(), padding()]).toEqual(["72px", 0]);
    rerender(<SetupGuideLayout guide={null}>page</SetupGuideLayout>);
    await frames();
    expect([room(), padding()]).toEqual(["", 64]);
    rule.remove();
  });

  it("the body's own margin is another at another width: read anew, with the same room on top", async () => {
    const own = document.head.appendChild(document.createElement("style"));
    own.textContent = "body{margin-bottom:10px}";
    render(<Bubble />);
    await frames();
    expect(room()).toBe("82px");
    own.textContent = "body{margin-bottom:20px}";
    await windowIs(430, LARGE);
    expect(room()).toBe("92px");
    own.remove();
  });

  it.each([["the layout's content", true], ["the body", false]])("%s: read wherever the reader has scrolled to; the room isn't touched and nobody scrolls", async (_n, layout) => {
    content = 1000;
    render(<>{layout ? <SetupGuideLayout guide={null}>page</SetupGuideLayout> : null}<Bubble /></>);
    await frames();
    const stop = watchRoom();
    scrolled = 1000 + 72 - LARGE;
    await lengthIs(1100);
    await lengthIs(990);
    await lengthIs(814); // the last length that is longer
    stop();
    expect([writes, touches, scrollTo.mock.calls.length]).toEqual([["72px"], 0, 0]);
  });

  it("the guide's open card on a one-window page: its room isn't taken off to look", async () => {
    content = LARGE;
    render(<WithGuide layout from={{}} />);
    await frames();
    const stop = watchRoom();
    await lengthIs(700);
    await again();
    stop();
    expect([writes, touches]).toEqual([["380px"], 0]);
  });

  it("the window made higher and lower at the same width: a one-window screen has none, a longer page has it", async () => {
    content = LARGE;
    render(<Bubble />);
    await frames();
    const stop = watchRoom();
    for (const h of [912, 712, LARGE]) {
      content = h;
      await windowIs(375, h);
      tellWhoWatches("div[style*=vh]"); // the measure's own size is watched, not only the page's
      await frames();
    }
    stop();
    expect(writes).toEqual([""]);
    await lengthIs(850);
    expect(room()).toBe("72px");
    await windowIs(375, 912);
    tellWhoWatches("div[style*=vh]");
    await frames();
    expect(room()).toBe("");
    await windowIs(375, LARGE);
    tellWhoWatches("div[style*=vh]");
    await frames();
    expect(room()).toBe("72px");
  });

  it.each([["away", LARGE, "72px"], ["shown", 700, ""]])("a page of 100dvh and 40 px more, opened with the address bar %s: the bar moves, the room doesn't", async (_n, first, expected) => {
    [inner, content] = [first, first + 40];
    render(<Bubble />);
    await frames();
    const stop = watchRoom();
    for (const h of [700, LARGE, 760, 700, LARGE, first]) {
      content = h + 40;
      await windowIs(375, h, LARGE - h);
      tellWhoWatches("body");
      await frames();
    }
    stop();
    expect(writes).toEqual([expected]);
  });

  it("just as much content goes as the bar takes: the answer stays for that look, and the next one is about what stands there", async () => {
    content = LARGE + 56;
    render(<Bubble />);
    await frames();
    content = LARGE;
    await windowIs(375, LARGE - 56, 56);
    tellWhoWatches("body");
    await frames();
    expect(room()).toBe("72px");
    await again();
    expect([room(), pageNow()]).toEqual(["", LARGE]);
  });

  it("the bar moves and the page changes as well: decided anew", async () => {
    [inner, content] = [700, 740];
    render(<Bubble />);
    await frames();
    expect(room()).toBe("");
    content = 1500;
    await windowIs(375, LARGE);
    await again();
    expect(room()).toBe("72px");
    content = 600;
    await windowIs(375, 700, LARGE - 700);
    await again();
    expect(room()).toBe("");
  });

  it("the hidden measure stands there once while anybody asks, nothing is added or taken to decide, and it goes with the last", async () => {
    const measures = () => document.querySelectorAll("html > div");
    const ends = () => document.querySelectorAll("body > [aria-hidden=true]");
    const { unmount } = render(<WithGuide from={small} />);
    await frames();
    expect([measures().length, ends().length]).toEqual([1, 1]);
    expect((measures()[0] as HTMLElement).style).toMatchObject({ position: "fixed", visibility: "hidden", height: "100lvh" });
    const added = vi.fn();
    const look = new MutationObserver(added);
    look.observe(document.documentElement, { childList: true, subtree: true });
    for (const n of [600, 1500, LARGE, 2000]) await lengthIs(n);
    look.disconnect();
    expect(added).not.toHaveBeenCalled();
    unmount();
    expect([measures().length, ends().length]).toEqual([0, 0]);
  });

  it("a layout that comes late is watched, and so is what stands above it", async () => {
    const view = (layout: boolean) => <>{layout ? <SetupGuideLayout guide={null}>page</SetupGuideLayout> : null}<Bubble key="b" /></>;
    content = 700;
    const { rerender } = render(view(false));
    await frames();
    rerender(view(true));
    await frames();
    for (const who of ["[data-setup-guide-content]", "body"]) {
      content = 1500;
      tellWhoWatches(who);
      await frames();
      expect(room()).toBe("72px");
      content = 700;
      tellWhoWatches(who);
      await frames();
      expect(room()).toBe("");
    }
    rerender(view(false));
    await frames();
    expect([...observers.values()].flat().filter((el) => !el.isConnected)).toEqual([]);
  });

  it("the panel opened while the window is wide, where the button stands lower: back at a phone's width the room is the phone's", async () => {
    const { rerender } = render(<Bubble bottomOffset={80} />);
    await frames();
    await windowIs(844, 390);
    rerender(<Bubble bottomOffset={0} />);
    await frames();
    fireEvent.click(screen.getByRole("button", { name: /^Open help/ }));
    await frames();
    rerender(<Bubble bottomOffset={80} />);
    await windowIs(375, LARGE);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(room()).toBe("152px");
  });

  it("a layout that was there before anybody asked is watched too", async () => {
    const view = (bubble: boolean) => <><SetupGuideLayout guide={null}>page</SetupGuideLayout>{bubble ? <Bubble /> : null}</>;
    content = 700;
    const { rerender } = render(view(false));
    await frames();
    rerender(view(true));
    await frames();
    expect(room()).toBe("");
    content = 1500;
    tellWhoWatches("[data-setup-guide-content]");
    await frames();
    expect(room()).toBe("72px");
  });

  it("a phone turned on its side with the panel open: the room goes, and comes back as it was", async () => {
    render(<Bubble bottomOffset={80} />);
    await frames();
    fireEvent.click(screen.getByRole("button", { name: /^Open help/ }));
    await frames();
    expect(room()).toBe("152px");
    await windowIs(844, 390);
    expect(room()).toBe("");
    await windowIs(375, LARGE);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(room()).toBe("152px");
    fireEvent.keyDown(window, { key: "Escape" });
    await frames();
    expect(room()).toBe("152px");
  });
});
