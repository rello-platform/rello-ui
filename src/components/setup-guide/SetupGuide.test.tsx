import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SetupGuide, SetupGuideLayout } from "./SetupGuide";
import { SETUP_GUIDE_STATE_INITIAL, type SetupDone, type SetupGuideState, type SetupGuideStep } from "../../lib/setup-guide";

/* jsdom has no layout, no IntersectionObserver and no matchMedia: positions are stubbed per element below. */

const ACTIVE = "data-setup-guide-active";

function mkStep(id: string, required: boolean, done: SetupDone, extra: Partial<SetupGuideStep> = {}): SetupGuideStep {
  return {
    id,
    title: `Title ${id}`,
    required,
    href: `/app/${id}`,
    findPath: ["menu", `nav:${id}`, `tab:${id}`],
    section: `section:${id}`,
    coach: { find: `Find ${id} in your menu.`, tip: `Tip for ${id}.`, todo: [`First thing for ${id}.`, `Second thing for ${id}.`] },
    done,
    ...extra,
  };
}

function steps3(license: SetupDone = false, lenders: SetupDone = false, widget: SetupDone = false): SetupGuideStep[] {
  return [
    mkStep("license", true, license, { missing: ["personal NMLS"] }),
    mkStep("lenders", true, lenders),
    mkStep("widget", false, widget),
  ];
}

interface HarnessProps {
  steps: SetupGuideStep[];
  initial?: Partial<SetupGuideState>;
  onChange?: (s: SetupGuideState) => void;
  onNavigate?: (href: string) => void;
  onRefresh?: () => void;
  planLabel?: string;
  firstName?: string;
  layout?: boolean;
  /** K-1731: omitted → the component's own default ("direct"). */
  wayThere?: "direct" | "menu";
  /** 2686: omitted → the component's own default ("Take me there"). */
  wayThereLabel?: string;
}

function Harness({ steps, initial, onChange, onNavigate, onRefresh, planLabel, firstName, layout, wayThere, wayThereLabel }: HarnessProps) {
  const [state, setState] = React.useState<SetupGuideState>({ ...SETUP_GUIDE_STATE_INITIAL, later: [], ...initial });
  const guide = (
    <SetupGuide
      steps={steps}
      state={state}
      onStateChange={(next) => {
        onChange?.(next);
        setState(next);
      }}
      onNavigate={onNavigate ?? vi.fn()}
      onRefresh={onRefresh}
      planLabel={planLabel}
      firstName={firstName}
      {...(wayThere ? { wayThere } : {})}
      {...(wayThereLabel !== undefined ? { wayThereLabel } : {})}
    />
  );
  return layout ? (
    <SetupGuideLayout guide={guide}>
      <main>page content</main>
    </SetupGuideLayout>
  ) : (
    guide
  );
}

let page: HTMLDivElement;

function addTarget(key: string, tag: "div" | "button" = "div"): HTMLElement {
  const el = document.createElement(tag);
  el.setAttribute("data-guide", key);
  el.textContent = key;
  page.appendChild(el);
  return el;
}

