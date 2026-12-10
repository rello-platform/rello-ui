import * as React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HelpTab, type HelpTabProps } from "./HelpTab";
import type { HelpBubbleTabApi } from "../help-bubble/HelpBubble";
import { FIXTURE_GLOSSARY, FIXTURE_PLANS, withPictures } from "../../test/help-article-fixture";
import { HOME_ARTICLES, HOME_TOPICS, fixtureSearch } from "../../test/help-home-fixture";

/*
 * v2.66.0 (HELP PAGES P-7), HelpTab: the bubble's Help tab (platform spec §4.5; approved M3; R-6, R-14 D-6).
 */

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const RATES_PAGE = HOME_ARTICLES.slice(0, 3);
const FIRST = HOME_ARTICLES[0]!; // "Put your rates on your website"

function api(log: string[] = []): HelpBubbleTabApi {
  return {
    close: vi.fn(),
    openComposer: vi.fn((prefill?: string) => void log.push(`openComposer:${prefill ?? ""}`)),
    selectTab: vi.fn(),
  };
}

function props(over: Partial<HelpTabProps> = {}): HelpTabProps {
  return {
    api: api(),
    articles: RATES_PAGE,
    allArticles: HOME_ARTICLES,
    images: withPictures(),
    glossary: FIXTURE_GLOSSARY,
    plans: FIXTURE_PLANS,
    userPlanKeys: ["rates"],
    seePlansHref: "/dashboard/upgrade",
    search: fixtureSearch(),
    fullPageHref: (slug) => `/dashboard/help/${slug}`,
    centerHref: "/dashboard/help",
    topics: HOME_TOPICS,
    onHandoff: vi.fn(),
    ...over,
  };
}

const item = (name: string | RegExp) => screen.getByRole("button", { name });

describe("HelpTab — the list (M3)", () => {
  it("'Help for this page', then the search, then 'Browse the Help Center ↗' in a new tab, and 'Message us'", () => {
    render(<HelpTab {...props()} />);
    expect(screen.getByRole("heading", { name: "Help for this page" })).toBeInTheDocument();
    const list = screen.getByRole("region", { name: "Help for this page" });
    expect(within(list).getAllByRole("button").map((b) => b.textContent)).toEqual([
      "Put your rates on your websiteRates",
      "Turn on your lenders and set how you’re paidRates",
      "Set the sample borrower behind your ratesRates",
    ]);
    expect(screen.getByRole("combobox", { name: "Search help" })).toHaveAttribute("placeholder", "Search help");
    const browse = screen.getByRole("link", { name: "Browse the Help Center (opens in a new tab)" });
    expect(browse).toHaveAttribute("href", "/dashboard/help");
    expect(browse).toHaveAttribute("target", "_blank");
    expect(browse).toHaveAttribute("rel", "noopener");
    expect(screen.getByRole("button", { name: "Message us" })).toBeInTheDocument();
  });

  it("no articles for this page: the search and 'Browse' only, never an error", () => {
    const err = vi.spyOn(console, "error");
    render(<HelpTab {...props({ articles: [] })} />);
    expect(screen.queryByRole("heading", { name: "Help for this page" })).toBeNull();
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Browse the Help Center/ })).toBeInTheDocument();
    expect(err).not.toHaveBeenCalled();
  });

  it("'Message us' on the list opens the composer empty, with no hand-off", () => {
    const p = props();
    render(<HelpTab {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Message us" }));
    expect(p.api.openComposer).toHaveBeenCalledWith();
    expect(p.onHandoff).not.toHaveBeenCalled();
  });
});

