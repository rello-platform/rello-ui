import * as React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HelpArticle as HelpArticleData } from "@rello-platform/help-content";
import { HelpArticle, type HelpArticleProps } from "./HelpArticle";
import { HELP_ARTICLE_CSS } from "./help-styles";
import { HelpBubble } from "../help-bubble/HelpBubble";
import { forgetSendIntentMemory } from "../help-bubble/send-intent";
import { FIXTURE_ARTICLE, FIXTURE_GLOSSARY, FIXTURE_PLANS, articleWithGoTo, withPictures } from "../../test/help-article-fixture";

/*
 * v2.65.0 (HELP PAGES P-6), HelpArticle (platform spec §4.5; approved M2 page, M3 panel; R-6, R-19, R-20 item 2).
 */

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.body.style.overflow = "";
});

const TITLES: Record<string, string> = {
  "turn-on-your-lenders-and-set-how-youre-paid": "Turn on your lenders and set how you’re paid",
  "copy-todays-rates-into-an-email": "Copy today’s rates into an email",
};

function props(over: Partial<HelpArticleProps> = {}): HelpArticleProps {
  return {
    article: FIXTURE_ARTICLE,
    images: withPictures(),
    glossary: FIXTURE_GLOSSARY,
    plans: FIXTURE_PLANS,
    userPlanKeys: ["rates"],
    seePlansHref: "/dashboard/upgrade",
    articleHref: (slug) => `/dashboard/help/${slug}`,
    onFeedback: vi.fn(),
    onMessageUs: vi.fn(),
    variant: "page",
    ...over,
  };
}

