import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import type { HelpArticle as HelpArticleData } from "@rello-platform/help-content";
import { HelpArticle, type HelpArticleProps } from "./HelpArticle";
import { HelpUnavailable } from "../help-unavailable/HelpUnavailable";
import { WasThisHelpful } from "../was-this-helpful/WasThisHelpful";
import { HelpBubble } from "../help-bubble/HelpBubble";
import { FIXTURE_ARTICLE, FIXTURE_GLOSSARY, FIXTURE_PLANS, articleWithGoTo } from "../../test/help-article-fixture";
import { IMAGES, PFP_TOKENS } from "../../test/pfp-story";

/**
 * v2.65.0 (HELP PAGES P-6): the help article pieces, built to the approved mockups M2 (article page) and M3 (the
 * article inside the bubble). The article is the real "Put your rates on your website" as help-content v0.2.0 builds
 * it; the pictures are drawn stand-ins (the real bundle has none yet), with markings laid on top (R-7).
 * The pictures are imported `?no-inline`: Vite would inline small files as `data:` URLs, which the article refuses
 * on purpose (only http(s) and in-app paths load).
 * PathfinderPro's tokens are set on the wrapper, as its app root would set them. Nothing here calls a server.
 */

const TITLES: Record<string, string> = {
  "turn-on-your-lenders-and-set-how-youre-paid": "Turn on your lenders and set how you’re paid",
  "set-the-sample-borrower-behind-your-rates": "Set the sample borrower behind your rates",
  "copy-todays-rates-into-an-email": "Copy today’s rates into an email",
  "create-and-design-your-email-signature": "Create and design your email signature",
};
const ARTICLE: HelpArticleData = { ...FIXTURE_ARTICLE, related: Object.keys(TITLES) };

function base(over: Partial<HelpArticleProps> = {}): HelpArticleProps {
  return {
    article: ARTICLE,
    images: IMAGES,
    glossary: FIXTURE_GLOSSARY,
    plans: FIXTURE_PLANS,
    userPlanKeys: ["rates"],
    seePlansHref: "#plans",
    articleHref: (slug) => `#/help/${slug}`,
    articleTitle: (slug) => TITLES[slug] ?? null,
    crumbs: [{ label: "Help Center", href: "#/help" }, { label: "Rates", href: "#/help/rates" }],
    onFeedback: (helpful) => console.warn("[story] onFeedback", helpful),
    onNote: () => new Promise((r) => setTimeout(() => r({ ok: true }), 400)),
    // PathfinderPro's own example line (M2); the shared default is empty, as it names this app's subject.
    noteCopy: { notePlaceholder: "For example: how to put rates on a Wix page" },
    onMessageUs: () => console.warn("[story] onMessageUs"),
    variant: "page",
    ...over,
  };
}

const meta: Meta<typeof HelpArticle> = {
  title: "Components/HelpArticle (v2.65.0)",
  component: HelpArticle,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof HelpArticle>;

const Page = (p: HelpArticleProps) => (
  <div style={PFP_TOKENS}>
    <main style={{ maxWidth: 1024, margin: "0 auto", padding: "32px clamp(16px, 4vw, 32px)" }}>
      <HelpArticle {...p} />
    </main>
  </div>
);

/** M2 "As it opens": the full page, on the Rates plan. Compare at 1440 and 390 wide. */
export const ArticlePage: Story = { render: () => <Page {...base()} /> };

/** v3.0.0: an app that records no answers leaves "Was this helpful?" out. */
export const ArticlePageNoFeedback: Story = { render: () => <Page {...base({ showFeedback: false })} /> };

/** R-20 item 2: the reader is on Signature. The whole article shows; the plan line sits under the title. */
export const ArticlePageNotOnPlan: Story = { render: () => <Page {...base({ userPlanKeys: ["signature"] })} /> };

/** R-19: steps 1 and 6 carry `goTo` and the app passes `onGoTo`, so they show "Take me there". */
export const ArticlePageTakeMeThere: Story = {
  render: () => <Page {...base({ article: { ...articleWithGoTo(), related: Object.keys(TITLES) }, onGoTo: (g) => console.warn("[story] onGoTo", g) })} />,
};

/** M3 "Article inside the panel": the panel variant in a 380 px column, as the bubble shows it. */
export const ArticlePanel: Story = {
  render: () => (
    <div style={{ ...PFP_TOKENS, padding: 24, display: "flex", justifyContent: "flex-end" }}>
      <div style={{ width: 380, height: 560, border: "1px solid #D1D5DB", borderRadius: 14, overflow: "auto", background: "#fff" }}>
        <HelpArticle {...base({ variant: "panel", onBack: () => console.warn("[story] onBack") })} />
      </div>
    </div>
  ),
};

/** The panel inside the real HelpBubble (Help tab first, composer last as "Message us", R-6). */
export const ArticleInBubble: Story = {
  render: function InBubble() {
    const [open, setOpen] = React.useState(true);
    return (
      <div style={{ ...PFP_TOKENS, minHeight: "100vh" }}>
        <HelpBubble
          appSlug="pathfinder-pro"
          userId="story-user"
          userEmail="megan@example.com"
          send={() => new Promise((r) => setTimeout(() => r({ ok: true, ticketNumber: "DEMO-000065" }), 400))}
          open={open}
          onOpenChange={setOpen}
          composerTabPosition="last"
          initialTab="help"
          copy={{ title: "PathfinderPro Help", composerTab: "Message us" }}
          tabs={[{ id: "help", label: "Help", render: () => <HelpArticle {...base({ variant: "panel", onBack: () => undefined })} /> }]}
        />
      </div>
    );
  },
};

/** R-20 item 3: help couldn't load; with a bubble ("Message us") and without one (the support address shows). */
export const Unavailable: Story = {
  render: () => (
    <div style={{ ...PFP_TOKENS, padding: 24, display: "grid", gap: 16, maxWidth: 560 }}>
      <HelpUnavailable onRetry={() => new Promise((r) => setTimeout(r, 800))} onMessageUs={() => console.warn("[story] onMessageUs")} />
      <HelpUnavailable onRetry={() => new Promise((r) => setTimeout(r, 800))} supportEmail="support@example.com" />
    </div>
  ),
};

/** WasThisHelpful with `onNote` (v2.65.0). The second one's note fails, then Retry succeeds. */
export const FeedbackWithNote: Story = {
  render: function Feedback() {
    const tries = React.useRef(0);
    return (
      <div style={{ ...PFP_TOKENS, padding: 24, display: "grid", gap: 24, maxWidth: 560 }}>
        <WasThisHelpful onFeedback={() => undefined} onNote={() => new Promise((r) => setTimeout(() => r({ ok: true }), 400))} />
        <WasThisHelpful
          onFeedback={() => undefined}
          onNote={() =>
            new Promise((r) =>
              setTimeout(() => r(tries.current++ === 0 ? { ok: false, error: "We couldn't save that. Try again." } : { ok: true }), 400),
            )
          }
        />
      </div>
    );
  },
};