describe("HelpTab — uncontrolled (openSlug omitted)", () => {
  it("an item opens its article in the panel, focus on its heading; Back returns to the list, focus on that item", () => {
    const onArticleOpen = vi.fn();
    render(<HelpTab {...props({ onArticleOpen })} />);
    fireEvent.click(item(/Turn on your lenders/));
    const h = screen.getByRole("heading", { level: 4, name: "Turn on your lenders and set how you’re paid" });
    expect(document.activeElement).toBe(h);
    expect(onArticleOpen).toHaveBeenCalledWith("turn-on-your-lenders");
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("heading", { name: "Help for this page" })).toBeInTheDocument();
    expect(document.activeElement).toBe(item(/Turn on your lenders/));
  });

  it("a search result opens in the panel; Back from it puts focus in the search box", async () => {
    const user = userEvent.setup();
    render(<HelpTab {...props()} />);
    await user.type(screen.getByRole("combobox"), "signture");
    expect(screen.queryByRole("heading", { name: "Help for this page" })).toBeNull(); // the list steps aside for results
    await user.click(screen.getByRole("option", { name: /Create and design your email signature/ }));
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 4, name: "Create and design your email signature" }));
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("heading", { name: "Help for this page" })).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
  });

  it("a zero-result search in the tab goes to onZeroResults with an event id", async () => {
    const onZeroResults = vi.fn();
    const user = userEvent.setup();
    render(<HelpTab {...props({ onZeroResults })} />);
    await user.type(screen.getByRole("combobox"), "wixx");
    await user.keyboard("{Enter}");
    expect(onZeroResults).toHaveBeenCalledWith("wixx", { clientEventId: expect.stringMatching(/^[A-Za-z0-9_-]{8,100}$/) });
  });
});

describe("HelpTab — an open article (M3, R-6)", () => {
  it("both new-tab links in the panel carry target=_blank, rel=noopener and '(opens in a new tab)'", () => {
    render(<HelpTab {...props()} />);
    fireEvent.click(item(/Put your rates on your website/));
    const top = screen.getByRole("link", { name: "Open full page (opens in a new tab)" });
    const end = screen.getByRole("link", { name: "See the full article, with large pictures (opens in a new tab)" });
    for (const a of [top, end]) {
      expect(a).toHaveAttribute("href", "/dashboard/help/put-your-rates-on-your-website");
      expect(a).toHaveAttribute("target", "_blank");
      expect(a).toHaveAttribute("rel", "noopener");
    }
  });

  it("hand-off: 'Still need help? Message us' calls onHandoff(article) and THEN openComposer with M3's line", () => {
    const log: string[] = [];
    const onHandoff = vi.fn((a: { slug: string; title: string }) => void log.push(`onHandoff:${a.slug}|${a.title}`));
    render(<HelpTab {...props({ api: api(log), onHandoff })} />);
    fireEvent.click(item(/Put your rates on your website/));
    fireEvent.click(screen.getByRole("button", { name: "Still need help? Message us" }));
    expect(log).toEqual([
      "onHandoff:put-your-rates-on-your-website|Put your rates on your website",
      "openComposer:I read 'Put your rates on your website' and still need help: ",
    ]);
  });

  it("an onHandoff that throws is logged, and the composer still opens", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const p = props({
      onHandoff: () => {
        throw new Error("x");
      },
    });
    render(<HelpTab {...p} />);
    fireEvent.click(item(/Put your rates on your website/));
    fireEvent.click(screen.getByRole("button", { name: "Still need help? Message us" }));
    expect(err).toHaveBeenCalledWith("[rello-ui.help-tab] onHandoff threw", expect.anything());
    expect(p.api.openComposer).toHaveBeenCalledWith("I read 'Put your rates on your website' and still need help: ");
  });

  it("'Take me there' passes through to onGoTo with the step", () => {
    const onGoTo = vi.fn();
    const art = { ...FIRST, body: FIRST.body.map((b) => (b.t === "steps" ? { ...b, items: b.items.map((s, i) => (i === 0 ? { ...s, goTo: { path: "/dashboard/rate-widget", guide: "rate-widget-nav" } } : s)) } : b)) };
    render(<HelpTab {...props({ articles: [art], allArticles: [art], onGoTo })} />);
    fireEvent.click(item(/Put your rates on your website/));
    fireEvent.click(screen.getByRole("button", { name: "Take me there" }));
    expect(onGoTo).toHaveBeenCalledWith({ path: "/dashboard/rate-widget", guide: "rate-widget-nav" }, { title: "Open the Rate Widget page", stepNumber: 1 });
  });
});

