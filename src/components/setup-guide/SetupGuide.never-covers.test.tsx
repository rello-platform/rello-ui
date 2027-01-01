/**
 * 7152 (ruling 7093 O to Q): the guide keeps off the page where it can, on a phone and a computer. One group per
 * change. How it stands still on a phone: SetupGuide.stands-still.test.tsx and note-place.test.ts.
 * jsdom has no layout: boxes are stubbed per element. The pictures in a real browser are the proof of the geometry.
 */
import * as React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SetupGuide, SetupGuideLayout } from "./SetupGuide";
import { HelpBubble } from "../help-bubble/HelpBubble";
import { SETUP_GUIDE_STATE_INITIAL, type SetupGuideState, type SetupGuideStep } from "../../lib/setup-guide";

const BAR = "var(--setup-guide-bottom-bar, 0px)";

const step: SetupGuideStep = {
  id: "phone",
  title: "Your phone",
  required: true,
  href: "/app/phone",
  findPath: ["nav:phone"],
  section: "section:phone",
  coach: { find: "Find your phone.", tip: "Type your mobile number.", todo: ["Send the code."] },
  done: false,
};

function Page({ initial, layout, bubble }: { initial?: Partial<SetupGuideState>; layout?: boolean; bubble?: boolean }) {
  const [state, setState] = React.useState<SetupGuideState>({ ...SETUP_GUIDE_STATE_INITIAL, later: [], ...initial });
  const guide = <SetupGuide steps={[step]} state={state} onStateChange={setState} onNavigate={vi.fn()} />;
  return (
    <>
      {layout ? (
        <SetupGuideLayout guide={guide}>
          <main>page content</main>
        </SetupGuideLayout>
      ) : (
        guide
      )}
      {bubble ? <HelpBubble appSlug="rello" userId="u1" send={vi.fn()} /> : null}
    </>
  );
}

const OPEN = { started: true, currentStepId: "phone" };
const MINIMIZED = { ...OPEN, minimized: true };

const domRect = (top: number, left: number, width: number, height: number): DOMRect =>
  ({ top, left, width, height, bottom: top + height, right: left + width, x: left, y: top, toJSON: () => ({}) }) as DOMRect;

let viewport = { w: 1280, h: 800 };
/** Boxes of page elements a test places, keyed by element. */
let placed: Map<Element, DOMRect>;
let page: HTMLDivElement;

function setScreen(w: number, h: number) {
  viewport = { w, h };
  Object.defineProperty(window, "innerWidth", { configurable: true, value: w });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: h });
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query.includes("max-width") ? w <= 640 : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
}

function put(tag: string, top: number, left: number, width: number, height: number, text: string, attrs: Record<string, string> = {}) {
  const el = document.createElement(tag);
  el.textContent = text;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  page.appendChild(el);
  placed.set(el, domRect(top, left, width, height));
  return el;
}

const section = (top: number, left = 10, width = 300) => put("div", top, left, width, 40, "", { "data-guide": "section:phone" });

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
  placed = new Map();
  page = document.createElement("div");
  document.body.appendChild(page);
  setScreen(1280, 800);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const own = placed.get(this);
    if (own) return own;
    const { w, h } = viewport;
    if (this.matches('.sg-card[data-layout="floating"]')) return domRect(h - 416, w - 356, 340, 400);
    if (this.matches('.sg-card[data-layout="docked"]')) return domRect(16, w - 356, 340, 700);
    if (this.matches('.sg-card[data-layout="phone"]')) return domRect(h - 368, 12, w - 24, 300);
    if (this.matches(".sg-pill")) return domRect(h - 120, w - 236, 220, 48);
    return domRect(0, 0, 0, 0);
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

const css = () => Array.from(document.querySelectorAll("style"), (s) => s.textContent ?? "").join("\n");
/** The declarations of the first rule whose selector is exactly `selector`. */
const rule = (selector: string) => {
  const at = css().indexOf(`\n${selector}{`);
  return at < 0 ? "" : css().slice(at + 1, css().indexOf("}", at) + 1);
};

