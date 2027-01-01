/**
 * v3.6.0 (HELP PAGES R-234 to R-236): on a phone the page gets room below it for the round help button alone, as one sum
 * with the Setup Guide's. jsdom has no layout, so a page's length, the windows and the button's place are worked out here
 * from what the package writes; the pictures in real browsers are the proof of the geometry.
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
let content: number; // the page's own length, with no room of anybody's
let safe: number;
let drawn: boolean; // the app's CSS lets the round button be drawn
let readable: boolean;
/** Who watches what, over all the tests: nobody may be left behind. */
const observers = new Map<() => void, Element[]>();
const tellWhoWatches = (of: string) => act(() => observers.forEach((els, tell) => els.some((x) => x.matches(of)) && tell()));
let writes: string[];

const host = () => document.querySelector<HTMLElement>("[data-setup-guide-content]") ?? document.body;
const room = () => host().style.paddingBottom;
const shared = () => host().style.getPropertyValue("--phone-page-room");
const px = (v: string) => parseFloat(v) || 0;
const articleEnd = () => (document.querySelector(".rha-page") ? Math.max(16, 88 + safe - px(shared())) : 0);
const pageNow = () => Math.max(inner, content + px(room()) + articleEnd());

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
  writes = [];
  window.localStorage.clear();
  vi.stubGlobal("ResizeObserver", class {
    tell: () => void;
    constructor(cb: () => void) { this.tell = cb; }
    observe(el: Element) { observers.set(this.tell, [...(observers.get(this.tell) ?? []), el]); }
    unobserve() {}
    disconnect() { observers.delete(this.tell); }
  });
  Object.defineProperty(window, "innerWidth", { configurable: true, get: () => width });
  Object.defineProperty(window, "innerHeight", { configurable: true, get: () => inner });
  Object.defineProperty(window, "matchMedia", { configurable: true, writable: true, value: (q: string) => ({ matches: q.includes("max-width") && width <= 640, media: q, addEventListener: vi.fn(), removeEventListener: vi.fn() }) });
  vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(function (this: Element) { return this === document.documentElement && readable ? pageNow() : 0; });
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
    const from = this.matches(".sg-pill") ? [64, 48] : this.matches(".sg-card") ? [312, 300] : [0, 0];
    return { top: inner - from[0]!, bottom: inner - from[0]! + from[1]!, height: from[1]!, left: 100, right: 340, width: from[1] ? 240 : 0, x: 100, y: 0, toJSON: () => ({}) } as DOMRect;
  });
});
afterEach(() => {
  cleanup();
  document.body.removeAttribute("style");
  // @ts-expect-error jsdom has no matchMedia; tests add one
  delete window.matchMedia;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const Bubble = (p: Partial<HelpBubbleProps>) => <HelpBubble appSlug="app" userId="u1" send={vi.fn()} {...p} />;
let turn: (next: Partial<SetupGuideState>) => void;
function WithGuide({ layout, from, bubble = true }: { layout?: boolean; from: Partial<SetupGuideState>; bubble?: boolean }) {
  const [state, setState] = React.useState<SetupGuideState>({ ...SETUP_GUIDE_STATE_INITIAL, later: [], started: true, currentStepId: "a", ...from });
  turn = (next) => setState((was) => ({ ...was, ...next }));
  const guide = <SetupGuide steps={[{ id: "a", title: "A", required: true, href: "/a", findPath: [], section: "section:a", coach: { find: "Find.", tip: "Tip.", todo: ["Do."] }, done: false }]} state={state} onStateChange={setState} onNavigate={vi.fn()} />;
  return <>{layout ? <SetupGuideLayout guide={guide}>page</SetupGuideLayout> : guide}{bubble ? <Bubble /> : null}</>;
}
/** Every room the page has had from here on, in order. */
const watchRoom = () => {
  writes = [room()];
  const look = new MutationObserver(() => writes.at(-1) !== room() && writes.push(room()));
  look.observe(host(), { attributes: true, attributeFilter: ["style"] });
  return () => look.disconnect();
};

describe("v3.6.0: on a phone the page ends above the round help button alone", () => {
  it("no guide, no layout: the body gets it, on top of its own padding, and has its own back when the bubble leaves", async () => {
    document.body.style.paddingBottom = "10px";
    const { unmount } = render(<Bubble />);
    await frames();
    expect([room(), shared()]).toEqual(["82px", "72px"]);
    unmount();
    expect([room(), shared()]).toEqual(["10px", ""]);
  });

  it("with the layout: its content gets it, also when the bubble is drawn outside the layout; the body gets nothing", async () => {
    render(<><SetupGuideLayout guide={null}>page</SetupGuideLayout><Bubble /></>);
    await frames();
    expect([room(), shared(), document.body.style.paddingBottom]).toEqual(["72px", "72px", ""]);
  });

  it("in React's StrictMode: once, and nothing stays behind", async () => {
    const { unmount } = render(<React.StrictMode><SetupGuideLayout guide={null}>page</SetupGuideLayout><Bubble /></React.StrictMode>);
    await frames();
    expect(room()).toBe("72px");
    unmount();
    expect([document.body.style.paddingBottom, observers.size]).toEqual(["", 0]);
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
    expect(document.body.style.paddingBottom).toBe("72px");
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
    expect([room(), shared()]).toEqual(["", ""]);
    await windowIs(375, LARGE);
    expect(room()).toBe("72px");
    await windowIs(844, 390);
    expect([room(), shared()]).toEqual(["", ""]);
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
    await lengthIs(1500);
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

  it("a length that can't be read counts as longer", async () => {
    readable = false;
    render(<Bubble />);
    await frames();
    expect(room()).toBe("72px");
  });
});
