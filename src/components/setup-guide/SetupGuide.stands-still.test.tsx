/**
 * 7176 (ruling 7093 AG to AI): on a phone the open guide stands still, and the room below the page doesn't slip away.
 * jsdom has no layout, so the boxes are worked out here from what is drawn: the card is taller while it holds the
 * note's words. The same is recorded in a real browser (the PR's proof); this keeps it from coming back.
 */
import * as React from "react";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SetupGuide, SetupGuideLayout } from "./SetupGuide";
import { HelpBubble } from "../help-bubble/HelpBubble";
import { SETUP_GUIDE_STATE_INITIAL, type SetupGuideState, type SetupGuideStep } from "../../lib/setup-guide";

const step = (id: string): SetupGuideStep => ({
  id,
  title: `Step ${id}`,
  required: true,
  href: `/app/${id}`,
  findPath: [`nav:${id}`],
  section: "section:x",
  coach: { find: "Find it.", tip: "Type your mobile number.", todo: ["Send the code."] },
  done: false,
});
const STEPS = [step("a"), step("b")];
const LINES = { a: "One line.", b: "Another line." };

let go: (next: Partial<SetupGuideState>) => void;
function Page({ layout, early, bubble }: { layout?: boolean; early?: boolean; bubble?: boolean }) {
  const [state, setState] = React.useState<SetupGuideState>({ ...SETUP_GUIDE_STATE_INITIAL, later: [], started: true, currentStepId: "a" });
  go = (next) => setState((was) => ({ ...was, ...next }));
  const guide = (
    <SetupGuide steps={STEPS} state={state} onStateChange={setState} onNavigate={vi.fn()} closeEarly={early ? { lines: LINES, onClosed: vi.fn() } : undefined} />
  );
  return (
    <>
      {layout ? <SetupGuideLayout guide={guide}>page</SetupGuideLayout> : guide}
      {bubble ? <HelpBubble appSlug="rello" userId="u1" send={vi.fn()} /> : null}
    </>
  );
}

const NOTE_H = 131;
let win = { w: 390, h: 780 };
let bar = 0;
let sectionTop = 141;
/** Document-fixed things to avoid, by their place on the screen. */
let blocks: [number, number][] = [];
let tops: number[] = [];
let page: HTMLDivElement;

const rect = (top: number, left: number, width: number, height: number) =>
  ({ top, left, width, height, bottom: top + height, right: left + width, x: left, y: top, toJSON: () => ({}) }) as DOMRect;

function layoutOf(el: Element): DOMRect {
  if (el.matches(".sg-card")) {
    // 357 with the words on the page, 466 with them in the card, 120 more with the list open
    const height = 357 + (el.querySelector("[data-setup-guide-tip]") ? 109 : 0) + (el.querySelector(".sg-steps:not([hidden])") ? 120 : 0);
    const top = win.h - 12 - bar - height;
    if (tops.at(-1) !== top) tops.push(top);
    return rect(top, 12, win.w - 24, height);
  }
  if (el.matches(".rhb-launcher")) {
    // Where its style puts it: above the card as it was when the button last heard of it.
    const bottom = parseFloat((el as HTMLElement).style.getPropertyValue("--rhb-bottom")) || 16;
    return rect(win.h - bottom - 56, win.w - 72, 56, 56);
  }
  if (el.matches("[data-setup-guide-tip]")) return rect(0, 0, 300, 101);
  if (el.matches("[data-guide]")) return rect(sectionTop, 15, 360, 40);
  if (el.matches("input")) return rect(sectionTop, 15, 260, 24);
  if (el.matches("[data-block]")) return rect(...((i) => [blocks[i][0], 15, 300, blocks[i][1]] as const)(Number(el.getAttribute("data-block"))));
  return rect(0, 0, 0, 0);
}

function setBlocks(next: [number, number][]) {
  blocks = next;
  page.querySelectorAll("[data-block]").forEach((e) => e.remove());
  next.forEach((_b, i) => {
    const b = document.createElement("button");
    b.textContent = "Save";
    b.setAttribute("data-block", String(i));
    page.appendChild(b);
  });
}

/**
 * Frames pass as on a real page: `act` would hold every render back to its end, and a loop could not show. Counted in
 * frames, not milliseconds, because the guide measures once a frame and a busy machine has fewer of them in a second.
 */