describe("7152 change 1: made small, the button sits above the app's bottom bar", () => {
  it("the corner button's place counts the bar height, which is 0 unless the app sets it", () => {
    render(<Page initial={MINIMIZED} />);
    expect(rule(".sg-pill")).toContain(`bottom:calc(env(safe-area-inset-bottom, 0px) + 16px + ${BAR})`);
  });
});

describe("7152 change 2: the open card is above the bar and the page gets room below", () => {
  it("phone card and computer card both count the bar height", () => {
    setScreen(390, 844);
    render(<Page initial={OPEN} />);
    expect(rule('.sg-card[data-layout="phone"]')).toContain(`bottom:calc(env(safe-area-inset-bottom, 0px) + 12px + ${BAR})`);
    expect(rule('.sg-card[data-layout="phone"]')).toContain(`max-height:calc(70vh - ${BAR})`);
    expect(rule('.sg-card[data-layout="floating"]')).toContain(`bottom:calc(env(safe-area-inset-bottom, 0px) + 16px + ${BAR})`);
  });

  it("phone, with the layout: the content gets room as tall as the card reaches, and only the corner button's when made small", async () => {
    setScreen(390, 844);
    const { unmount } = render(<Page initial={OPEN} layout />);
    const content = () => document.querySelector<HTMLElement>("[data-setup-guide-content]")!;
    await waitFor(() => expect(content().style.paddingBottom).toBe("368px"));
    screen.getByRole("button", { name: "Minimize" }).click();
    await waitFor(() => expect(content().style.paddingBottom).toBe("120px"));
    unmount();
  });

  it("phone, with a help button on the page: room for it too", async () => {
    setScreen(390, 844);
    render(<Page initial={OPEN} layout bubble />);
    await waitFor(() => expect(document.querySelector<HTMLElement>("[data-setup-guide-content]")!.style.paddingBottom).toBe("436px"));
  });

  it("phone, without the layout: the body gets the room, on top of its own, and gets its own back", async () => {
    setScreen(390, 844);
    document.body.style.paddingBottom = "10px";
    const { unmount } = render(<Page initial={OPEN} />);
    await waitFor(() => expect(document.body.style.paddingBottom).toBe("378px"));
    unmount();
    expect(document.body.style.paddingBottom).toBe("10px");
  });

  it("computer: no room is added", async () => {
    render(<Page initial={OPEN} layout />);
    await waitFor(() => expect(document.querySelector('.sg-card[data-layout="docked"]')).not.toBeNull());
    expect(document.querySelector<HTMLElement>("[data-setup-guide-content]")!.style.paddingBottom).toBe("");
    expect(document.body.style.paddingBottom).toBe("");
  });
});

describe("7152 change 3: on a computer the chat button stands to the left of the open card", () => {
  const launcher = () => screen.getByRole("button", { name: /^Open help and support/ });
  const at = () => [launcher().style.getPropertyValue("--rhb-right"), launcher().style.getPropertyValue("--rhb-bottom")];
  const rest = "calc(env(safe-area-inset-bottom, 0px) + 16px)";

  it.each([
    ["docked in its column", true],
    ["floating", false],
  ])("card %s: beside it, at its resting height", async (_name, layout) => {
    render(<Page initial={OPEN} layout={layout} bubble />);
    // the card's left edge is 356 px from the right; 12 px clear
    await waitFor(() => expect(at()).toEqual(["368px", rest]));
  });

  it("made small: above the button, as before", async () => {
    render(<Page initial={MINIMIZED} bubble />);
    await waitFor(() => expect(at()[1]).toBe("132px"));
  });
});

