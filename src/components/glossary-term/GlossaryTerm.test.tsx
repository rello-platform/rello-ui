import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GlossaryTerm } from "./GlossaryTerm";
import { FIXTURE_GLOSSARY } from "../../test/help-article-fixture";

/*
 * v2.65.0 (HELP PAGES P-6), GlossaryTerm (platform spec §4.5): a dotted-underline <button aria-expanded> that opens a
 * popover (role="dialog", aria-label = the term). Esc or a press outside closes it; Esc puts focus back on the word.
 */

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const TERM = FIXTURE_GLOSSARY.find((g) => g.term === "Default Assumptions")!;
const word = () => screen.getByRole("button", { name: "sample borrower" });
const pop = () => screen.queryByRole("dialog", { name: "Default Assumptions" });

function Sentence() {
  return (
    <>
      <p>
        Priced for your <GlossaryTerm term={TERM}>sample borrower</GlossaryTerm>.
      </p>
      <p>Plain prose after the term.</p>
      <button type="button">Elsewhere</button>
    </>
  );
}

describe("GlossaryTerm", () => {
  /*
   * A desktop 1280 px wide, a word inside a panel that cuts off what runs past it (`overflow-x`), 900 to 1280. The
   * popover stands `from` px in and is `wide` px wide, plus however far it has been slid.
   */
  function inAPanel(from: number, { wide = 300, panel = { left: 900, right: 1280 }, clips = "hidden", inner = 0 } = {}) {
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1280);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const around = this === document.body ? { left: 0, right: 1000 } : this.dataset.panel !== undefined ? panel : null;
      const left = around ? around.left : from + (parseFloat(this.style.left) || 0);
      const right = around ? around.right : left + wide;
      return { left, right, width: right - left, top: 0, bottom: 0, height: 0, x: left, y: 0, toJSON: () => ({}) } as DOMRect;
    });
    const { container } = render(
      <div data-panel="" style={{ overflowX: clips as "hidden" }}>
        <Sentence />
      </div>,
    );
    // jsdom lays nothing out: the width inside the panel's scrollbar, where a test gives one
    Object.defineProperty(container.firstElementChild!, "clientWidth", { configurable: true, get: () => inner });
    fireEvent.click(word());
    return pop()!.style.left;
  }

  it("stays inside a panel that would cut it off, though the window has room (v3.3.0)", () => {
    expect(inAPanel(1100, { panel: { left: 900, right: 1260 } })).toBe("-148px"); // 1400 - (1260 - 8)
  });

  it("is not slid past the panel's left edge (v3.3.0)", () => {
    expect(inAPanel(1100, { panel: { left: 1060, right: 1260 }, wide: 150 })).toBe(""); // 1250 fits inside 1252
    cleanup();
    expect(inAPanel(1100, { panel: { left: 1080, right: 1200 }, wide: 100 })).toBe("-8px"); // 1200 - (1200 - 8)
  });

  it("gives up its margin in a panel barely wider than it is (v3.3.0)", () => {
    // 290 px of popover in 300 px of panel: 5 px each side, not 8
    expect(inAPanel(1000, { panel: { left: 960, right: 1260 }, wide: 290 })).toBe("-35px");
  });

  it("in a panel narrower than it is, starts at the panel's left edge and no further (v3.3.0)", () => {
    expect(inAPanel(1000, { panel: { left: 960, right: 1260 }, wide: 320 })).toBe("-40px");
  });

  it("ignores a box around it that cuts nothing off, and the window's edge still holds (v3.3.0)", () => {
    expect(inAPanel(900, { panel: { left: 900, right: 1000 }, clips: "visible" })).toBe("");
    cleanup();
    expect(inAPanel(1100, { panel: { left: 0, right: 2000 } })).toBe("-128px"); // 1400 - (1280 - 8)
  });

  it("does not take the page's own body for a box that cuts it off (v3.3.0)", () => {
    document.body.style.overflowX = "hidden"; // as the opened picture's scroll lock leaves it
    try {
      expect(inAPanel(900, { clips: "visible" })).toBe(""); // the body's mocked rectangle ends at 1000
    } finally {
      document.body.style.overflowX = "";
    }
  });

  it("measures inside the panel's scrollbar (v3.3.0)", () => {
    expect(inAPanel(1100, { inner: 365 })).toBe("-143px"); // 1400 - (900 + 365 - 8)
  });

  /** A phone 375 px wide whose browser has widened `innerWidth` to take in the popover, as Chrome and Safari do. */
  function onAWidenedPhone() {
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(375);
    vi.stubGlobal("innerWidth", 547);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      // the popover stands 247 px in, 300 px wide, plus however far it has been slid
      const left = 247 + (parseFloat(this.style.left) || 0);
      return { left, right: left + 300, width: 300, top: 0, bottom: 0, height: 0, x: left, y: 0, toJSON: () => ({}) } as DOMRect;
    });
  }

  it("slides the popover inside the page's own width, not the widened window, by moving it (v3.3.0)", () => {
    onAWidenedPhone();
    render(<Sentence />);
    fireEvent.click(word());
    expect(pop()!.style.left).toBe("-180px"); // 547 - (375 - 8)
    expect(pop()!.style.transform).toBe("");
  });

  it("is as far inside on the second opening as on the first (v3.3.0)", () => {
    onAWidenedPhone();
    render(<Sentence />);
    fireEvent.click(word());
    fireEvent.click(word());
    fireEvent.click(word());
    expect(pop()!.style.left).toBe("-180px");
  });

  /*
   * HA-2367. The popover stands `anchor` px in, as wide as `wide` or the cap put on it, plus however far it has been
   * slid; the page is `page` wide. `lay` can be changed while it is open.
   */
  function open(lay: { page: number; anchor: number; wide?: number }, around?: { left: number; right: number }) {
    vi.spyOn(document.documentElement, "clientWidth", "get").mockImplementation(() => lay.page);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const panel = this.dataset.panel !== undefined ? around! : null;
      const wide = parseFloat(this.style.maxWidth) || (lay.wide ?? 300);
      const left = panel ? panel.left : lay.anchor + (parseFloat(this.style.left) || 0);
      const right = panel ? panel.right : left + wide;
      return { left, right, width: right - left, top: 0, bottom: 0, height: 0, x: left, y: 0, toJSON: () => ({}) } as DOMRect;
    });
    render(
      <div data-panel="" style={{ overflowX: around ? "hidden" : "visible" }}>
        <Sentence />
      </div>,
    );
    fireEvent.click(word());
  }
  const resize = () => act(() => void window.dispatchEvent(new Event("resize")));

  it("is measured again, from where it stands by itself, when the width changes while it is open (v3.3.0)", () => {
    const lay = { page: 768, anchor: 600 };
    open(lay);
    expect(pop()!.style.left).toBe("-140px"); // 900 - (768 - 8)
    Object.assign(lay, { page: 375, anchor: 16 }); // the word has moved to the next line
    resize();
    expect(pop()!.style.left).toBe("");
    Object.assign(lay, { page: 768, anchor: 600 });
    resize();
    expect(pop()!.style.left).toBe("-140px");
  });

  it("is held at the left edge too (v3.3.0)", () => {
    open({ page: 375, anchor: -124 });
    expect(pop()!.style.left).toBe("132px"); // 8 - (-124)
  });

  it("is never wider than the room it has (v3.3.0)", () => {
    open({ page: 1280, anchor: 1000 }, { left: 900, right: 1140 });
    expect(pop()!.style.maxWidth).toBe("240px");
    expect(pop()!.style.boxSizing).toBe("border-box");
    expect(pop()!.style.left).toBe("-100px"); // its left edge on the panel's: 900
  });

  it("is given its own width back when the room returns (v3.3.0)", () => {
    const lay = { page: 260, anchor: 20 };
    open(lay);
    expect(pop()!.style.maxWidth).toBe("260px");
    lay.page = 768;
    resize();
    expect(pop()!.style.maxWidth).toBe("");
    expect(pop()!.style.boxSizing).toBe("");
  });

  it("stops measuring once it is closed (v3.3.0)", () => {
    const removed = vi.spyOn(window, "removeEventListener");
    open({ page: 768, anchor: 16 });
    fireEvent.click(word());
    expect(removed.mock.calls.map((c) => c[0])).toContain("resize");
  });

  it("the word is a button with aria-expanded; pressing it opens a dialog named by the term, with its meaning, and focus moves into it", () => {
    render(<Sentence />);
    expect(word()).toHaveAttribute("aria-expanded", "false");
    expect(pop()).toBeNull();
    fireEvent.click(word());
    expect(word()).toHaveAttribute("aria-expanded", "true");
    const d = pop()!;
    expect(d).toHaveTextContent("Default Assumptions");
    expect(d).toHaveTextContent(TERM.meaning);
    expect(word()).toHaveAttribute("aria-controls", d.id);
    expect(document.activeElement).toBe(d);
  });

  it("Esc closes it and focus returns to the word", () => {
    render(<Sentence />);
    fireEvent.click(word());
    fireEvent.keyDown(pop()!, { key: "Escape" });
    expect(pop()).toBeNull();
    expect(word()).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(word());
  });

  it("a press outside closes it", () => {
    render(<Sentence />);
    fireEvent.click(word());
    fireEvent.mouseDown(screen.getByRole("button", { name: "Elsewhere" }));
    expect(pop()).toBeNull();
  });

  it("a press inside the popover keeps it open; pressing the word again closes it", () => {
    render(<Sentence />);
    fireEvent.click(word());
    fireEvent.mouseDown(pop()!);
    expect(pop()).not.toBeNull();
    fireEvent.click(word());
    expect(pop()).toBeNull();
  });

  it("Esc inside it is stopped there (a bubble around the article stays open)", () => {
    const outer = vi.fn();
    window.addEventListener("keydown", outer);
    render(<Sentence />);
    fireEvent.click(word());
    fireEvent.keyDown(pop()!, { key: "Escape" });
    window.removeEventListener("keydown", outer);
    expect(outer).not.toHaveBeenCalled();
  });

  it("a term with no meaning shows its words only, and logs", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(<GlossaryTerm term={{ term: "X", meaning: undefined as unknown as string, aliases: [], seeAlso: null }}>plain words</GlossaryTerm>);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("plain words")).toBeInTheDocument();
    expect(err).toHaveBeenCalled();
  });
});

