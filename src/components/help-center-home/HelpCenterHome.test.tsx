import * as React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HelpStartHere } from "@rello-platform/help-content";
import { HelpCenterHome, type HelpCenterHomeProps } from "./HelpCenterHome";
import { HOME_BUNDLE, fixtureSearch } from "../../test/help-home-fixture";

/*
 * v2.66.0 (HELP PAGES P-7), HelpCenterHome (platform spec §4.5; approved M1; R-3, R-13, R-14 D-10, R-15).
 */

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const NOW = Date.parse("2026-12-10T15:00:00Z");

const START: HelpStartHere = {
  planName: "Rates",
  steps: [
    { label: "Add your Licensing Info and Logo", done: true, articleSlug: "set-the-sample-borrower" },
    { label: "Turn on your lenders", done: false, articleSlug: "turn-on-your-lenders" },
    { label: "Confirm your licensed states", done: false, articleSlug: null },
  ],
  guideSlug: "get-started-with-rates",
};

function props(over: Partial<HelpCenterHomeProps> = {}): HelpCenterHomeProps {
  return {
    bundle: HOME_BUNDLE,
    search: fixtureSearch(),
    startHere: START,
    popular: ["put-your-rates-on-your-website", "create-your-signature", "change-your-plan"],
    articleHref: (slug) => `/dashboard/help/${slug}`,
    onMessageUs: vi.fn(),
    footer: { commit: "1d0e9f010edda0609ef36210ede6b4bfe286d40c", builtAt: "2026-12-10T12:00:00Z", stale: false },
    now: () => NOW,
    ...over,
  };
}

const headings = () => screen.getAllByRole("heading").map((h) => `${h.tagName}:${h.textContent}`);