describe("HelpArticle, page (M2)", () => {
  it("h1, the read time and date, the plan pill, Quick answer, 7 numbered steps with pictures", () => {
    const { container } = render(<HelpArticle {...props()} />);
    expect(screen.getByRole("heading", { level: 1, name: "Put your rates on your website" })).toBeInTheDocument();
    expect(screen.getByText("3-minute read · Updated Dec 9, 2026")).toBeInTheDocument();
    expect(screen.getByText("Included in: Rates")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Quick answer" })).toBeInTheDocument();
    const steps = container.querySelectorAll("li.rha-step");
    expect(steps).toHaveLength(7);
    expect(steps[0]).toHaveAttribute("id", "help-step-1");
    expect(screen.getByRole("heading", { level: 3, name: "1 Open the Rate Widget page" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open the picture for step 6 full screen" })).toBeInTheDocument();
    // Step 7's picture is a figure (an illustration), not a step shot.
    expect(screen.queryByRole("button", { name: "Open the picture for step 7 full screen" })).toBeNull();
    expect(container.querySelector("figure.rha-figure img")).toHaveAttribute("alt", "Screen for pfp.illustration.paste-code");
  });

  it("'On this page' lists the 7 steps, linking to their anchors", () => {
    render(<HelpArticle {...props()} />);
    const nav = screen.getByRole("navigation", { name: "On this page" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(7);
    expect(links[0]).toHaveTextContent("Open the Rate Widget page");
    expect(links[0]).toHaveAttribute("href", "#help-step-1");
  });

  it("Before you start shows; Good to know, Pro tips and Troubleshooting are folds; 'More about this' is for screen readers only", () => {
    const { container } = render(<HelpArticle {...props()} />);
    expect(screen.getByRole("heading", { level: 2, name: "Before you start" })).toBeInTheDocument();
    const folds = [...container.querySelectorAll("details.rha-fold > summary")].map((s) => s.textContent);
    expect(folds).toEqual(["Good to know", "Pro tips", "Troubleshooting"]);
    expect(screen.getByRole("heading", { level: 2, name: "More about this" })).toHaveClass("rha-sr");
    expect(screen.getByRole("heading", { level: 2, name: "Steps" })).not.toHaveClass("rha-sr");
    // The troubleshooting Q&A read as one definition list.
    const dl = container.querySelector("details[data-kind='troubleshooting'] dl")!;
    expect(dl.querySelectorAll("dt")).toHaveLength(5);
  });

  it("the video card sits right after the steps", () => {
    const { container } = render(<HelpArticle {...props()} />);
    const note = screen.getByRole("note");
    expect(note).toHaveTextContent("Video coming soon");
    expect(container.querySelector("ol.rha-steps")!.nextElementSibling).toBe(note);
  });

  it("a glossary word in the text opens its meaning", () => {
    render(<HelpArticle {...props()} />);
    fireEvent.click(screen.getByRole("button", { name: "sample borrower" }));
    expect(screen.getByRole("dialog", { name: "Default Assumptions" })).toBeInTheDocument();
  });

  it("'Was this helpful?' is a labelled section; its answer goes to onFeedback and the note to onNote", async () => {
    const onFeedback = vi.fn();
    const onNote = vi.fn(async () => ({ ok: true as const }));
    render(<HelpArticle {...props({ onFeedback, onNote })} />);
    const fb = screen.getByRole("region", { name: "Was this helpful?" });
    fireEvent.click(within(fb).getByRole("button", { name: "No" }));
    // v2.66.0 (R-34): each report carries its own clientEventId, minted here.
    expect(onFeedback).toHaveBeenCalledWith(false, { clientEventId: expect.stringMatching(/^[A-Za-z0-9_-]{8,100}$/) });
    fireEvent.change(within(fb).getByRole("textbox", { name: "What were you looking for?" }), { target: { value: "wix" } });
    await act(async () => {
      fireEvent.click(within(fb).getByRole("button", { name: "Send" }));
    });
    expect(onNote).toHaveBeenCalledWith("wix", { clientEventId: expect.stringMatching(/^[A-Za-z0-9_-]{8,100}$/) });
    expect(onNote.mock.calls[0]![1].clientEventId).not.toBe(onFeedback.mock.calls[0]![1].clientEventId);
  });

  it.each([
    ["left out", {}],
    ["true", { showFeedback: true }],
    ["undefined", { showFeedback: undefined }],
  ])("showFeedback %s: the section shows, as before v3.0.0", (_what, over) => {
    render(<HelpArticle {...props(over)} />);
    const fb = screen.getByRole("region", { name: "Was this helpful?" });
    expect(within(fb).getAllByRole("button").map((b) => b.textContent)).toEqual(["Yes", "No"]);
    // The status line is in the page, empty (and so not shown) until there is something to say.
    expect(within(fb).getByRole("status", { hidden: true })).toBeInTheDocument();
  });

  it("showFeedback={false}: the heading, buttons, note box and status line are not in the page at all; the rest is unchanged", () => {
    // React's ids count every useId call, so the section's own would shift them: compare without the ids.
    const plain = (el: Element) => el.outerHTML.replace(/_r_[0-9a-z]+_|«r[0-9a-z]+»|:r[0-9a-z]+:/g, "ID");
    const shown = render(<HelpArticle {...props({ articleTitle: (s) => TITLES[s], onNote: vi.fn() })} />);
    const section = shown.container.querySelector("section.rha-fb")!;
    expect(section).not.toBeNull();
    section.remove();
    const expected = plain(shown.container);
    // The section is gone from this render by hand, so React must not unmount it.
    document.body.removeChild(shown.container);

    const { container } = render(<HelpArticle {...props({ articleTitle: (s) => TITLES[s], onNote: vi.fn(), showFeedback: false })} />);
    expect(container.querySelector("[data-help-feedback]")).toBeNull();
    expect(container.querySelector(".rha-fb, .rha-fb-h, .rha-fbk-row, .rha-fbk-status")).toBeNull();
    // Hidden would still be found here; gone is not.
    expect(screen.queryByRole("region", { name: "Was this helpful?", hidden: true })).toBeNull();
    expect(screen.queryByText("Was this helpful?")).toBeNull();
    for (const name of ["Yes", "No"]) expect(screen.queryByRole("button", { name, hidden: true })).toBeNull();
    // The one status line left is Copy link's.
    expect(screen.getAllByRole("status", { hidden: true }).map((s) => s.className)).toEqual(["rha-status"]);
    expect(plain(container)).toBe(expected);
  });

  it("'Still need help? Message us' calls onMessageUs; Copy link copies the article's address", async () => {
    const onMessageUs = vi.fn();
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<HelpArticle {...props({ onMessageUs })} />);
    fireEvent.click(screen.getByRole("button", { name: "Still need help? Message us" }));
    expect(onMessageUs).toHaveBeenCalledTimes(1);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    });
    expect(writeText).toHaveBeenCalledWith(new URL("/dashboard/help/put-your-rates-on-your-website", window.location.href).toString());
    expect(screen.getByText("Link copied.")).toBeInTheDocument();
  });

  it("Copy link failing says so and shows the link to copy by hand", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText: vi.fn(async () => Promise.reject(new Error("denied"))) }, configurable: true });
    render(<HelpArticle {...props({ shareUrl: "https://app.example/help/rate-widget" })} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    });
    expect(screen.getByText("Couldn't copy the link. Here it is: https://app.example/help/rate-widget")).toBeInTheDocument();
  });

  it("Related lists only the articles the app can title", () => {
    const article: HelpArticleData = { ...FIXTURE_ARTICLE, related: [...Object.keys(TITLES), "no-such-article"] };
    render(<HelpArticle {...props({ article, articleTitle: (s) => TITLES[s] ?? null })} />);
    const links = screen.getAllByRole("link").filter((a) => a.closest(".rha-related"));
    expect(links.map((a) => a.textContent)).toEqual(Object.values(TITLES));
    expect(links[0]).toHaveAttribute("href", "/dashboard/help/turn-on-your-lenders-and-set-how-youre-paid");
  });

  it("the stand-ins of the real bundle (no pictures yet) leave the steps without pictures and log nothing", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { container } = render(<HelpArticle {...props({ images: {} as HelpArticleProps["images"] })} />);
    expect(container.querySelectorAll("li.rha-step")).toHaveLength(7);
    expect(container.querySelector("img")).toBeNull();
    // Shots the bundle doesn't list at all are reported, once each, with their ids.
    expect(err.mock.calls.filter((c) => String(c[0]).includes("no image for this step")).length).toBe(6);
  });
});

