import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GlossaryTerm } from "./GlossaryTerm";
import { FIXTURE_GLOSSARY } from "../../test/help-article-fixture";

/*
 * v2.65.0 (HELP PAGES P-6), GlossaryTerm (platform spec §4.5): a dotted-underline <button aria-expanded> that opens a
 * popover (role="dialog", aria-label = the term). Esc or a press outside closes it; Esc puts focus back on the word.
 */

afterEach(() => {
  cleanup();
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
