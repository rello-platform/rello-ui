import * as React from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { QuickAnswer } from "./QuickAnswer";
import { FIXTURE_ARTICLE } from "../../test/help-article-fixture";

/* v2.65.0 (HELP PAGES P-6), QuickAnswer: a <section aria-labelledby> "Quick answer" with the path as <ol aria-label="Path">. */

afterEach(cleanup);

describe("QuickAnswer", () => {
  it("a region named 'Quick answer' with the answer and the 5-step path", () => {
    render(<QuickAnswer article={FIXTURE_ARTICLE} />);
    const region = screen.getByRole("region", { name: "Quick answer" });
    expect(region.tagName).toBe("SECTION");
    expect(within(region).getByRole("heading", { level: 2, name: "Quick answer" })).toBeInTheDocument();
    expect(region).toHaveTextContent("Open your account menu (your name, top right) and choose Rate Widget.");
    const path = within(region).getByRole("list", { name: "Path" });
    expect(path.tagName).toBe("OL");
    expect(within(path).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Your name",
      "Rate Widget",
      "+ New rate widget",
      "Add to Website",
      "Copy code",
    ]);
    // The chevrons between steps are decorative.
    expect(path.querySelectorAll("svg[aria-hidden='true']")).toHaveLength(4);
  });

  it("bold words in the answer stay bold", () => {
    render(<QuickAnswer article={FIXTURE_ARTICLE} />);
    expect(screen.getByText("Rate Widget", { selector: "strong" })).toBeInTheDocument();
  });

  it("takes the heading level it is given (h5 in the panel)", () => {
    render(<QuickAnswer article={FIXTURE_ARTICLE} headingLevel={5} />);
    expect(screen.getByRole("heading", { level: 5, name: "Quick answer" })).toBeInTheDocument();
  });

  it("nothing to say → nothing drawn", () => {
    const { container, rerender } = render(<QuickAnswer article={FIXTURE_ARTICLE} />);
    expect(container.querySelector("section")).not.toBeNull();
    rerender(<QuickAnswer article={{ quickAnswer: [], path: [] }} />);
    expect(container.querySelector("section")).toBeNull();
  });

  it("its words are copy keys", () => {
    render(<QuickAnswer article={FIXTURE_ARTICLE} copy={{ heading: "In short", pathLabel: "Clicks" }} />);
    expect(screen.getByRole("region", { name: "In short" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Clicks" })).toBeInTheDocument();
  });
});