describe("HelpArticle, R-20 item 2: an article on a plan the reader doesn't have", () => {
  it("the whole article shows; under the title 'Part of the Rates plan. You're on Signature.' and one 'See plans'", () => {
    const { container } = render(<HelpArticle {...props({ userPlanKeys: ["signature"] })} />);
    expect(screen.getByText("Included in: Rates")).toBeInTheDocument();
    expect(screen.getByText("Part of the Rates plan. You're on Signature.")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "See plans" })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "See plans" })).toHaveAttribute("href", "/dashboard/upgrade");
    expect(container.querySelectorAll("li.rha-step")).toHaveLength(7);
    expect(screen.getByRole("region", { name: "Quick answer" })).toBeInTheDocument();
  });

  it("the plan line is absent when the reader's plan is unknown", () => {
    render(<HelpArticle {...props({ userPlanKeys: null })} />);
    expect(screen.getByText("Included in: Rates")).toBeInTheDocument();
    expect(screen.queryByText(/Part of the/)).toBeNull();
    expect(screen.queryByRole("link", { name: "See plans" })).toBeNull();
  });

  it("the plan line is absent when the reader's plan has no name in the bundle", () => {
    render(<HelpArticle {...props({ userPlanKeys: ["legacy-plan"] })} />);
    expect(screen.getByText("Included in: Rates")).toBeInTheDocument();
    expect(screen.queryByText(/Part of the/)).toBeNull();
    expect(screen.queryByText(/You're on/)).toBeNull();
  });
});

