import * as React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HelpBubble } from "./HelpBubble";
import { SetupGuide, SetupGuideLayout } from "../setup-guide/SetupGuide";
import { SETUP_GUIDE_STATE_INITIAL, type SetupGuideState, type SetupGuideStep } from "../../lib/setup-guide";
import { forgetSendIntentMemory } from "./send-intent";

/*
 * The corner: the bubble and the Setup Guide (same package) share one offset. The bubble prefers the place above the
 * guide's minimized pill or phone card, and the place to the left of an open card on a computer, docked or floating
 * (7152). Where that doesn't fit, the ordinary order applies: at rest, above, beside, and last of all overlapping.
 * jsdom has no layout: each guide element's box is stubbed by what it is.
 */

const REST_BOTTOM = "calc(env(safe-area-inset-bottom, 0px) + 16px)";
const REST_RIGHT = "max(16px, calc(env(safe-area-inset-right, 0px) + 16px))";

function step(id: string): SetupGuideStep {
  return {
    id,
    title: `Title ${id}`,
    required: true,
    href: `/app/${id}`,
    findPath: [],
    section: `section:${id}`,
    coach: { find: "Find it.", tip: "Tip.", todo: ["Do it."] },
    done: false,
  };
}

function Page({ initial, layout, bottomOffset }: { initial: Partial<SetupGuideState>; layout?: boolean; bottomOffset?: number }) {
  const [state, setState] = React.useState<SetupGuideState>({ ...SETUP_GUIDE_STATE_INITIAL, later: [], ...initial });
  const guide = <SetupGuide steps={[step("license"), step("lenders")]} state={state} onStateChange={setState} onNavigate={vi.fn()} />;
  const bubble = <HelpBubble appSlug="pathfinder-pro" userId="u1" send={vi.fn()} bottomOffset={bottomOffset} />;
  return layout ? (
    <SetupGuideLayout guide={guide}>
      <main>page</main>
      {bubble}
    </SetupGuideLayout>
  ) : (
    <>
      {guide}
      {bubble}
    </>
  );
}

let viewport = { w: 1280, h: 800 };
/** Box of each guide element by what it is: [height, width] at the guide's own 16 px (phone 12 px) corner margin. */
let boxes: { pill: [number, number]; floating: [number, number]; phone: [number, number] } = {
  pill: [48, 220],
  floating: [400, 340],
  phone: [300, 351],
};

function setViewport(w: number, h: number) {
  viewport = { w, h };
  Object.defineProperty(window, "innerWidth", { configurable: true, value: w });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: h });
}

function setMedia(phone: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query.includes("max-width") ? phone : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: () => false,
    }),
  });
}

function box(margin: number, [height, width]: [number, number]): DOMRect {
  const bottom = viewport.h - margin;
  const right = viewport.w - margin;
  return { top: bottom - height, bottom, left: right - width, right, width, height, x: right - width, y: bottom - height, toJSON: () => ({}) } as DOMRect;
}

beforeEach(() => {
  window.localStorage.clear();
  forgetSendIntentMemory();
  setViewport(1280, 800);
  setMedia(false);
  boxes = { pill: [48, 220], floating: [400, 340], phone: [300, 351] };
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.matches("[data-setup-guide-pillbar]") || (this.classList.contains("sg-pill") && !this.closest("[data-setup-guide-pillbar]"))) {
      return box(16, boxes.pill);
    }
    if (this.matches('.sg-card[data-layout="floating"]')) return box(16, boxes.floating);
    if (this.matches('.sg-card[data-layout="docked"]')) return box(16, boxes.floating);
    if (this.matches('.sg-card[data-layout="phone"]')) return box(12, boxes.phone);
    return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
  });
});

afterEach(() => {
  cleanup();
  // @ts-expect-error jsdom has no matchMedia; tests add one
  delete window.matchMedia;
  vi.restoreAllMocks();
});

const launcher = () => screen.getByRole("button", { name: /^Open help and support/ });
/** The launcher's placement, as the custom properties its CSS reads (`bottom: var(--rhb-bottom, …)`). */
const at = () => ({
  bottom: launcher().style.getPropertyValue("--rhb-bottom"),
  right: launcher().style.getPropertyValue("--rhb-right"),
});