const settle = async (frames = 15) => {
  const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
  const was = env.IS_REACT_ACT_ENVIRONMENT;
  env.IS_REACT_ACT_ENVIRONMENT = false;
  try {
    for (let i = 0; i < frames; i++) {
      await new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r)));
    }
  } finally {
    env.IS_REACT_ACT_ENVIRONMENT = was;
  }
};
/** The page was scrolled or something moved: the guide measures again. */
const move = async (change: () => void) => {
  change();
  window.dispatchEvent(new Event("scroll"));
  await settle();
};
const inCard = () => document.querySelector("[data-setup-guide-tip]") !== null;
const room = () => parseFloat(document.body.style.paddingBottom || "0");

/** The words can go nowhere on the page / there is clear room above the section. */
const BLOCKED: [number, number][] = [[0, 780]];
const wordsInCard = () => move(() => { sectionTop = 200; setBlocks(BLOCKED); });
const wordsOnPage = () => move(() => { sectionTop = 200; setBlocks([]); });

beforeEach(() => {
  win = { w: 390, h: 780 };
  bar = 0;
  sectionTop = 141;
  tops = [];
  page = document.createElement("div");
  page.innerHTML = '<section data-guide="section:x"><input></section>';
  document.body.appendChild(page);
  setBlocks([]);
  Object.defineProperty(window, "innerWidth", { configurable: true, get: () => win.w });
  Object.defineProperty(window, "innerHeight", { configurable: true, get: () => win.h });
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (q: string) => ({ matches: q.includes("max-width"), media: q, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return layoutOf(this);
  });
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (this: HTMLElement) {
    return this.matches(".sg-note") ? NOTE_H : 0;
  });
});

afterEach(() => {
  cleanup();
  page.remove();
  document.body.removeAttribute("style");
  // @ts-expect-error jsdom has no matchMedia; tests add one
  delete window.matchMedia;
  vi.restoreAllMocks();
});

describe("7176 AG: a page that nobody touches", () => {
  it("the auditor's page (Save 20 px below the section): the card keeps one height", async () => {
    setBlocks([[201, 40]]);
    render(<Page />);
    await settle();
    tops = [];
    await settle(30);
    expect(tops.length).toBeLessThanOrEqual(1);
    expect(inCard()).toBe(false);
  });
});

describe("7176 AG: the place doesn't depend on what the card showed before", () => {
  it("a place that is clear beside the shorter card is taken, also when the words start in the card", async () => {
    // Below the section the note ends at 349: above the shorter card (411), behind the taller one (302).
    render(<Page />);
    await wordsInCard();
    await move(() => { sectionTop = 160; setBlocks([[0, 145]]); });
    expect(inCard()).toBe(false);
  });
});

describe("7176 AG: the help button, which follows the card a frame late", () => {
  /** jsdom has no ResizeObserver, by which the button hears of the card's new height: looked at on every frame here. */
  class CardWatch {
    private frame = 0;
    private seen = new Map<Element, number>();
    constructor(private readonly heard: () => void) {
      const look = () => {
        let changed = false;
        for (const [el, was] of this.seen) {
          const now = el.getBoundingClientRect().height;
          if (now !== was) this.seen.set(el, now);
          changed ||= now !== was;
        }
        if (changed) this.heard();
        this.frame = requestAnimationFrame(look);
      };
      this.frame = requestAnimationFrame(look);
    }
    observe(el: Element) {
      this.seen.set(el, -1);
    }
    unobserve(el: Element) {
      this.seen.delete(el);
    }
    disconnect() {
      cancelAnimationFrame(this.frame);
    }
  }
  beforeEach(() => vi.stubGlobal("ResizeObserver", CardWatch));
  afterEach(() => vi.unstubAllGlobals());

  it("doesn't send the note back and forth, or keep it off a clear place: the card keeps one height", async () => {
    // The note's only clear place (67 to 198) is just where the button stands (194 to 250) while the card holds the words.
    win = { w: 390, h: 740 };
    render(<Page bubble />);
    await wordsInCard();
    expect(inCard()).toBe(true);
    expect(layoutOf(document.querySelector(".rhb-launcher")!).top).toBe(194);
    await move(() => { sectionTop = 216; setBlocks([[10, 40], [270, 40]]); });
    tops = [];
    await settle(30);
    expect(tops.length).toBeLessThanOrEqual(1);
    expect(inCard()).toBe(false);
  });

  it.each([
    ["with the button", true, true],
    ["without it", false, false],
  ])("%s: the place below the section ends where the button stands, not at the card", async (_name, bubble, card) => {
    // Below the section the note would end at 349. The card starts at 411, the button above it at 343.
    sectionTop = 160;
    setBlocks([[0, 145]]);
    render(<Page bubble={bubble} />);
    await settle();
    expect(inCard()).toBe(card);
  });
});