/*
 * HA-104 (audit 6, R-33): an outside press closes the popover. Focus goes back to the word, unless the press landed
 * on something that takes focus, which keeps it. Both branches, with a real pointer sequence (user-event).
 */
describe("GlossaryTerm, where focus goes after a press outside (HA-104)", () => {
  const prose = () => screen.getByText("Plain prose after the term.");
  const elsewhere = () => screen.getByRole("button", { name: "Elsewhere" });

  it("a press on plain prose closes it and focus goes back to the word", async () => {
    const user = userEvent.setup();
    render(<Sentence />);
    await user.click(word());
    expect(document.activeElement).toBe(pop());
    await user.click(prose());
    expect(pop()).toBeNull();
    expect(document.activeElement).toBe(word());
  });

  it("a press on something focusable closes it and focus stays on what was pressed", async () => {
    const user = userEvent.setup();
    render(<Sentence />);
    await user.click(word());
    await user.click(elsewhere());
    expect(pop()).toBeNull();
    expect(document.activeElement).toBe(elsewhere());
  });

  it("a touch on prose (the browser's late mousedown blurs again) still ends with focus on the word", () => {
    vi.useFakeTimers();
    render(<Sentence />);
    fireEvent.click(word());
    fireEvent.pointerDown(prose());
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(pop()).toBeNull();
    // The compatibility mousedown after a tap moves focus to the page body, then the click follows.
    (document.activeElement as HTMLElement | null)?.blur();
    fireEvent.mouseDown(prose());
    fireEvent.click(prose());
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(document.activeElement).toBe(word());
  });

  it("unmounting right after a press outside clears the pending focus return (no listener left, nothing focused)", () => {
    vi.useFakeTimers();
    const added = vi.spyOn(document, "addEventListener");
    const removed = vi.spyOn(document, "removeEventListener");
    const { unmount } = render(<Sentence />);
    fireEvent.click(word());
    fireEvent.pointerDown(prose());
    const focus = vi.spyOn(HTMLElement.prototype, "focus");
    unmount();
    const clicks = (spy: typeof added) => spy.mock.calls.filter((c) => c[0] === "click" && c[2] === true).map((c) => c[1]);
    expect(clicks(added)).toHaveLength(1); // the tap follow-up was armed by the press …
    expect(clicks(removed)).toEqual(clicks(added)); // … and unmounting removed it
    act(() => {
      vi.advanceTimersByTime(50);
    });
    fireEvent.click(document.body);
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(focus).not.toHaveBeenCalled();
  });
});

