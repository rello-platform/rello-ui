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

