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
    const box = screen.getByRole("combobox", { name: "Search help" });
    expect(box).toHaveAttribute("placeholder", "Search help");
    const browse = screen.getByRole("link", { name: "Browse the Help Center (opens in a new tab)" });
    const msg = screen.getByRole("button", { name: "Message us" });
    // HA-323: the order is the DOM order (spec §4.5, M3), not just presence.
    const follows = (a: Node, b: Node) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    expect(follows(list, box)).toBe(true);
    expect(follows(box, browse)).toBe(true);
    expect(follows(browse, msg)).toBe(true);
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

  it("HA-321: Back from an article opened from the search returns to the search box, even when the page list has it too", async () => {
    const user = userEvent.setup();
    render(<HelpTab {...props()} />); // RATES_PAGE holds "Put your rates on your website"
    await user.type(screen.getByRole("combobox"), "website rates");
    await user.click(screen.getByRole("option", { name: /Put your rates on your website/ }));
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 4, name: "Put your rates on your website" }));
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
  });

  it("HA-321: Enter on a search result, then Back, returns to the search box too", async () => {
    const user = userEvent.setup();
    render(<HelpTab {...props()} />);
    await user.type(screen.getByRole("combobox"), "website rates");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 4, name: "Put your rates on your website" }));
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
  });

  it("HA-322: in the tab, the first Escape closes the results, the second clears, and neither reaches the bubble's window handler", async () => {
    const user = userEvent.setup();
    const reached = vi.fn();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && reached(); // HelpBubble.tsx closes on this
    window.addEventListener("keydown", onKey);
    try {
      render(<HelpTab {...props()} />);
      const box = screen.getByRole("combobox") as HTMLInputElement;
      await user.type(box, "website rates");
      expect(screen.getByRole("option", { name: /Put your rates on your website/ })).toBeInTheDocument();
      await user.keyboard("{Escape}");
      expect(box.value).toBe("website rates");
      expect(screen.queryByRole("option")).toBeNull();
      expect(box).toHaveAttribute("aria-expanded", "false");
      await user.keyboard("{Escape}");
      expect(box.value).toBe("");
      expect(reached).not.toHaveBeenCalled();
      // Control: with the box empty, Escape does reach the bubble (the listener can see one).
      await user.keyboard("{Escape}");
      expect(reached).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener("keydown", onKey);
    }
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

describe("HelpTab — focus when the app changes openSlug (HA-320)", () => {
  const SLUG = "put-your-rates-on-your-website"; // on RATES_PAGE
  const heading = (name: string) => screen.getByRole("heading", { level: 4, name });

  it("the app opens an article while the search box has focus: focus goes to its heading, never the page body", () => {
    const p = props({ openSlug: null, onOpenSlugChange: vi.fn() });
    const { rerender } = render(<HelpTab {...p} />);
    const box = screen.getByRole("combobox");
    box.focus();
    expect(document.activeElement).toBe(box);
    rerender(<HelpTab {...p} openSlug={SLUG} />);
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement).toBe(heading("Put your rates on your website"));
  });

  it("the app closes it while its heading has focus: focus goes to that slug's list item", () => {
    const p = props({ openSlug: SLUG, onOpenSlugChange: vi.fn() });
    const { rerender } = render(<HelpTab {...p} />);
    heading("Put your rates on your website").focus();
    rerender(<HelpTab {...p} openSlug={null} />);
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement).toBe(item(/Put your rates on your website/));
  });

  it("the app closes an article this page's list doesn't have: focus goes to the search box", () => {
    const p = props({ openSlug: "change-your-plan", onOpenSlugChange: vi.fn() });
    const { rerender } = render(<HelpTab {...p} />);
    heading("Change your plan").focus();
    rerender(<HelpTab {...p} openSlug={null} />);
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
  });

  it("the app swaps one open article for another: focus goes to the new heading", () => {
    const p = props({ openSlug: SLUG, onOpenSlugChange: vi.fn() });
    const { rerender } = render(<HelpTab {...p} />);
    screen.getByRole("button", { name: "Back" }).focus();
    rerender(<HelpTab {...p} openSlug="change-your-plan" />);
    expect(document.activeElement).toBe(heading("Change your plan"));
  });

  it("the shown article stops existing (allArticles changes): the list, focus on the search box", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const p = props({ openSlug: "change-your-plan", onOpenSlugChange: vi.fn() });
    const { rerender } = render(<HelpTab {...p} />);
    heading("Change your plan").focus();
    rerender(<HelpTab {...p} allArticles={HOME_ARTICLES.filter((a) => a.slug !== "change-your-plan")} />);
    expect(screen.getByRole("heading", { name: "Help for this page" })).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[rello-ui.help-tab]"), { slug: "change-your-plan" });
  });

  it("mounted (or remounted after a tab switch) on an open article with focus lost: focus goes to its heading", () => {
    const p = props({ openSlug: SLUG, onOpenSlugChange: vi.fn() });
    const { unmount } = render(<HelpTab {...p} />);
    unmount();
    expect(document.activeElement).toBe(document.body);
    render(<HelpTab {...p} />);
    expect(document.activeElement).toBe(heading("Put your rates on your website"));
  });

  it("focus the person put somewhere else on purpose stays there", () => {
    const p = props({ openSlug: null, onOpenSlugChange: vi.fn() });
    const { rerender } = render(
      <>
        <button type="button">How does this work?</button>
        <HelpTab {...p} />
      </>,
    );
    const outside = screen.getByRole("button", { name: "How does this work?" });
    outside.focus();
    rerender(
      <>
        <button type="button">How does this work?</button>
        <HelpTab {...p} openSlug={SLUG} />
      </>,
    );
    expect(heading("Put your rates on your website")).toBeInTheDocument();
    expect(document.activeElement).toBe(outside);
    rerender(
      <>
        <button type="button">How does this work?</button>
        <HelpTab {...p} openSlug={null} />
      </>,
    );
    expect(document.activeElement).toBe(outside);
  });

  it("controlled, opened from the search and closed with Back: focus returns to the search box (HA-321)", async () => {
    const user = userEvent.setup();
    const onOpenSlugChange = vi.fn();
    const p = props({ openSlug: null, onOpenSlugChange });
    const { rerender } = render(<HelpTab {...p} />);
    await user.type(screen.getByRole("combobox"), "website rates");
    await user.click(screen.getByRole("option", { name: /Put your rates on your website/ }));
    expect(onOpenSlugChange).toHaveBeenLastCalledWith(SLUG);
    rerender(<HelpTab {...p} openSlug={SLUG} />);
    expect(document.activeElement).toBe(heading("Put your rates on your website"));
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(onOpenSlugChange).toHaveBeenLastCalledWith(null);
    rerender(<HelpTab {...p} openSlug={null} />);
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
  });
});