describe("HelpCenterHome — M1's sections, in M1's order", () => {
  it("hero, Start here, Popular, topics (by order), Recently updated, Words to know, Still stuck, footer", () => {
    const { container } = render(<HelpCenterHome {...props()} />);
    expect(headings()).toEqual([
      "H1:Help Center",
      "H2:Start here: Get set up",
      "H2:Popular this week",
      "H2:Browse by topic",
      "H3:Your plan & billing",
      "H3:Email Signature",
      "H3:Rates",
      "H2:Recently updated",
      "H2:Words to know",
      "H2:Still stuck?",
    ]);
    expect(screen.getByText("Step-by-step guides and quick answers for PathfinderPro.")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Search the Help Center" })).toBeInTheDocument();
    // The footer is last.
    expect(container.querySelector(".rhh")!.lastElementChild).toHaveClass("rhh-foot");
  });
});

describe("HelpCenterHome — Start here (R-14 D-10)", () => {
  const start = () => screen.getByRole("region", { name: "Start here: Get set up" });

  it("the plan, the count and bar, and each step with an articleSlug a link to that how-to", () => {
    render(<HelpCenterHome {...props()} />);
    const s = start();
    expect(within(s).getByText("Your plan: Rates")).toBeInTheDocument();
    expect(within(s).getByText(/1 of 3 steps done\./)).toBeInTheDocument();
    expect(within(s).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
    expect(within(s).getByRole("link", { name: /Add your Licensing Info and Logo/ })).toHaveAttribute("href", "/dashboard/help/set-the-sample-borrower");
    expect(within(s).getByRole("link", { name: "Turn on your lenders" })).toHaveAttribute("href", "/dashboard/help/turn-on-your-lenders");
    // A done step says so in words, not only with a tick.
    expect(within(s).getByRole("link", { name: /Add your Licensing Info and Logo \(done\)/ })).toBeInTheDocument();
    // No articleSlug: the step shows, but not as a link.
    expect(within(s).getByText("Confirm your licensed states")).toBeInTheDocument();
    expect(within(s).queryByRole("link", { name: /Confirm your licensed states/ })).toBeNull();
    expect(within(s).getByRole("link", { name: "Read the full guide" })).toHaveAttribute("href", "/dashboard/help/get-started-with-rates");
  });

  it("guideSlug null: no 'Read the full guide'", () => {
    render(<HelpCenterHome {...props({ startHere: { ...START, guideSlug: null } })} />);
    expect(within(start()).getAllByRole("link")).toHaveLength(2);
    expect(screen.queryByRole("link", { name: "Read the full guide" })).toBeNull();
  });

  it("startHere absent: the whole section is left out", () => {
    render(<HelpCenterHome {...props({ startHere: undefined })} />);
    expect(screen.queryByRole("heading", { name: "Start here: Get set up" })).toBeNull();
    expect(screen.getByRole("heading", { name: "Popular this week" })).toBeInTheDocument();
  });
});

describe("HelpCenterHome — Popular this week (R-13)", () => {
  it("the stats' slugs in their order, as links; an unknown slug is dropped", () => {
    render(<HelpCenterHome {...props({ popular: ["change-your-plan", "not-in-the-bundle", "turn-on-your-lenders"] })} />);
    const pop = screen.getByRole("region", { name: "Popular this week" });
    expect(within(pop).getAllByRole("link").map((a) => a.textContent)).toEqual(["Change your plan", "Turn on your lenders and set how you’re paid"]);
  });

  it.each([
    ["null", null],
    ["absent", undefined],
    ["naming none of the bundle's articles", ["gone-1", "gone-2"]],
  ])("popular %s: the section is left out, never an invented list", (_label, popular) => {
    render(<HelpCenterHome {...props({ popular: popular as string[] | null | undefined })} />);
    expect(screen.queryByRole("heading", { name: "Popular this week" })).toBeNull();
    expect(screen.getByRole("heading", { name: "Start here: Get set up" })).toBeInTheDocument();
  });

  it("both left out: no empty row", () => {
    const { container } = render(<HelpCenterHome {...props({ popular: null, startHere: undefined })} />);
    expect(container.querySelector(".rhh-row--wide")).toBeNull();
    expect(screen.queryByRole("heading", { name: /Start here|Popular/ })).toBeNull();
    // The rest of the home still follows the hero.
    expect(container.querySelector(".rhh-hero")!.nextElementSibling).toBe(screen.getByRole("heading", { name: "Browse by topic" }).closest("section"));
  });
});

describe("HelpCenterHome — topics, Recently updated, Words to know", () => {
  it("each topic shows its featured articles; 'All articles' opens the rest in the card", () => {
    render(<HelpCenterHome {...props()} />);
    const rates = screen.getByRole("region", { name: "Rates" });
    expect(within(rates).getAllByRole("link").map((a) => a.textContent)).toEqual([
      "Put your rates on your website",
      "Turn on your lenders and set how you’re paid",
      "Set the sample borrower behind your rates",
    ]);
    const all = within(rates).getByRole("button", { name: "All articles" });
    expect(all).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(all);
    expect(within(rates).getByRole("link", { name: "How often do my rates update?" })).toBeInTheDocument();
    expect(within(rates).getByRole("button", { name: "Show fewer" })).toHaveAttribute("aria-expanded", "true");
    // A topic with nothing more to show has no "All articles".
    expect(within(screen.getByRole("region", { name: "Email Signature" })).queryByRole("button")).toBeNull();
  });

  it("with topicHref, 'All articles' is a link to the topic's page", () => {
    render(<HelpCenterHome {...props({ topicHref: (k) => `/dashboard/help/topic/${k}` })} />);
    expect(within(screen.getByRole("region", { name: "Rates" })).getByRole("link", { name: "All articles" })).toHaveAttribute("href", "/dashboard/help/topic/rates");
  });

  it("Recently updated: the 5 newest with M1's 'Updated Dec 9'", () => {
    render(<HelpCenterHome {...props()} />);
    const recent = screen.getByRole("region", { name: "Recently updated" });
    const links = within(recent).getAllByRole("link");
    expect(links).toHaveLength(5);
    expect(links[0]).toHaveTextContent("Put your rates on your website");
    expect(links[0]).toHaveTextContent("Updated Dec 9");
  });

  it("Words to know: the glossary's first 4, term and meaning", () => {
    render(<HelpCenterHome {...props()} />);
    const words = screen.getByRole("region", { name: "Words to know" });
    expect(words.querySelectorAll("dt")).toHaveLength(4);
    expect(within(words).queryByText("Fifth term")).toBeNull();
  });
});

describe("HelpCenterHome — Still stuck (R-15) and the footer (R-3)", () => {
  it("the support name and address come from the bundle's names; 'Message us' calls onMessageUs", () => {
    const onMessageUs = vi.fn();
    render(<HelpCenterHome {...props({ onMessageUs })} />);
    const stuck = screen.getByRole("region", { name: "Still stuck?" });
    expect(stuck).toHaveTextContent("Send us a message and Example Support will answer by email. Or write to support@example.com.");
    expect(within(stuck).getByRole("link", { name: "support@example.com" })).toHaveAttribute("href", "mailto:support@example.com");
    fireEvent.click(within(stuck).getByRole("button", { name: "Message us" }));
    expect(onMessageUs).toHaveBeenCalledTimes(1);
  });

  it("an address that isn't one is left out and logged", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(<HelpCenterHome {...props({ bundle: { ...HOME_BUNDLE, names: { ...HOME_BUNDLE.names, supportEmail: "nope" } } })} />);
    expect(screen.queryByRole("link", { name: "nope" })).toBeNull();
    expect(err).toHaveBeenCalled();
  });

  it("footer: 'Help content <sha7> · updated <age>'", () => {
    render(<HelpCenterHome {...props()} />);
    expect(screen.getByText("Help content 1d0e9f0 · updated 3 hours ago")).toBeInTheDocument();
  });

  it("stale: '· couldn't refresh' is added", () => {
    const { container } = render(<HelpCenterHome {...props({ footer: { commit: "1d0e9f010edda0609ef36210ede6b4bfe286d40c", builtAt: "2026-12-07T15:00:00Z", stale: true } })} />);
    expect(container.querySelector(".rhh-foot")).toHaveTextContent("Help content 1d0e9f0 · updated 3 days ago · couldn't refresh");
  });
});

describe("HelpCenterHome — the search in the hero", () => {
  it("a chosen result goes to onOpenArticle; a zero result goes to onZeroResults with an event id", async () => {
    const onOpenArticle = vi.fn();
    const onZeroResults = vi.fn();
    const user = userEvent.setup();
    render(<HelpCenterHome {...props({ onOpenArticle, onZeroResults, suggestions: ["website rates"] })} />);
    await user.click(screen.getByRole("button", { name: "website rates" }));
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onOpenArticle).toHaveBeenCalledWith("put-your-rates-on-your-website");
    const box = screen.getByRole("combobox");
    await user.clear(box);
    await user.type(box, "wixx");
    await user.keyboard("{Enter}");
    expect(onZeroResults).toHaveBeenCalledWith("wixx", { clientEventId: expect.stringMatching(/^[A-Za-z0-9_-]{8,100}$/) });
  });

  it("prints each stylesheet once", () => {
    const { container } = render(<HelpCenterHome {...props()} />);
    expect(container.querySelectorAll("style[data-rello-help-css]")).toHaveLength(1);
    expect(container.querySelectorAll("style[data-rello-help-home-css]")).toHaveLength(1);
  });
});