function rect(el: Element, top: number, height = 40, left = 10, width = 300) {
  (el as HTMLElement).getBoundingClientRect = () =>
    ({ top, bottom: top + height, left, right: left + width, width, height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;
}

function setMedia({ phone = false, reduced = false }: { phone?: boolean; reduced?: boolean }) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query.includes("max-width") ? phone : query.includes("reduced-motion") ? reduced : false,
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

const guideCard = () => screen.getByRole("complementary", { name: "Setup guide" });
/** K-1716: the "Still needed" line, whose items are buttons, read as one sentence. */
const whyLine = (text: string) => screen.findByText((_, el) => el?.classList.contains("sg-why") === true && el.textContent === text);

beforeEach(() => {
  page = document.createElement("div");
  page.setAttribute("data-test-page", "");
  document.body.appendChild(page);
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  cleanup();
  page.remove();
  // @ts-expect-error jsdom has no matchMedia; tests add one
  delete window.matchMedia;
  vi.restoreAllMocks();
});

describe("SetupGuide — welcome", () => {
  it("names the person and the plan; 'Show me around' opens the first step that isn't done", () => {
    const onChange = vi.fn();
    render(<Harness steps={steps3(true)} onChange={onChange} firstName="Jordan" planLabel="Rates package" />);
    const card = guideCard();
    expect(within(card).getByText("Rates package")).toBeInTheDocument();
    expect(within(card).getByRole("heading", { name: "Welcome, Jordan" })).toBeInTheDocument();
    fireEvent.click(within(card).getByRole("button", { name: "Show me around" }));
    expect(onChange).toHaveBeenLastCalledWith({ version: 1, started: true, currentStepId: "lenders", minimized: false, later: [] });
    expect(within(guideCard()).getByRole("heading", { name: "Title lenders" })).toBeInTheDocument();
  });

  it("renders nothing while there are no steps (loading is not 'all set')", () => {
    render(<Harness steps={[]} initial={{ started: true }} />);
    expect(screen.queryByRole("complementary", { name: "Setup guide" })).toBeNull();
    expect(screen.queryByText("You're all set")).toBeNull();
  });
});

describe("SetupGuide — R2: Done only when the app says done === true", () => {
  it("disabled while done is false, with what is still needed", async () => {
    addTarget("section:license");
    render(<Harness steps={steps3(false)} initial={{ started: true, currentStepId: "license" }} />);
    const done = await screen.findByRole("button", { name: "Done, next step" });
    expect(done).toBeDisabled();
    expect(await whyLine("Still needed: personal NMLS.")).toBeInTheDocument();
  });

  it("'unknown' is neither done nor not done: Done stays off, the card says it couldn't check, Retry asks the app", async () => {
    addTarget("section:license");
    const onRefresh = vi.fn();
    render(<Harness steps={steps3("unknown")} initial={{ started: true, currentStepId: "license" }} onRefresh={onRefresh} />);
    const done = await screen.findByRole("button", { name: "Done, next step" });
    expect(done).toBeDisabled();
    expect(screen.getByText("We couldn't check this step just now.")).toBeInTheDocument();
    expect(screen.queryByText(/Still needed/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("enabled only at done === true; pressing it moves to the next step without touching the data", async () => {
    addTarget("section:license");
    const onChange = vi.fn();
    const steps = steps3(true);
    render(<Harness steps={steps} initial={{ started: true, currentStepId: "license" }} onChange={onChange} />);
    const done = await screen.findByRole("button", { name: "Done, next step" });
    expect(done).toBeEnabled();
    fireEvent.click(done);
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ currentStepId: "lenders" }));
    expect(steps[0].done).toBe(true);
    expect(steps[1].done).toBe(false);
  });

  it("no Done button while still finding the page for a step that isn't done", async () => {
    addTarget("menu", "button");
    render(<Harness wayThere="menu" steps={steps3(false)} initial={{ started: true, currentStepId: "license" }} />);
    await waitFor(() => expect(screen.getByText("Find license in your menu. Click the highlighted item.")).toBeInTheDocument());
    expect(screen.queryByRole("button", { name: "Done, next step" })).toBeNull();
    expect(screen.getByRole("button", { name: "Take me there" })).toBeInTheDocument();
  });
});

describe("SetupGuide — R3: required steps have no skip", () => {
  it("a required step shows no 'Do this later'", () => {
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "license" }} />);
    expect(within(guideCard()).getByRole("heading", { name: "Title license" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Do this later" })).toBeNull();
  });

  it("an optional step shows it, and it puts the step off and moves on", () => {
    const onChange = vi.fn();
    render(<Harness steps={steps3(true, true, false)} initial={{ started: true, currentStepId: "widget" }} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Do this later" }));
    expect(onChange).toHaveBeenLastCalledWith({ version: 1, started: true, currentStepId: null, minimized: false, later: ["widget"] });
    expect(screen.getByRole("heading", { name: "The required steps are done" })).toBeInTheDocument();
    expect(within(screen.getByRole("list", { name: "Setup steps" })).getByText("Later")).toBeInTheDocument();
  });
});

describe("SetupGuide — Find: the pulse follows the clicks", () => {
  it("pulses the deepest findPath key present, hop by hop, then outlines the section", async () => {
    render(<Harness wayThere="menu" steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    const menu = addTarget("menu", "button");
    await waitFor(() => expect(menu).toHaveAttribute(ACTIVE, "find"));
    expect(document.querySelector("[data-setup-guide-label]")).toHaveTextContent(/Click here/);

    const nav = addTarget("nav:lenders", "button");
    await waitFor(() => expect(nav).toHaveAttribute(ACTIVE, "find"));
    expect(menu).not.toHaveAttribute(ACTIVE);

    const tab = addTarget("tab:lenders", "button");
    await waitFor(() => expect(tab).toHaveAttribute(ACTIVE, "find"));
    expect(nav).not.toHaveAttribute(ACTIVE);
    expect(screen.getByText("Find lenders in your menu. Click the highlighted item.")).toBeInTheDocument();

    const section = addTarget("section:lenders");
    await waitFor(() => expect(section).toHaveAttribute(ACTIVE, "fill"));
    expect(tab).not.toHaveAttribute(ACTIVE);
    expect(screen.getByText("Fill in the highlighted part of this page.")).toBeInTheDocument();

    section.remove();
    await waitFor(() => expect(tab).toHaveAttribute(ACTIVE, "find"));
  });

  it("a target that never appears: the card still says where to go and offers 'Take me there'", async () => {
    const onNavigate = vi.fn();
    render(<Harness wayThere="menu" steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} onNavigate={onNavigate} />);
    expect(screen.getByText('Find lenders in your menu. "Take me there" goes straight to it.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Take me there" }));
    expect(onNavigate).toHaveBeenCalledWith("/app/lenders");
    expect(document.querySelector(`[${ACTIVE}]`)).toBeNull();
  });
});

describe("SetupGuide — Fill", () => {
  it("shows the coach note (tip + todo) above the section, fades the page without blocking it", async () => {
    addTarget("section:lenders");
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    const note = await screen.findByRole("note", { name: "Setup guide: Title lenders" });
    expect(note).toHaveTextContent("Tip for lenders.");
    expect(within(note).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["First thing for lenders.", "Second thing for lenders."]);
    const fade = document.querySelector("[data-setup-guide-fade]") as HTMLElement;
    expect(fade).not.toBeNull();
    expect(fade.className).toBe("sg-fade");
    // Every overlay is pointer-events: none in the guide's stylesheet.
    const css = document.querySelector("[data-setup-guide-root] style")?.textContent ?? "";
    for (const cls of ["sg-fade", "sg-ring", "sg-note", "sg-label"]) {
      expect(css).toMatch(new RegExp(`\\.${cls}\\{[^}]*pointer-events:none`));
    }
  });

  it("phone, section at the top of the page: the note stays on screen (pinned at the top), never behind the bottom card", async () => {
    setMedia({ phone: true });
    const section = addTarget("section:lenders");
    section.scrollIntoView = vi.fn();
    rect(section, 160, 400);
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    rect(guideCard(), 500, 268, 12, 351);
    fireEvent.scroll(window);
    const note = await screen.findByRole("note", { name: "Setup guide: Title lenders" });
    await waitFor(() => expect(note.style.top).toBe("8px"));
  });

  it("computer, room above the section: the note sits above it, pointing down", async () => {
    const section = addTarget("section:lenders");
    section.scrollIntoView = vi.fn();
    rect(section, 400, 200);
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} layout />);
    const note = await screen.findByRole("note", { name: "Setup guide: Title lenders" });
    // ring top 394 − gap 12 − the note's height (jsdom has no layout, so the 140 px estimate).
    await waitFor(() => expect(note.style.top).toBe("242px"));
    expect(note).toHaveAttribute("data-arrow", "down");
  });

  it("scrolls the section into view when the step arrives (to the top on a phone)", async () => {
    setMedia({ phone: true });
    const section = addTarget("section:lenders");
    const spy = vi.fn();
    section.scrollIntoView = spy;
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    await waitFor(() => expect(spy).toHaveBeenCalledWith({ block: "start", behavior: "smooth" }));
  });

  it("reduced motion: scrolls without animation", async () => {
    setMedia({ reduced: true });
    const section = addTarget("section:lenders");
    const spy = vi.fn();
    section.scrollIntoView = spy;
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    await waitFor(() => expect(spy).toHaveBeenCalledWith({ block: "nearest", behavior: "auto" }));
  });
});

describe("SetupGuide — R7 + K-1623: the scroll hint, only when the target is entirely out of view", () => {
  it("section entirely above → '↑ Scroll up to see it'; tapping it scrolls there; it hides once in view", async () => {
    const section = addTarget("section:lenders");
    rect(section, 100, 200);
    const spy = vi.fn();
    section.scrollIntoView = spy;
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    await screen.findByText("Fill in the highlighted part of this page.");
    expect(screen.queryByRole("button", { name: /Scroll (up|down) to see it/ })).toBeNull();

    rect(section, -400, 200);
    fireEvent.scroll(window);
    const hint = await screen.findByRole("button", { name: "↑ Scroll up to see it" });
    spy.mockClear();
    fireEvent.click(hint);
    expect(spy).toHaveBeenCalledWith({ block: "center", behavior: "smooth" });

    rect(section, 100, 200);
    fireEvent.scroll(window);
    await waitFor(() => expect(screen.queryByRole("button", { name: /Scroll (up|down) to see it/ })).toBeNull());
  });

  it("section entirely below the screen → '↓ Scroll down to see it'", async () => {
    const section = addTarget("section:lenders");
    rect(section, 900, 200);
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    expect(await screen.findByRole("button", { name: "↓ Scroll down to see it" })).toBeInTheDocument();
  });

  it("a section that is partly visible gets no hint (above and below)", async () => {
    const section = addTarget("section:lenders");
    rect(section, -150, 300); // 150 px still on screen at the top
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    await screen.findByText("Fill in the highlighted part of this page.");
    fireEvent.scroll(window);
    await new Promise((r) => setTimeout(r, 60));
    expect(screen.queryByRole("button", { name: /Scroll (up|down) to see it/ })).toBeNull();

    rect(section, 700, 300); // top 68 px on screen at the bottom (jsdom's window is 768 px tall)
    fireEvent.scroll(window);
    await new Promise((r) => setTimeout(r, 60));
    expect(screen.queryByRole("button", { name: /Scroll (up|down) to see it/ })).toBeNull();
  });

  it("the pulsing menu button scrolled off the top → '↑ Scroll up to see it' (and no 'Click here' label)", async () => {
    const menu = addTarget("menu", "button");
    rect(menu, -120, 44);
    render(<Harness wayThere="menu" steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    expect(await screen.findByRole("button", { name: "↑ Scroll up to see it" })).toBeInTheDocument();
    expect(document.querySelector("[data-setup-guide-label]")).toBeNull();
  });

  it("phone: a section entirely behind the bottom card → '↓ Scroll down to see it'", async () => {
    setMedia({ phone: true });
    const section = addTarget("section:lenders");
    section.scrollIntoView = vi.fn();
    rect(section, 650, 100); // on screen (768 tall) but below the card's top
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    const card = guideCard();
    rect(card, 600, 168, 12, 351);
    fireEvent.scroll(window);
    expect(await screen.findByRole("button", { name: "↓ Scroll down to see it" })).toBeInTheDocument();
  });

  it("computer: the same place is visible (the guide sits beside the page), so no hint", async () => {
    const section = addTarget("section:lenders");
    section.scrollIntoView = vi.fn();
    rect(section, 650, 100);
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} layout />);
    const card = await waitFor(() => guideCard());
    rect(card, 600, 168, 1000, 340);
    fireEvent.scroll(window);
    await new Promise((r) => setTimeout(r, 60));
    expect(screen.queryByRole("button", { name: /Scroll (up|down) to see it/ })).toBeNull();
  });
});

describe("SetupGuide — minimize, Escape, the corner button", () => {
  it("Minimize → the corner button with progress; tapping it brings the card back", async () => {
    const onChange = vi.fn();
    render(<Harness steps={steps3(true)} initial={{ started: true, currentStepId: "lenders" }} onChange={onChange} />);
    fireEvent.click(within(guideCard()).getByRole("button", { name: "Minimize" }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ minimized: true }));
    const pill = screen.getByRole("button", { name: "Setup guide · 1 of 3 · 1 required left" });
    expect(screen.queryByRole("complementary", { name: "Setup guide" })).toBeNull();
    await waitFor(() => expect(pill).toHaveFocus());
    fireEvent.click(pill);
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ minimized: false }));
    expect(guideCard()).toBeInTheDocument();
  });

  it("Escape inside the guide minimizes it", () => {
    const onChange = vi.fn();
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} onChange={onChange} />);
    fireEvent.keyDown(within(guideCard()).getByRole("button", { name: "Take me there" }), { key: "Escape" });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ minimized: true }));
  });

  it("no pulse or outline while minimized", async () => {
    const section = addTarget("section:lenders");
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders", minimized: true }} />);
    await new Promise((r) => setTimeout(r, 60));
    expect(section).not.toHaveAttribute(ACTIVE);
    expect(document.querySelector("[data-setup-guide-fade]")).toBeNull();
  });

  it("a step the app couldn't check is counted as neither done nor left", () => {
    render(<Harness steps={steps3(true, "unknown")} initial={{ minimized: true }} />);
    expect(screen.getByRole("button", { name: "Setup guide · 1 of 3 · 1 not checked" })).toBeInTheDocument();
  });
});