describe("7152 change 4: the blue note covers no text of the page", () => {
  const note = () => document.querySelector<HTMLElement>(".sg-note")!;
  const tipInCard = () => document.querySelector("[data-setup-guide-tip]");

  it("nothing above the section: the note stays above it", async () => {
    section(300);
    render(<Page initial={OPEN} />);
    await waitFor(() => expect(note().getAttribute("data-arrow")).toBe("down"));
    expect(parseFloat(note().style.top)).toBeLessThan(300);
    expect(tipInCard()).toBeNull();
  });

  it("tabs above it: the note goes below", async () => {
    section(300);
    put("nav", 230, 10, 300, 40, "Profile  Phone  Calendar");
    render(<Page initial={OPEN} />);
    await waitFor(() => expect(note().getAttribute("data-arrow")).toBe("up"));
    expect(parseFloat(note().style.top)).toBeGreaterThan(340);
  });

  it("text above and below: the note goes beside the section", async () => {
    section(300);
    put("nav", 230, 10, 300, 40, "Tabs");
    put("p", 380, 10, 300, 40, "A card under it");
    render(<Page initial={OPEN} />);
    await waitFor(() => expect(parseFloat(note().style.left)).toBeGreaterThan(310));
    expect(note().getAttribute("data-arrow")).toBe("none");
  });

  it("a field or a button counts as text too", async () => {
    section(300);
    put("input", 230, 10, 300, 40, "");
    render(<Page initial={OPEN} />);
    await waitFor(() => expect(note().getAttribute("data-arrow")).toBe("up"));
  });

  it("text on every side: the tip is in the guide's card and nothing lies on the page", async () => {
    section(300);
    put("p", 0, 0, 1280, 280, "above");
    put("p", 360, 0, 1280, 400, "below");
    put("p", 290, 330, 900, 60, "beside");
    render(<Page initial={OPEN} />);
    await waitFor(() => expect(tipInCard()).not.toBeNull());
    expect(tipInCard()!.textContent).toContain("Type your mobile number.");
    expect(tipInCard()!.textContent).toContain("Send the code.");
    expect(note().style.visibility).toBe("hidden");
  });

  it("hidden text and the guide's own words don't count", async () => {
    section(300);
    put("p", 230, 10, 300, 40, "gone", { style: "display:none" });
    put("p", 230, 10, 300, 40, "unseen", { style: "visibility:hidden" });
    put("span", 230, 10, 1, 1, "for screen readers only");
    render(<Page initial={OPEN} />);
    await waitFor(() => expect(note().getAttribute("data-arrow")).toBe("down"));
    expect(tipInCard()).toBeNull();
  });
});

describe("7152 change 4: the space kept above the section, and the side beside the guide", () => {
  const scrolls: string[] = [];
  beforeEach(() => {
    scrolls.length = 0;
    Element.prototype.scrollIntoView = function (this: HTMLElement) {
      scrolls.push(this.style.getPropertyValue("--setup-guide-note-space"));
    };
  });
  afterEach(() => {
    // @ts-expect-error jsdom has none; tests add one
    delete Element.prototype.scrollIntoView;
  });

  it("nothing above the section: the page keeps the note's height free above it", async () => {
    setScreen(390, 844);
    section(300);
    render(<Page initial={OPEN} />);
    await waitFor(() => expect(scrolls).toEqual(["164px"]));
  });

  it("text above it, so no note can go there: only the room a top bar needs", async () => {
    setScreen(390, 844);
    section(300);
    put("nav", 230, 10, 300, 40, "Tabs");
    render(<Page initial={OPEN} />);
    await waitFor(() => expect(scrolls).toEqual(["72px"]));
  });

  it("computer: beside a section at the foot of the window, the note slides up to fit", async () => {
    setScreen(1280, 800);
    section(760, 10, 300);
    put("nav", 690, 10, 300, 40, "Tabs");
    render(<Page initial={OPEN} />);
    // 800 - 8 - the note's 140
    await waitFor(() => expect(document.querySelector<HTMLElement>(".sg-note")!.style.top).toBe("652px"));
    expect(tipInCardAbsent()).toBe(true);
    function tipInCardAbsent() {
      return document.querySelector("[data-setup-guide-tip]") === null;
    }
  });

  it("computer: the side note stops short of the guide's card", async () => {
    setScreen(1280, 800);
    // docked card from x 924; the section ends at 690
    section(300, 10, 680);
    put("nav", 230, 10, 680, 40, "Tabs");
    put("p", 380, 10, 680, 40, "A card under it");
    render(<Page initial={OPEN} layout />);
    await waitFor(() => expect(note().style.left).toBe("708px"));
    expect(note().style.width).toBe("208px");
    function note() {
      return document.querySelector<HTMLElement>(".sg-note")!;
    }
  });
});