describe("7176 AH: the room below only grows, within one step, window, bar and list", () => {
  it("the words leave the card: the card gets shorter, the room stays", async () => {
    render(<Page />);
    await wordsInCard();
    expect([inCard(), room()]).toEqual([true, 478]);
    await wordsOnPage();
    expect([inCard(), room()]).toEqual([false, 478]);
  });

  it("the page's end: a section that leaves the screen keeps its words in the card, and the end stays", async () => {
    render(<Page />);
    await wordsInCard();
    await move(() => { sectionTop = -60; });
    expect([inCard(), room()]).toEqual([true, 478]);
  });

  it.each([
    ["another step", () => act(() => go({ currentStepId: "b" })), 369],
    ["another window", () => { win = { w: 390, h: 700 }; }, 369],
    ["another bar", () => { bar = 56; }, 425],
  ])("%s: measured anew", async (_name, change, expected) => {
    render(<Page />);
    await wordsInCard();
    await wordsOnPage();
    expect(room()).toBe(478);
    await move(change);
    expect(room()).toBe(expected);
  });

  it("the list opened and closed: measured anew", async () => {
    render(<Page />);
    await wordsOnPage();
    expect(room()).toBe(369);
    act(() => screen.getByRole("button", { name: "Steps" }).click());
    await waitFor(() => expect(room()).toBeGreaterThan(480));
    act(() => screen.getByRole("button", { name: "Hide steps" }).click());
    await waitFor(() => expect(room()).toBeLessThan(480));
  });

  it("minimized and opened again: gone, then measured anew", async () => {
    render(<Page />);
    await wordsInCard();
    act(() => go({ minimized: true }));
    await waitFor(() => expect(room()).toBe(0));
    await wordsOnPage();
    act(() => go({ minimized: false }));
    await settle();
    expect(room()).toBe(369);
  });

  it("closed or taken off the page: the body has its own padding back", async () => {
    document.body.style.paddingBottom = "10px";
    const { unmount } = render(<Page />);
    await wordsInCard();
    expect(room()).toBe(488);
    act(() => go({ closedEarly: true }));
    await waitFor(() => expect(room()).toBe(10));
    act(() => go({ closedEarly: undefined }));
    await waitFor(() => expect(room()).toBeGreaterThan(300));
    unmount();
    expect(document.body.style.paddingBottom).toBe("10px");
  });

  it("the room grows in one step: the body's padding is never taken off on the way", async () => {
    render(<Page />);
    await wordsOnPage();
    expect(room()).toBe(369);
    const seen: string[] = [];
    const style = document.body.style;
    const real = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(style), "paddingBottom") ?? Object.getOwnPropertyDescriptor(style, "paddingBottom");
    let value = style.paddingBottom;
    Object.defineProperty(style, "paddingBottom", {
      configurable: true,
      get: () => value,
      set: (v: string) => {
        seen.push(v);
        value = v;
      },
    });
    await wordsInCard();
    expect(seen).toEqual(["478px"]);
    // @ts-expect-error put the real one back
    delete style.paddingBottom;
    if (real && Object.prototype.hasOwnProperty.call(real, "value")) Object.defineProperty(style, "paddingBottom", real);
  });
});

describe("7176 AI: the confirm panel on a phone", () => {
  it("its greatest height leaves out the bar, both margins and the safe areas", async () => {
    render(<Page early />);
    await settle();
    act(() => screen.getByRole("button", { name: "Close the setup guide" }).click());
    const css = Array.from(document.querySelectorAll("style"), (s) => s.textContent ?? "").join("\n");
    const phone = css.slice(css.indexOf("@media (max-width: 640px){.sg-confirm{"));
    const own = phone.slice(phone.indexOf(".sg-confirm{"), phone.indexOf("}") + 1);
    const off = "24px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - var(--setup-guide-bottom-bar, 0px)";
    expect(own).toContain("bottom:calc(env(safe-area-inset-bottom, 0px) + 12px + var(--setup-guide-bottom-bar, 0px))");
    expect(own).toContain(`max-height:calc(100vh - ${off})`);
    expect(own).toContain(`max-height:calc(100dvh - ${off})`);
  });
});