describe("SetupGuide — ?setup-step=<id> (the home card's 'Show me' links)", () => {
  it("opens at that step, then removes the param and keeps the rest of the URL", async () => {
    window.history.replaceState(null, "", "/home?tab=a&setup-step=widget#top");
    const onChange = vi.fn();
    render(<Harness steps={steps3()} onChange={onChange} />);
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith({ version: 1, started: true, currentStepId: "widget", minimized: false, later: [] }),
    );
    expect(window.location.search).toBe("?tab=a");
    expect(window.location.hash).toBe("#top");
    expect(within(guideCard()).getByRole("heading", { name: "Title widget" })).toBeInTheDocument();
  });

  it("an unknown id still opens the guide (at its next step) and the param is removed", async () => {
    window.history.replaceState(null, "", "/home?setup-step=nope");
    const onChange = vi.fn();
    render(<Harness steps={steps3(true)} onChange={onChange} initial={{ minimized: true }} />);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ started: true, minimized: false, currentStepId: "lenders" })));
    expect(window.location.search).toBe("");
  });
});

describe("SetupGuide — docked beside the page on a computer (K-1623)", () => {
  it("inside <SetupGuideLayout> the card sits in the column; minimized, the column goes away", async () => {
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "license" }} layout />);
    const dock = document.querySelector("[data-setup-guide-dock]") as HTMLElement;
    await waitFor(() => expect(dock.contains(guideCard())).toBe(true));
    expect(guideCard()).toHaveAttribute("data-layout", "docked");
    expect(dock.style.display).toBe("block");
    fireEvent.click(within(guideCard()).getByRole("button", { name: "Minimize" }));
    await waitFor(() => expect(dock.style.display).toBe("none"));
    expect(dock.contains(screen.getByRole("button", { name: /^Setup guide · / }))).toBe(false);
  });

  it("on a phone the card is the bottom card, never in the column, and 'Steps' opens the list", async () => {
    setMedia({ phone: true });
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "license" }} layout />);
    const dock = document.querySelector("[data-setup-guide-dock]") as HTMLElement;
    const card = guideCard();
    expect(card).toHaveAttribute("data-layout", "phone");
    expect(dock.contains(card)).toBe(false);
    expect(dock.style.display).toBe("none");
    const list = document.getElementById(within(card).getByRole("button", { name: "Steps" }).getAttribute("aria-controls") ?? "");
    expect(list).not.toBeVisible();
    fireEvent.click(within(card).getByRole("button", { name: "Steps" }));
    expect(within(card).getByRole("button", { name: "Hide steps" })).toHaveAttribute("aria-expanded", "true");
    expect(list).toBeVisible();
  });

  it("without a layout on a computer it still works, as a floating card", () => {
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "license" }} />);
    expect(guideCard()).toHaveAttribute("data-layout", "floating");
  });
});