describe("HelpBubble × Setup Guide — the corner stack", () => {
  it("no guide on screen: the bubble rests in the corner, at the guide's own margins", () => {
    render(<HelpBubble appSlug="pathfinder-pro" userId="u1" send={vi.fn()} />);
    expect(at().bottom).toBe(REST_BOTTOM);
    expect(at().right).toBe(REST_RIGHT);
  });

  it("guide minimized (pill): the bubble sits above the pill, 12 px clear", async () => {
    render(<Page initial={{ started: true, minimized: true, currentStepId: "license" }} />);
    // pill top is 16 + 48 = 64 px above the viewport bottom → 64 + 12
    await waitFor(() => expect(at().bottom).toBe("76px"));
    expect(at().right).toBe(REST_RIGHT);
  });

  it("guide floating (computer, no layout): the bubble stands to the card's left, at its resting height (7152)", async () => {
    render(<Page initial={{ started: true, currentStepId: "license" }} />);
    // card left edge is 16 + 340 = 356 px from the right → 356 + 12
    await waitFor(() => expect(at().right).toBe("368px"));
    expect(at().bottom).toBe(REST_BOTTOM);
  });

  it("a floating card too tall to clear: the bubble moves beside it instead of under it", async () => {
    boxes.floating = [760, 340];
    render(<Page initial={{ started: true, currentStepId: "license" }} />);
    // card left edge is 16 + 340 = 356 px from the right → 356 + 12
    await waitFor(() => expect(at().right).toBe("368px"));
    expect(at().bottom).toBe(REST_BOTTOM);
  });

  it("guide docked in its column: the bubble stands to the column's left, never on the card (7152)", async () => {
    render(<Page initial={{ started: true, currentStepId: "license" }} layout />);
    await waitFor(() => expect(at().right).toBe("368px"));
    expect(at().bottom).toBe(REST_BOTTOM);
  });

  it("phone: the bubble sits above the guide's bottom card", async () => {
    setViewport(375, 667);
    setMedia(true);
    render(<Page initial={{ started: true, currentStepId: "license" }} layout />);
    // card top is 12 + 300 = 312 px above the bottom → 312 + 12
    await waitFor(() => expect(at().bottom).toBe("324px"));
  });

  it("minimizing and restoring the guide moves the bubble with it; the guide gone, it rests again", async () => {
    const { unmount } = render(<Page initial={{ started: true, currentStepId: "license" }} />);
    await waitFor(() => expect(at().right).toBe("368px"));
    fireEvent.click(screen.getByRole("button", { name: "Minimize" }));
    await waitFor(() => expect(at().bottom).toBe("76px"));
    expect(at().right).toBe(REST_RIGHT);
    unmount();
    render(<HelpBubble appSlug="pathfinder-pro" userId="u1" send={vi.fn()} />);
    expect(at().bottom).toBe(REST_BOTTOM);
  });

  it("an app's own offset (a softphone, a tab bar) lifts the resting bubble, and the guide still wins when higher", async () => {
    render(<HelpBubble appSlug="pathfinder-pro" userId="u1" send={vi.fn()} bottomOffset={64} />);
    expect(at().bottom).toBe("calc(env(safe-area-inset-bottom, 0px) + 80px)");
    cleanup();
    render(<Page initial={{ started: true, minimized: true, currentStepId: "license" }} bottomOffset={64} />);
    // the pill needs 76 px; the app's offset alone needs 80 px → the higher of the two
    await waitFor(() => expect(at().bottom).toBe("calc(env(safe-area-inset-bottom, 0px) + 80px)"));
  });
});

describe("HelpBubble — CSS rules (tokens with fallbacks, phone panel, reduced motion)", () => {
  function css(): string {
    render(<HelpBubble appSlug="pathfinder-pro" userId="u1" send={vi.fn()} />);
    fireEvent.click(launcher());
    return Array.from(document.querySelectorAll("style[data-help-bubble-css]")).map((s) => s.textContent ?? "").join("\n");
  }

  it("z-index comes from tokens with fallbacks, never a literal; the launcher sits on the guide's rung, the panel on the modal rung", () => {
    const text = css();
    expect(text).toMatch(/\.rhb-launcher\{[^}]*z-index:calc\(var\(--z-modal, 50\) - 1\)/);
    expect(text).toMatch(/\.rhb-panel\{[^}]*z-index:var\(--z-modal, 50\)/);
    expect(text).not.toMatch(/z-index:\s*\d/);
  });

  it("every var() has a fallback", () => {
    expect(css()).not.toMatch(/var\(--[a-z0-9-]+\)/);
  });

  it("under 640 px the panel is full screen, inside the safe areas, with no sideways scroll", () => {
    const text = css();
    const phone = /@media \(max-width: 639\.98px\)\{([\s\S]*?)\}\}/.exec(text)?.[1] ?? "";
    expect(phone).toMatch(/\.rhb-panel\{[^}]*inset:0/);
    expect(phone).toMatch(/padding:env\(safe-area-inset-top, 0px\) env\(safe-area-inset-right, 0px\) env\(safe-area-inset-bottom, 0px\) env\(safe-area-inset-left, 0px\)/);
    expect(text).toMatch(/\.rhb-panel\{[^}]*overflow-x:hidden/);
  });

  it("reduced motion turns the launcher's movement off", () => {
    expect(css()).toMatch(/@media \(prefers-reduced-motion: reduce\)\{[^@]*\.rhb-launcher\{[^}]*transition:none/);
  });

  it("every control is at least 44 px", () => {
    const text = css();
    for (const cls of ["rhb-close", "rhb-btn", "rhb-tab", "rhb-select"]) {
      expect(text).toMatch(new RegExp(`\\.${cls}\\{[^}]*min-height:44px`));
    }
    expect(text).toMatch(/\.rhb-launcher\{[^}]*width:56px;height:56px/);
  });
});
