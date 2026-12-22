import * as React from "react";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HelpGoTo } from "@rello-platform/help-content";
import { HelpBubble, WayThere } from "../dist/client.js";
import { HelpArticle, HelpCenterHome, HelpTab, ScreenshotLightbox } from "../dist/help.js";
import { FIXTURE_GLOSSARY, FIXTURE_PLANS, articleWithGoTo, withPictures } from "./test/help-article-fixture";
import { HOME_ARTICLES, HOME_BUNDLE, HOME_TOPICS, fixtureSearch } from "./test/help-home-fixture";

/*
 * v3.0.0: the two built files as an app has them, HelpBubble and WayThere from dist/client.js and the help components
 * from dist/help.js. Everything that passes between them is a prop, the page (focus, key events, <body>, `data-guide`)
 * or React itself; these hold each of those. What the files may share is src/help-entry-shared-state.test.ts.
 */

const ARTICLE = articleWithGoTo(); // "Put your rates on your website", with "Take me there" on steps 1 and 6
const ALL = [ARTICLE, ...HOME_ARTICLES.slice(1)];

beforeEach(() => {
  window.localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.body.style.overflow = "";
});

function App({ send = vi.fn(), onHandoff = vi.fn(), onGoTo }: { send?: ReturnType<typeof vi.fn>; onHandoff?: ReturnType<typeof vi.fn>; onGoTo?: (g: HelpGoTo, s: { title: string; stepNumber: number }) => void }) {
  return (
    <HelpBubble
      appSlug="pathfinder-pro"
      userId="u-1"
      userEmail="jo@example.com"
      send={send}
      composerTabPosition="last"
      initialTab="help"
      copy={{ composerTab: "Message us" }}
      tabs={[
        {
          id: "help",
          label: "Help",
          render: (api: React.ComponentProps<typeof HelpTab>["api"]) => (
            <HelpTab
              api={api}
              articles={ALL.slice(0, 3)}
              allArticles={ALL}
              images={withPictures()}
              glossary={FIXTURE_GLOSSARY}
              plans={FIXTURE_PLANS}
              userPlanKeys={["rates"]}
              seePlansHref="/dashboard/upgrade"
              search={fixtureSearch()}
              fullPageHref={(slug: string) => `/dashboard/help/${slug}`}
              centerHref="/dashboard/help"
              topics={HOME_TOPICS}
              onHandoff={onHandoff}
              onGoTo={onGoTo}
            />
          ),
        },
      ]}
    />
  );
}

const bubble = () => document.querySelector<HTMLElement>("[data-help-bubble-panel]");
const openBubble = () => fireEvent.click(screen.getByRole("button", { name: /^Open help and support/ }));
const openArticle = () => fireEvent.click(screen.getByRole("button", { name: /Put your rates on your website/ }));

describe("HelpTab (dist/help.js) inside HelpBubble (dist/client.js)", () => {
  it("lists, opens an article with focus on its heading, and Back returns to the item", () => {
    render(<App />);
    openBubble();
    expect(within(bubble()!).getByRole("heading", { name: "Help for this page" })).toBeInTheDocument();
    openArticle();
    const title = within(bubble()!).getByRole("heading", { level: 4, name: ARTICLE.title });
    expect(document.activeElement).toBe(title);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /Put your rates on your website/ }));
  });

  it("'Message us' on an article hands over, then opens the bubble's composer with the words in it", () => {
    const onHandoff = vi.fn();
    render(<App onHandoff={onHandoff} />);
    openBubble();
    openArticle();
    fireEvent.click(within(bubble()!).getByRole("button", { name: "Still need help? Message us" }));
    expect(onHandoff).toHaveBeenCalledWith({ slug: ARTICLE.slug, title: ARTICLE.title });
    expect(screen.getByRole("textbox", { name: "Your message" })).toHaveValue(`I read '${ARTICLE.title}' and still need help: `);
  });

  it("Esc closes the word's meaning only; the next Esc closes the bubble", () => {
    render(<App />);
    openBubble();
    openArticle();
    fireEvent.click(screen.getByRole("button", { name: "sample borrower" }));
    const meaning = screen.getByRole("dialog", { name: "Default Assumptions" });
    fireEvent.keyDown(meaning, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Default Assumptions" })).toBeNull();
    expect(bubble()).not.toBeNull();
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" }); // control: the bubble does listen
    expect(bubble()).toBeNull();
  });

  it("Esc in a full-screen picture closes the picture only, gives focus back and frees the page's scroll", () => {
    document.body.style.overflow = "scroll";
    render(<App />);
    openBubble();
    openArticle();
    const shot = screen.getByRole("button", { name: "Open the picture for step 1 full screen" });
    shot.focus();
    const before = document.body.style.overflow;
    fireEvent.click(shot);
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.keyDown(screen.getByRole("button", { name: "Close picture" }), { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Picture, full screen" })).toBeNull();
    expect(bubble()).not.toBeNull();
    expect(document.activeElement).toBe(shot);
    expect(document.body.style.overflow).toBe(before);
  });

  it("Esc in a search box with words stays in the search; with an empty box it closes the bubble", async () => {
    const user = userEvent.setup();
    render(<App />);
    openBubble();
    const box = screen.getByRole("combobox", { name: "Search help" });
    await user.type(box, "rates");
    expect(screen.getAllByRole("option").length).toBeGreaterThan(0);
    await user.keyboard("{Escape}");
    await user.keyboard("{Escape}");
    expect(box).toHaveValue("");
    expect(bubble()).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(bubble()).toBeNull();
  });

  it("Tab from the bubble's last control wraps to its first, with the help tab's controls between them", () => {
    render(<App />);
    openBubble();
    const last = within(bubble()!).getByRole("button", { name: "Message us" });
    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(bubble()!.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(last);
  });

  it("no id is used twice on a page with the bubble and the full article (both files count with React's useId)", () => {
    const { container } = render(
      <>
        <HelpArticle
          article={ARTICLE}
          images={withPictures()}
          glossary={FIXTURE_GLOSSARY}
          plans={FIXTURE_PLANS}
          userPlanKeys={["rates"]}
          seePlansHref="/dashboard/upgrade"
          articleHref={(slug: string) => `/dashboard/help/${slug}`}
          onFeedback={vi.fn()}
          onMessageUs={vi.fn()}
          variant="page"
        />
        <App />
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: /^Open help and support/ }));
    fireEvent.click(within(bubble()!).getByRole("button", { name: /Put your rates on your website/ }));
    const ids = Array.from(container.ownerDocument.querySelectorAll("[id]")).map((el) => el.id);
    expect(ids.length).toBeGreaterThan(20);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });
});