describe("SetupGuide — accessibility", () => {
  it("is an <aside> named 'Setup guide' and announces step changes politely", async () => {
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "license" }} />);
    expect(guideCard().tagName).toBe("ASIDE");
    const live = document.querySelector('[data-setup-guide-root] [aria-live="polite"]') as HTMLElement;
    expect(live).toHaveTextContent(/^Step 1 of 3: Title license\./);
    fireEvent.click(within(guideCard()).getByRole("button", { name: /Title lenders/ }));
    await waitFor(() => expect(live).toHaveTextContent(/^Step 2 of 3: Title lenders\./));
  });

  it("the current step is marked in the list and done is shown in words, not colour alone", () => {
    render(<Harness steps={steps3(true)} initial={{ started: true, currentStepId: "lenders" }} />);
    const list = screen.getByRole("list", { name: "Setup steps" });
    expect(within(list).getByRole("button", { name: /Title lenders/ })).toHaveAttribute("aria-current", "step");
    expect(within(list).getByRole("button", { name: /Title license/ })).toHaveTextContent("Done");
    expect(within(list).getByRole("button", { name: /Title lenders/ })).toHaveTextContent("Required");
  });
});

describe("SetupGuide — cleanup on unmount", () => {
  it("removes its marks, disconnects its observer and removes its listeners", async () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
    const winRemove = vi.spyOn(window, "removeEventListener");
    const docRemove = vi.spyOn(document, "removeEventListener");
    // K-1731: the default way there marks only the section (no menu pulse), so the section's mark is the one to clean.
    const section = addTarget("section:lenders");
    const { unmount } = render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    await waitFor(() => expect(section).toHaveAttribute(ACTIVE, "fill"));
    act(() => unmount());
    expect(section).not.toHaveAttribute(ACTIVE);
    expect(disconnect).toHaveBeenCalled();
    const winEvents = winRemove.mock.calls.map((c) => c[0]);
    expect(winEvents).toEqual(expect.arrayContaining(["scroll", "resize", "popstate"]));
    expect(docRemove.mock.calls.map((c) => c[0])).toContain("scroll");
    expect(document.querySelector("[data-setup-guide-root]")).toBeNull();
  });
});

