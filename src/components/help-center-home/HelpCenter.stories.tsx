import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import type { HelpStartHere } from "@rello-platform/help-content";
import { HelpCenterHome, type HelpCenterHomeProps } from "./HelpCenterHome";
import { HelpTab } from "../help-tab/HelpTab";
import { WayThere } from "../way-there/WayThere";
import { HelpBubble } from "../help-bubble/HelpBubble";
import { FIXTURE_GLOSSARY, FIXTURE_PLANS } from "../../test/help-article-fixture";
import { HOME_ARTICLES, HOME_BUNDLE, HOME_TOPICS, fixtureSearch } from "../../test/help-home-fixture";
import { IMAGES, PFP_TOKENS } from "../../test/pfp-story";

/**
 * v2.66.0 (HELP PAGES P-7): the Help Center home (M1), the bubble's Help tab (M3) and the way there (R-19).
 * The bundle is a small stand-in (7 articles, 3 topics); the search answers "website rates", "rates" and "signture",
 * and finds nothing for anything else. PathfinderPro's tokens are set on the wrapper. Nothing here calls a server.
 */

const START: HelpStartHere = {
  planName: "Rates",
  steps: [
    { label: "Add your Licensing Info and Logo", done: true, articleSlug: "set-the-sample-borrower" },
    { label: "Turn on your lenders", done: true, articleSlug: "turn-on-your-lenders" },
    { label: "Set the sample borrower", done: false, articleSlug: "set-the-sample-borrower" },
    { label: "Put your rates on your website", done: false, articleSlug: "put-your-rates-on-your-website" },
  ],
  guideSlug: "get-started-with-rates",
};

function home(over: Partial<HelpCenterHomeProps> = {}): HelpCenterHomeProps {
  return {
    bundle: HOME_BUNDLE,
    search: fixtureSearch(),
    startHere: START,
    popular: ["put-your-rates-on-your-website", "turn-on-your-lenders", "create-your-signature", "change-your-plan"],
    articleHref: (slug) => `#/help/${slug}`,
    onOpenArticle: (slug) => console.warn("[story] onOpenArticle", slug),
    onMessageUs: () => console.warn("[story] onMessageUs"),
    onZeroResults: (q, m) => console.warn("[story] onZeroResults", q, m),
    suggestions: ["website rates", "signature", "change my plan"],
    footer: { commit: "1d0e9f010edda0609ef36210ede6b4bfe286d40c", builtAt: new Date(Date.now() - 3 * 3600_000).toISOString(), stale: false },
    ...over,
  };
}

const meta: Meta<typeof HelpCenterHome> = {
  title: "Components/HelpCenter (v2.66.0)",
  component: HelpCenterHome,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof HelpCenterHome>;

const Page = ({ children }: { children: React.ReactNode }) => (
  <div style={{ ...PFP_TOKENS, minHeight: "100vh" }}>
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: "32px clamp(16px, 4vw, 32px)" }}>{children}</main>
  </div>
);

/** M1: the home, as it opens. Compare at 1440 and 390 wide. */
export const Home: Story = { render: () => <Page><HelpCenterHome {...home()} /></Page> };

/** R-3 / R-13 / R-14: no Start here, no Popular (stats not ready), and the footer after a failed refresh. */
export const HomeQuiet: Story = {
  render: () => (
    <Page>
      <HelpCenterHome {...home({ startHere: undefined, popular: null, footer: { commit: "1d0e9f010edda0609ef36210ede6b4bfe286d40c", builtAt: new Date(Date.now() - 2 * 86400_000).toISOString(), stale: true } })} />
    </Page>
  ),
};

function Bubble({ controlled }: { controlled: boolean }) {
  const [open, setOpen] = React.useState(true);
  const [slug, setSlug] = React.useState<string | null>(controlled ? "put-your-rates-on-your-website" : null);
  return (
    <div style={{ ...PFP_TOKENS, minHeight: "100vh" }}>
      <HelpBubble
        appSlug="pathfinder-pro"
        userId="story-user"
        userEmail="megan@example.com"
        send={() => new Promise((r) => setTimeout(() => r({ ok: true, ticketNumber: "DEMO-000066" }), 400))}
        open={open}
        onOpenChange={setOpen}
        composerTabPosition="last"
        initialTab="help"
        copy={{ title: "PathfinderPro Help", composerTab: "Message us" }}
        tabs={[
          {
            id: "help",
            label: "Help",
            render: (api) => (
              <HelpTab
                api={api}
                articles={HOME_ARTICLES.slice(0, 3)}
                allArticles={HOME_ARTICLES}
                images={IMAGES}
                glossary={FIXTURE_GLOSSARY}
                plans={FIXTURE_PLANS}
                userPlanKeys={["rates"]}
                seePlansHref="#plans"
                search={fixtureSearch()}
                fullPageHref={(s) => `#/help/${s}`}
                centerHref="#/help"
                topics={HOME_TOPICS}
                onHandoff={(a) => console.warn("[story] onHandoff", a)}
                onZeroResults={(q, m) => console.warn("[story] onZeroResults", q, m)}
                {...(controlled ? { openSlug: slug, onOpenSlugChange: setSlug } : {})}
              />
            ),
          },
        ]}
      />
    </div>
  );
}

/** M3: the Help tab's list, inside the real HelpBubble (uncontrolled). */
export const TabList: Story = { render: () => <Bubble controlled={false} /> };

/** M3: an article open in the tab (controlled, R-14 D-6: the app holds `openSlug`). */
export const TabArticleOpen: Story = { render: () => <Bubble controlled /> };

/**
 * R-19: the app has navigated after "Take me there" on step 6 and hands WayThere the key; the target ("Copy code") sits far down the page. Scroll
 * away from it and the Setup Guide's cue shows at that edge.
 */
export const WayThereOffScreen: Story = {
  render: function Way() {
    const [way, setWay] = React.useState<{ guide: string; title: string } | null>({ guide: "rate-widget-copy-code", title: "Copy the code" });
    return (
      <div style={{ ...PFP_TOKENS, minHeight: "100vh", padding: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr)", gap: 16, maxWidth: 720 }}>
          <h1 style={{ margin: 0 }}>Rate Widget</h1>
          <div style={{ height: 1400, border: "1px dashed #D1D5DB", borderRadius: 12, padding: 16, color: "#6B7280" }}>The widget's settings.</div>
          <div style={{ display: "flex", gap: 12, alignItems: "center", padding: 16, background: "#fff", border: "1px solid #E5E7EB", borderRadius: 12 }}>
            <span>Add to Website</span>
            <button type="button" data-guide="rate-widget-copy-code" style={{ minHeight: 44, padding: "0 16px", borderRadius: 8, background: "#1E3A5F", color: "#fff", border: 0 }}>
              Copy code
            </button>
          </div>
          <div style={{ height: 600 }} />
        </div>
        <WayThere guide={way?.guide ?? null} title={way?.title ?? ""} tip="Press Copy code, then paste it into your website." onDismiss={() => setWay(null)} />
      </div>
    );
  },
};