describe("HelpTab — controlled (R-14 D-6)", () => {
  it("given openSlug, it shows that article", () => {
    render(<HelpTab {...props({ openSlug: "set-the-sample-borrower", onOpenSlugChange: vi.fn() })} />);
    expect(screen.getByRole("heading", { level: 4, name: "Set the sample borrower behind your rates" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Help for this page" })).toBeNull();
  });

  it("an article that isn't on this page's list still opens (a 'How does this work?' link)", () => {
    render(<HelpTab {...props({ openSlug: "change-your-plan", onOpenSlugChange: vi.fn() })} />);
    expect(screen.getByRole("heading", { level: 4, name: "Change your plan" })).toBeInTheDocument();
  });

  it("'Back' calls onOpenSlugChange(null) and does NOT switch on its own", () => {
    const onOpenSlugChange = vi.fn();
    render(<HelpTab {...props({ openSlug: "set-the-sample-borrower", onOpenSlugChange })} />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onOpenSlugChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole("heading", { level: 4, name: "Set the sample borrower behind your rates" })).toBeInTheDocument();
  });

  it("an item press calls onOpenSlugChange(slug) and does NOT switch on its own; the app's update opens it, focus on its heading", () => {
    const onOpenSlugChange = vi.fn();
    const p = props({ openSlug: null, onOpenSlugChange });
    const { rerender } = render(<HelpTab {...p} />);
    fireEvent.click(item(/Turn on your lenders/));
    expect(onOpenSlugChange).toHaveBeenCalledWith("turn-on-your-lenders");
    expect(screen.getByRole("heading", { name: "Help for this page" })).toBeInTheDocument();
    rerender(<HelpTab {...p} openSlug="turn-on-your-lenders" />);
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 4, name: "Turn on your lenders and set how you’re paid" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onOpenSlugChange).toHaveBeenLastCalledWith(null);
    rerender(<HelpTab {...p} openSlug={null} />);
    expect(document.activeElement).toBe(item(/Turn on your lenders/));
  });

  it("a slug no article has: the list, and a console.warn naming it", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(<HelpTab {...props({ openSlug: "no-such-article", onOpenSlugChange: vi.fn() })} />);
    expect(screen.getByRole("heading", { name: "Help for this page" })).toBeInTheDocument();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[rello-ui.help-tab]"), { slug: "no-such-article" });
  });

  it("the tab body remounting (a tab switch) keeps the app's open article", () => {
    const p = props({ openSlug: "set-the-sample-borrower", onOpenSlugChange: vi.fn() });
    const { unmount } = render(<HelpTab {...p} />);
    unmount();
    render(<HelpTab {...p} />);
    expect(screen.getByRole("heading", { level: 4, name: "Set the sample borrower behind your rates" })).toBeInTheDocument();
  });

  it("uncontrolled, the same remount starts at the list (the tab keeps nothing beyond its mount)", () => {
    const p = props();
    const { unmount } = render(<HelpTab {...p} />);
    fireEvent.click(item(/Turn on your lenders/));
    unmount();
    render(<HelpTab {...p} />);
    expect(screen.getByRole("heading", { name: "Help for this page" })).toBeInTheDocument();
  });

  it("openSlug without onOpenSlugChange: a press changes nothing and is warned", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(<HelpTab {...props({ openSlug: null })} />);
    act(() => {
      fireEvent.click(item(/Turn on your lenders/));
    });
    expect(screen.getByRole("heading", { name: "Help for this page" })).toBeInTheDocument();
    expect(warn).toHaveBeenCalled();
  });
});