/* ─── Audit follow-ups (prompt 1063, K-1626; DISCOVERED-RELLO-UI-SETUP-GUIDE-AUDIT-FOLLOWUPS-261130.md) ─── */

/** Records, for every focus() on the guide's heading, whether the dock column was shown at that moment. */
function spyHeadingFocus() {
  const calls: { dockDisplay: string | null; inDock: boolean }[] = [];
  const orig = HTMLElement.prototype.focus;
  vi.spyOn(HTMLElement.prototype, "focus").mockImplementation(function (this: HTMLElement, ...args: unknown[]) {
    if (this.tagName === "H2") {
      const dock = document.querySelector<HTMLElement>("[data-setup-guide-dock]");
      calls.push({ dockDisplay: dock ? dock.style.display : null, inDock: !!dock && dock.contains(this) });
    }
    return orig.apply(this, args as []);
  });
  return calls;
}

describe("A4-1 — restoring the guide puts focus on its heading in every layout", () => {
  it("docked (computer), by mouse: focus waits until the column is shown, then lands on the heading", async () => {
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} layout />);
    await waitFor(() => expect(document.querySelector("[data-setup-guide-dock]")?.contains(guideCard())).toBe(true));
    fireEvent.click(within(guideCard()).getByRole("button", { name: "Minimize" }));
    const pill = screen.getByRole("button", { name: /^Setup guide · / });
    await waitFor(() => expect(pill).toHaveFocus());
    const calls = spyHeadingFocus();
    fireEvent.click(pill);
    const heading = await waitFor(() => within(guideCard()).getByRole("heading", { name: "Setup guide" }));
    await waitFor(() => expect(heading).toHaveFocus());
    // jsdom lets a node inside display:none take focus, so assert what a browser needs: the column was shown.
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.every((c) => c.inDock && c.dockDisplay === "block")).toBe(true);
  });

  it("docked (computer), by keyboard: Enter on the corner button does the same", async () => {
    const user = userEvent.setup();
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} layout />);
    await waitFor(() => expect(document.querySelector("[data-setup-guide-dock]")?.contains(guideCard())).toBe(true));
    fireEvent.keyDown(within(guideCard()).getByRole("button", { name: "Take me there" }), { key: "Escape" });
    const pill = screen.getByRole("button", { name: /^Setup guide · / });
    await waitFor(() => expect(pill).toHaveFocus());
    const calls = spyHeadingFocus();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(within(guideCard()).getByRole("heading", { name: "Setup guide" })).toHaveFocus());
    expect(calls.every((c) => c.dockDisplay === "block")).toBe(true);
  });

  it.each([
    ["phone", true],
    ["floating card (no layout)", false],
  ])("%s: restore lands on the heading", async (_label, phone) => {
    if (phone) setMedia({ phone: true });
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders", minimized: true }} />);
    fireEvent.click(screen.getByRole("button", { name: /^Setup guide · / }));
    await waitFor(() => expect(within(guideCard()).getByRole("heading", { name: "Setup guide" })).toHaveFocus());
  });
});