describe("inside dist/help.js, the pieces still reach each other", () => {
  it("one stylesheet per article (the style scope), and a word in the text finds the article's glossary (the inline context)", () => {
    const { container } = render(
      <HelpArticle
        article={ARTICLE}
        images={withPictures()}
        glossary={FIXTURE_GLOSSARY}
        plans={FIXTURE_PLANS}
        userPlanKeys={["rates"]}
        seePlansHref="/dashboard/upgrade"
        articleHref={(slug: string) => `/dashboard/help/${slug}`}
        onFeedback={vi.fn()}
        onMessageUs={vi.fn()}
        variant="page"
      />,
    );
    expect(container.querySelectorAll("style[data-rello-help-css]")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "sample borrower" })).toBeInTheDocument();
  });

  it("one scroll lock for every open picture: the first saves the page's overflow, the last puts it back", () => {
    document.body.style.overflow = "scroll";
    const image = Object.values(withPictures())[0]!;
    const Two = ({ a, b }: { a: boolean; b: boolean }) => (
      <>
        <ScreenshotLightbox image={image} open={a} onClose={vi.fn()} />
        <ScreenshotLightbox image={image} open={b} onClose={vi.fn()} />
      </>
    );
    const { rerender } = render(<Two a b />);
    expect(document.body.style.overflow).toBe("hidden");
    rerender(<Two a={false} b />);
    expect(document.body.style.overflow).toBe("hidden");
    rerender(<Two a={false} b={false} />);
    expect(document.body.style.overflow).toBe("scroll");
  });

  it("the Help Center home renders on a server, with its styles once", () => {
    const html = renderToString(<HelpCenterHome bundle={HOME_BUNDLE} search={fixtureSearch()} articleHref={(s: string) => `/help/${s}`} onOpenArticle={vi.fn()} onMessageUs={vi.fn()} onZeroResults={vi.fn()} footer={{ commit: "1d0e9f0", builtAt: "2026-12-10T00:00:00.000Z", stale: false }} />);
    expect(html.match(/data-rello-help-css/g)).toHaveLength(1);
    expect(html.match(/data-rello-help-home-css/g)).toHaveLength(1);
  });
});

describe("HelpArticle's 'Take me there' (dist/help.js) and WayThere (dist/client.js)", () => {
  it("the key and the step's title a press hands over outline that target on the page", async () => {
    const target = document.createElement("div");
    target.setAttribute("data-guide", "account-menu");
    target.scrollIntoView = vi.fn();
    target.getBoundingClientRect = () => ({ top: 300, bottom: 340, left: 10, right: 310, width: 300, height: 40, x: 10, y: 300, toJSON: () => ({}) }) as DOMRect;
    document.body.appendChild(target);
    function Way() {
      const [way, setWay] = React.useState<{ guide: string; title: string } | null>(null);
      return (
        <>
          <App onGoTo={(g, s) => setWay({ guide: g.guide ?? "", title: s.title })} />
          <WayThere guide={way?.guide ?? null} title={way?.title ?? ""} onDismiss={() => setWay(null)} />
        </>
      );
    }
    try {
      render(<Way />);
      openBubble();
      openArticle();
      expect(document.querySelector("[data-way-there-ring]")).toBeNull();
      await act(async () => {
        fireEvent.click(within(bubble()!).getAllByRole("button", { name: /Take me there/ })[0]!);
      });
      await waitFor(() => expect(document.querySelector("[data-way-there-ring]")).not.toBeNull());
      expect(screen.getByRole("note", { name: "Help: Open the Rate Widget page" })).toBeInTheDocument();
    } finally {
      target.remove();
    }
  });
});