/*
 * HA-200 (audit 8, R-37): "press takes focus" judges the pressed element's effective state. A button disabled by its
 * <fieldset disabled>, or one inside [inert], cannot take focus, so focus goes back to the word.
 */
describe("GlossaryTerm, a press outside on a control that cannot take focus (HA-200)", () => {
  it("a button disabled by its fieldset: the popover closes and focus goes back to the word", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Sentence />
        <fieldset disabled>
          <button type="button">Disabled by fieldset</button>
        </fieldset>
      </>,
    );
    await user.click(word());
    const btn = screen.getByRole("button", { name: "Disabled by fieldset" });
    expect(btn).not.toHaveAttribute("disabled");
    expect(btn).toBeDisabled();
    await user.click(btn);
    expect(pop()).toBeNull();
    expect(document.activeElement).toBe(word());
  });

  it("a link inside [inert]: the popover closes and focus goes back to the word", () => {
    vi.useFakeTimers();
    render(
      <>
        <Sentence />
        <div inert data-testid="inert-box">
          <a href="#x">Inert link</a>
        </div>
      </>,
    );
    fireEvent.click(word());
    const link = screen.getByText("Inert link");
    expect(screen.getByTestId("inert-box")).toHaveAttribute("inert");
    // jsdom does not apply inert to focus, so the press is driven by hand: the browser would leave focus on the body.
    fireEvent.pointerDown(link);
    fireEvent.mouseDown(link);
    (document.activeElement as HTMLElement | null)?.blur();
    fireEvent.click(link);
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(pop()).toBeNull();
    expect(document.activeElement).toBe(word());
  });

  it("an enabled button inside an enabled fieldset still keeps focus (control)", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Sentence />
        <fieldset>
          <button type="button">In a fieldset</button>
        </fieldset>
      </>,
    );
    await user.click(word());
    await user.click(screen.getByRole("button", { name: "In a fieldset" }));
    expect(pop()).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "In a fieldset" }));
  });
});