describe("A4-2 / X3 — a hidden duplicate of a key never takes the pulse", () => {
  it("visibility:hidden (Tailwind `invisible`) copy first in the page: the visible one pulses", async () => {
    const hidden = addTarget("menu", "button");
    hidden.style.visibility = "hidden";
    const real = addTarget("menu", "button");
    render(<Harness wayThere="menu" steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    await waitFor(() => expect(real).toHaveAttribute(ACTIVE, "find"));
    expect(hidden).not.toHaveAttribute(ACTIVE);
  });

  it("a copy inside a display:none parent (a hidden desktop nav) is skipped too", async () => {
    const wrap = document.createElement("nav");
    wrap.style.display = "none";
    const hidden = document.createElement("button");
    hidden.setAttribute("data-guide", "menu");
    wrap.appendChild(hidden);
    page.appendChild(wrap);
    const real = addTarget("menu", "button");
    render(<Harness wayThere="menu" steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    await waitFor(() => expect(real).toHaveAttribute(ACTIVE, "find"));
    expect(hidden).not.toHaveAttribute(ACTIVE);
  });

  it("where the browser has checkVisibility, it is asked about visibility as well as display", async () => {
    const hidden = addTarget("menu", "button");
    const real = addTarget("menu", "button");
    const hiddenCheck = vi.fn((opts?: { visibilityProperty?: boolean }) => !(opts && opts.visibilityProperty));
    const realCheck = vi.fn(() => true);
    Object.assign(hidden, { checkVisibility: hiddenCheck });
    Object.assign(real, { checkVisibility: realCheck });
    render(<Harness wayThere="menu" steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    await waitFor(() => expect(real).toHaveAttribute(ACTIVE, "find"));
    expect(hidden).not.toHaveAttribute(ACTIVE);
    expect(hiddenCheck).toHaveBeenCalledWith(expect.objectContaining({ visibilityProperty: true }));
  });
});

describe("A4-4 — rules the audit's mutants showed were untested", () => {
  it("X5: ?setup-step waits while the steps are still loading, then opens that step", async () => {
    window.history.replaceState(null, "", "/home?setup-step=widget");
    const onChange = vi.fn();
    const { rerender } = render(<Harness steps={[]} onChange={onChange} />);
    fireEvent.scroll(window);
    await new Promise((r) => setTimeout(r, 80));
    expect(onChange).not.toHaveBeenCalled();
    expect(window.location.search).toBe("?setup-step=widget");
    rerender(<Harness steps={steps3()} onChange={onChange} />);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ started: true, currentStepId: "widget" })));
    expect(window.location.search).toBe("");
  });

  it("X7: a same-key element inside the guide's own nodes is never used, even first in the page", async () => {
    render(<Harness wayThere="menu" steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    const own = document.createElement("div");
    own.setAttribute("data-guide", "menu");
    guideCard().appendChild(own);
    const real = document.createElement("div");
    real.setAttribute("data-guide", "menu");
    document.body.appendChild(real);
    expect(document.querySelector('[data-guide="menu"]')).toBe(own);
    await waitFor(() => expect(real).toHaveAttribute(ACTIVE, "find"));
    expect(own).not.toHaveAttribute(ACTIVE);
    real.remove();
  });

  it("X10: during Fill the docked card is a hole in the fade, so the guide never dims itself", async () => {
    const section = addTarget("section:lenders");
    section.scrollIntoView = vi.fn();
    rect(section, 200, 200, 20, 400);
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} layout />);
    await waitFor(() => expect(document.querySelector("[data-setup-guide-dock]")?.contains(guideCard())).toBe(true));
    rect(guideCard(), 16, 600, 700, 340);
    fireEvent.scroll(window);
    await waitFor(() => {
      const clip = (document.querySelector("[data-setup-guide-fade]") as HTMLElement | null)?.style.clipPath ?? "";
      expect(clip).toContain("700px 16px");
      expect(clip).toContain("1040px 616px");
    });
  });
});