describe("HelpArticle, R-19: Take me there", () => {
  it("absent without onGoTo, even on steps with goTo", () => {
    const { container } = render(<HelpArticle {...props({ article: articleWithGoTo() })} />);
    expect(container.querySelectorAll("li.rha-step")).toHaveLength(7);
    expect(screen.queryByRole("button", { name: "Take me there" })).toBeNull();
  });

  it("absent on steps without goTo, even with onGoTo", () => {
    const { container } = render(<HelpArticle {...props({ onGoTo: vi.fn() })} />);
    expect(container.querySelectorAll("li.rha-step")).toHaveLength(7);
    expect(screen.queryByRole("button", { name: "Take me there" })).toBeNull();
  });

  it("with both: a real button on exactly the steps with goTo, calling onGoTo(goTo, step) (v2.66.0: the step for the way-there note)", () => {
    const onGoTo = vi.fn();
    const { container } = render(<HelpArticle {...props({ article: articleWithGoTo(), onGoTo })} />);
    const buttons = screen.getAllByRole("button", { name: "Take me there" });
    expect(buttons).toHaveLength(2);
    expect(buttons[0]!.tagName).toBe("BUTTON");
    expect(buttons[0]!.closest("li")).toBe(container.querySelector("#help-step-1"));
    expect(buttons[1]!.closest("li")).toBe(container.querySelector("#help-step-6"));
    fireEvent.click(buttons[1]!);
    expect(onGoTo).toHaveBeenCalledWith({ path: "/dashboard/rate-widget", guide: "rate-widget-copy-code" }, { title: "Copy the code", stepNumber: 6 });
  });

  it("in the panel too", () => {
    const onGoTo = vi.fn();
    render(<HelpArticle {...props({ article: articleWithGoTo(), onGoTo, variant: "panel" })} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Take me there" })[0]!);
    expect(onGoTo).toHaveBeenCalledWith({ path: "/dashboard/account", guide: "account-menu" }, { title: "Open the Rate Widget page", stepNumber: 1 });
  });
});

describe("HelpArticle, panel (M3, R-6)", () => {
  it("'‹ Back' calls onBack; the title is an h4; no 'On this page' rail", () => {
    const onBack = vi.fn();
    render(<HelpArticle {...props({ variant: "panel", onBack })} />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("heading", { level: 4, name: "Put your rates on your website" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
    expect(screen.queryByRole("navigation", { name: "On this page" })).toBeNull();
    expect(screen.getByRole("heading", { level: 5, name: "Quick answer" })).toBeInTheDocument();
  });

  it("'Open full page ↗' at the top and 'See the full article, with large pictures ↗' at the end open a new tab, with the sr-only words", () => {
    const { container } = render(<HelpArticle {...props({ variant: "panel" })} />);
    const top = screen.getByRole("link", { name: "Open full page (opens in a new tab)" });
    const end = screen.getByRole("link", { name: "See the full article, with large pictures (opens in a new tab)" });
    for (const a of [top, end]) {
      expect(a).toHaveAttribute("href", "/dashboard/help/put-your-rates-on-your-website");
      expect(a).toHaveAttribute("target", "_blank");
      expect(a).toHaveAttribute("rel", "noopener");
      const sr = a.querySelector(".rha-sr")!;
      expect(sr).toHaveTextContent("(opens in a new tab)");
      expect(a.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    }
    expect(container.querySelector(".rha-bar")!.contains(top)).toBe(true);
    // The end link comes after the last step.
    const lastStep = container.querySelectorAll("li.rha-step")[6]!;
    expect(lastStep.compareDocumentPosition(end) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("'Still need help? Message us' calls onMessageUs", () => {
    const onMessageUs = vi.fn();
    render(<HelpArticle {...props({ variant: "panel", onMessageUs })} />);
    fireEvent.click(screen.getByRole("button", { name: "Still need help? Message us" }));
    expect(onMessageUs).toHaveBeenCalledTimes(1);
  });

  it("inside the HelpBubble: Esc in a picture's full screen closes the picture only, and the bubble keeps focus", () => {
    window.localStorage.clear();
    forgetSendIntentMemory();
    render(
      <HelpBubble
        appSlug="pathfinder-pro"
        userId="u-1"
        userEmail="jo@example.com"
        send={vi.fn()}
        tabs={[{ id: "help", label: "Help", render: () => <HelpArticle {...props({ variant: "panel" })} /> }]}
        composerTabPosition="last"
        initialTab="help"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /^Open help and support/ }));
    const shotBtn = screen.getByRole("button", { name: "Open the picture for step 1 full screen" });
    shotBtn.focus();
    fireEvent.click(shotBtn);
    expect(screen.getByRole("dialog", { name: "Picture, full screen" })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("button", { name: "Close picture" }), { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Picture, full screen" })).toBeNull();
    expect(screen.getAllByRole("dialog")).toHaveLength(1); // the bubble's panel is still open
    expect(document.activeElement).toBe(shotBtn);
  });
});

describe("Touch targets and the stylesheet", () => {
  const rule = (selector: string) => {
    const at = HELP_ARTICLE_CSS.indexOf(`${selector}{`);
    expect(at, `no rule for ${selector}`).toBeGreaterThanOrEqual(0);
    return HELP_ARTICLE_CSS.slice(at, HELP_ARTICLE_CSS.indexOf("}", at));
  };
  it.each([".rha-btn", ".rha-crumb a", ".rha-planline a", ".rha-toc a", ".rha-bar button,.rha-bar a", ".rha-fullart", ".rha-video-ready summary,.rha-fold summary"])(
    "%s is at least 44 px tall",
    (sel) => {
      expect(rule(sel)).toMatch(/min-height:44px/);
    },
  );
  it("breadcrumb links are at least 44 px wide as well as tall (R-33; links inside a sentence are exempt)", () => {
    expect(rule(".rha-crumb a")).toMatch(/min-width:44px/);
    expect(rule(".rha-crumb a")).toMatch(/min-height:44px/);
  });
  it("the glossary word keeps its line but takes a 44 px press area", () => {
    expect(rule(".rha-term::after")).toMatch(/height:44px/);
  });
  it("the lightbox close button is 48 px", () => {
    expect(rule(".rha-lb-x")).toMatch(/width:48px;height:48px/);
  });
  it("every var() in the stylesheet has a fallback", () => {
    expect(HELP_ARTICLE_CSS).toContain(".rha-btn{");
    const bare = [...HELP_ARTICLE_CSS.matchAll(/var\(--[a-z0-9-]+\)/g)].map((m) => m[0]);
    expect(bare).toEqual([]);
  });
  it("no brand word is typed into the stylesheet or the default words", () => {
    expect(HELP_ARTICLE_CSS).toContain(".rha-btn{");
    expect(HELP_ARTICLE_CSS).not.toMatch(/rallyroo|hellorello|\brello\b/i);
  });
});