describe("K-1716 — what's still needed is a way there; the current step does something", () => {
  function sectionWith(key: string, ...fields: { guide?: string; tag?: "input" | "iframe" }[]): { section: HTMLElement; els: HTMLElement[] } {
    const section = addTarget(key);
    section.textContent = "";
    const els = fields.map((f) => {
      const el = document.createElement(f.tag ?? "input");
      if (f.guide) el.setAttribute("data-guide", f.guide);
      section.appendChild(el);
      return el;
    });
    return { section, els };
  }

  it("each missing item is a button; pressing it scrolls the section into view and focuses that item's field", async () => {
    const { section, els } = sectionWith("section:license", { guide: "field:nmls" }, { guide: "field:logo" });
    const spy = vi.fn();
    section.scrollIntoView = spy;
    const steps = [mkStep("license", true, false, { missing: [{ label: "your personal NMLS number", field: "field:nmls" }, { label: "your logo", field: "field:logo" }] }), mkStep("lenders", true, false)];
    render(<Harness steps={steps} initial={{ started: true, currentStepId: "license" }} />);
    const why = await screen.findByText((_, el) => el?.classList.contains("sg-why") === true);
    expect(why.textContent).toBe("Still needed: your personal NMLS number and your logo.");
    spy.mockClear();
    fireEvent.click(within(why).getByRole("button", { name: "your logo" }));
    expect(spy).toHaveBeenCalled();
    expect(document.activeElement).toBe(els[1]);
  });

  it("a missing item without a field (the field lives in another site's frame) focuses the section's first focusable: the frame", async () => {
    const { els } = sectionWith("section:license", { tag: "iframe" });
    const steps = [mkStep("license", true, false, { missing: ["your logo"] }), mkStep("lenders", true, false)];
    render(<Harness steps={steps} initial={{ started: true, currentStepId: "license" }} />);
    const why = await whyLine("Still needed: your logo.");
    fireEvent.click(within(why).getByRole("button", { name: "your logo" }));
    expect(document.activeElement).toBe(els[0]);
  });

  it("the disabled 'Done, next step' is described by the same 'Still needed' line", async () => {
    sectionWith("section:license", {});
    render(<Harness steps={steps3(false)} initial={{ started: true, currentStepId: "license" }} />);
    const done = await screen.findByRole("button", { name: "Done, next step" });
    expect(done).toBeDisabled();
    const id = done.getAttribute("aria-describedby");
    expect(id).toBeTruthy();
    expect(document.getElementById(id!)?.textContent).toBe("Still needed: personal NMLS.");
  });

  it("pressing the CURRENT step in the list while filling it: scrolls to the section, focuses its first missing field, asks the app to re-read; never navigates", async () => {
    const { section, els } = sectionWith("section:license", { guide: "field:other" }, { guide: "field:nmls" });
    const spy = vi.fn();
    section.scrollIntoView = spy;
    const onNavigate = vi.fn();
    const onRefresh = vi.fn();
    const steps = [mkStep("license", true, false, { missing: [{ label: "your personal NMLS number", field: "field:nmls" }] }), mkStep("lenders", true, false)];
    render(<Harness steps={steps} initial={{ started: true, currentStepId: "license" }} onNavigate={onNavigate} onRefresh={onRefresh} />);
    await screen.findByText(/Still needed/);
    spy.mockClear();
    const list = screen.getByRole("list", { name: "Setup steps" });
    fireEvent.click(within(list).getByRole("button", { name: /Title license/ }));
    expect(spy).toHaveBeenCalled();
    expect(document.activeElement).toBe(els[1]);
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("pressing the current step while its page isn't open takes you there; another step still just becomes the current one", async () => {
    const onNavigate = vi.fn();
    const onChange = vi.fn();
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "license" }} onNavigate={onNavigate} onChange={onChange} />);
    const list = await screen.findByRole("list", { name: "Setup steps" });
    fireEvent.click(within(list).getByRole("button", { name: /Title license/ }));
    expect(onNavigate).toHaveBeenCalledWith("/app/license");
    fireEvent.click(within(list).getByRole("button", { name: /Title lenders/ }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ currentStepId: "lenders" }));
  });
});

describe("K-1731 — 'Take me there' goes straight there; no menu-teaching hop by default", () => {
  it("default: the menu and menu item on the page never pulse, there is no 'Click here', and the card says what to do on arrival", async () => {
    const menu = addTarget("menu", "button");
    const nav = addTarget("nav:license", "button");
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "license" }} />);
    await new Promise((r) => setTimeout(r, 60));
    expect(menu).not.toHaveAttribute(ACTIVE);
    expect(nav).not.toHaveAttribute(ACTIVE);
    expect(document.querySelector(`[${ACTIVE}]`)).toBeNull();
    expect(document.querySelector("[data-setup-guide-label]")).toBeNull();
    expect(within(guideCard()).queryByText(/Click the highlighted item|Click here/)).toBeNull();
    // The coach line, as written: what to do once there. No "in your menu" hop instructions are added.
    expect(within(guideCard()).getByText("Find license in your menu.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Take me there" })).toBeInTheDocument();
  });

  it("'Take me there' navigates straight to the step's page; on arrival the section is outlined, with the coach note", async () => {
    const menu = addTarget("menu", "button");
    const onNavigate = vi.fn();
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "license" }} onNavigate={onNavigate} />);
    await new Promise((r) => setTimeout(r, 60));
    expect(menu).not.toHaveAttribute(ACTIVE); // no "Click here" hop before going
    fireEvent.click(screen.getByRole("button", { name: "Take me there" }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith("/app/license");
    // The app's router lands on the page: its section appears.
    const section = addTarget("section:license");
    await waitFor(() => expect(section).toHaveAttribute(ACTIVE, "fill"));
    expect(document.querySelector("[data-setup-guide-ring]")).not.toBeNull();
    expect(screen.getByRole("note", { name: "Setup guide: Title license" })).toBeInTheDocument();
    expect(document.querySelector(`[${ACTIVE}="find"]`)).toBeNull();
  });

  it("a step with no coach line still says what the button does", () => {
    const s = [mkStep("license", true, false, { coach: { find: "", tip: "t", todo: [] } })];
    render(<Harness steps={s} initial={{ started: true, currentStepId: "license" }} />);
    expect(within(guideCard()).getByText('"Take me there" goes straight to it.')).toBeInTheDocument();
  });

  it("wayThere=\"menu\" (opt-in) keeps the hop-by-hop pulse", async () => {
    const menu = addTarget("menu", "button");
    render(<Harness steps={steps3()} initial={{ started: true, currentStepId: "license" }} wayThere="menu" />);
    await waitFor(() => expect(menu).toHaveAttribute(ACTIVE, "find"));
    expect(document.querySelector("[data-setup-guide-label]")).toHaveTextContent(/Click here/);
  });
});

/**
 * 2686 (Kelly 2026-12-01, "q7 yes"): PathfinderPro's button reads "Show me where", because with wayThere="menu" it points
 * at the menu. `wayThereLabel` sets the button AND the announced "how" line, so a screen reader hears the words the
 * button shows. Default "Take me there"; empty or whitespace → the default. Not derived from wayThere.
 */
describe("2686 — wayThereLabel: the way-there button's words, on the button and in the announcement", () => {
  const live = () => document.querySelector('[data-setup-guide-root] [aria-live="polite"]') as HTMLElement;
  const noCoach = () => [mkStep("license", true, false, { coach: { find: "", tip: "t", todo: [] } })];

  it("left out: the button and the announcement say 'Take me there', in both modes", async () => {
    render(<Harness steps={noCoach()} initial={{ started: true, currentStepId: "license" }} />);
    expect(within(guideCard()).getByRole("button", { name: "Take me there" })).toBeInTheDocument();
    expect(live()).toHaveTextContent('Step 1 of 1: Title license. "Take me there" goes straight to it.');
    cleanup();
    render(<Harness wayThere="menu" steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    expect(within(guideCard()).getByRole("button", { name: "Take me there" })).toBeInTheDocument();
    expect(live()).toHaveTextContent('Find lenders in your menu. "Take me there" goes straight to it.');
  });

  it('wayThere="direct": "Show me where" on the button, in the card\'s line and in the announcement; "Take me there" nowhere', async () => {
    const onNavigate = vi.fn();
    render(<Harness wayThereLabel="Show me where" steps={noCoach()} initial={{ started: true, currentStepId: "license" }} onNavigate={onNavigate} />);
    const btn = within(guideCard()).getByRole("button", { name: "Show me where" });
    expect(within(guideCard()).getByText('"Show me where" goes straight to it.')).toBeInTheDocument();
    expect(live()).toHaveTextContent('Step 1 of 1: Title license. "Show me where" goes straight to it.');
    expect(document.body.textContent).not.toContain("Take me there");
    fireEvent.click(btn);
    expect(onNavigate).toHaveBeenCalledWith("/app/license");
  });

  it('wayThere="menu": "Show me where" on the button and in the announcement', async () => {
    render(<Harness wayThere="menu" wayThereLabel="Show me where" steps={steps3()} initial={{ started: true, currentStepId: "lenders" }} />);
    expect(within(guideCard()).getByRole("button", { name: "Show me where" })).toBeInTheDocument();
    expect(within(guideCard()).getByText('Find lenders in your menu. "Show me where" goes straight to it.')).toBeInTheDocument();
    expect(live()).toHaveTextContent('Step 2 of 3: Title lenders. Find lenders in your menu. "Show me where" goes straight to it.');
    expect(document.body.textContent).not.toContain("Take me there");
  });

  it("the label is trimmed; empty or whitespace falls back to 'Take me there'", () => {
    render(<Harness wayThereLabel="  Show me where  " steps={noCoach()} initial={{ started: true, currentStepId: "license" }} />);
    expect(within(guideCard()).getByRole("button", { name: "Show me where" })).toBeInTheDocument();
    expect(live()).toHaveTextContent('"Show me where" goes straight to it.');
    for (const blank of ["", "   ", "\t\n"]) {
      cleanup();
      render(<Harness wayThereLabel={blank} steps={noCoach()} initial={{ started: true, currentStepId: "license" }} />);
      expect(within(guideCard()).getByRole("button", { name: "Take me there" })).toBeInTheDocument();
      expect(live()).toHaveTextContent('"Take me there" goes straight to it.');
    }
  });
});
