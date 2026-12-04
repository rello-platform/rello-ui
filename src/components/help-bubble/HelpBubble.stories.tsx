import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { HelpBubble, type HelpBubbleTab } from "./HelpBubble";
import { SetupGuide, SetupGuideLayout } from "../setup-guide/SetupGuide";
import { SETUP_GUIDE_STATE_INITIAL, type SetupGuideState, type SetupGuideStep } from "../../lib/setup-guide";
import { HELP_BUBBLE_CODES, type HelpBubbleSendResult } from "../../lib/help-bubble";

/**
 * The shared help bubble (v2.58.0), on a fake app page with the Setup Guide in each of its corner states, so the
 * stack can be checked at any width: the bubble sits above the guide's minimized pill or floating card (beside a
 * card too tall to clear), the guide docked leaves the corner free, and on a phone (< 640 px) the panel is full
 * screen. `outcome` picks what the fake `send` answers. Nothing here calls a server.
 */

type Guide = "none" | "minimized" | "floating" | "docked";
type Outcome = "sent" | "unconfirmed" | "refused" | "unavailable" | "slow";

interface DemoProps {
  guide: Guide;
  outcome: Outcome;
  startOpen: boolean;
  unreadCount: number;
  extraTabs: boolean;
  screenshot: boolean;
  categories: boolean;
}

const STEPS: SetupGuideStep[] = [
  {
    id: "license",
    title: "Your license",
    required: true,
    href: "#license",
    findPath: [],
    section: "section:license",
    coach: { find: "Your license is in Settings.", tip: "Borrowers see it on every quote.", todo: ["Add your NMLS number."] },
    done: false,
  },
  {
    id: "lenders",
    title: "Your lenders",
    required: true,
    href: "#lenders",
    findPath: [],
    section: "section:lenders",
    coach: { find: "Lenders are in Settings.", tip: "Rates come from the lenders you pick.", todo: ["Pick at least one lender."] },
    done: false,
  },
];

const seq = (n: string) => /^[A-Z]+-0*(\d+)$/.exec(n)?.[1] ?? null;

function answer(outcome: Outcome, signal: AbortSignal): Promise<HelpBubbleSendResult> {
  const after = (ms: number, r: HelpBubbleSendResult) =>
    new Promise<HelpBubbleSendResult>((resolve) => {
      const t = setTimeout(() => resolve(r), ms);
      signal.addEventListener("abort", () => clearTimeout(t), { once: true });
    });
  switch (outcome) {
    case "unconfirmed":
      return after(600, { ok: false, code: HELP_BUBBLE_CODES.UNCONFIRMED });
    case "refused":
      return after(600, { ok: false, code: HELP_BUBBLE_CODES.REFUSED });
    case "unavailable":
      return after(600, { ok: false, code: HELP_BUBBLE_CODES.UNAVAILABLE });
    case "slow":
      return after(8000, { ok: true, ticketNumber: "RALLY-000042" });
    default:
      return after(600, { ok: true, ticketNumber: "RALLY-000010" });
  }
}

const NEWS_TAB: HelpBubbleTab = {
  id: "news",
  label: "News",
  render: ({ openComposer }) => (
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
      <p style={{ margin: 0 }}>An app&apos;s own tab (here, a stand-in for a News tab).</p>
      <button type="button" className="rhb-btn" onClick={() => openComposer("A question about the news: ")}>
        Ask about this
      </button>
    </div>
  ),
};

const card: React.CSSProperties = {
  background: "var(--card-background, #FFFFFF)",
  border: "1px solid var(--card-border, #D1D5DB)",
  borderRadius: 12,
  padding: 16,
  minHeight: 120,
};

function Demo({ guide, outcome, startOpen, unreadCount, extraTabs, screenshot, categories }: DemoProps) {
  const [state, setState] = React.useState<SetupGuideState>(() => ({
    ...SETUP_GUIDE_STATE_INITIAL,
    later: [],
    started: true,
    currentStepId: "license",
    minimized: guide === "minimized",
  }));
  const [open, setOpen] = React.useState(startOpen);
  const showGuide = guide !== "none";

  const page = (
    <main style={{ maxWidth: 1024, margin: "0 auto", padding: "24px 20px 160px", display: "grid", gap: 16 }}>
      <h1 style={{ margin: 0, fontSize: 22, color: "var(--foreground, #2D3339)" }}>Rates</h1>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        {["Today's rate", "Payment", "Closing costs", "APR"].map((t) => (
          <section key={t} style={card}>
            <h2 style={{ margin: 0, fontSize: 15, color: "var(--foreground, #2D3339)" }}>{t}</h2>
          </section>
        ))}
      </div>
    </main>
  );

  const bubble = (
    <HelpBubble
      appSlug="pathfinder-pro"
      userId="story-user"
      userEmail="jordan@summitpeak.example"
      send={(_draft, { signal }) => answer(outcome, signal)}
      formatTicketNumber={seq}
      unreadCount={unreadCount}
      tabs={extraTabs ? [NEWS_TAB] : undefined}
      uploadScreenshot={
        screenshot
          ? () => new Promise((resolve) => setTimeout(() => resolve({ ok: true, key: "story/shot.png" }), 400))
          : undefined
      }
      categories={
        categories
          ? [
              { value: "OTHER", label: "General" },
              { value: "TECHNICAL", label: "Technical" },
            ]
          : undefined
      }
      open={open}
      onOpenChange={setOpen}
    />
  );

  const setupGuide = showGuide ? (
    <SetupGuide steps={STEPS} state={state} onStateChange={setState} onNavigate={() => undefined} planLabel="Rates package" />
  ) : null;

  return (
    <div style={{ minHeight: "100vh", background: "var(--background, #FAFBFC)" }}>
      {guide === "docked" ? (
        <SetupGuideLayout guide={setupGuide}>{page}</SetupGuideLayout>
      ) : (
        <>
          {page}
          {setupGuide}
        </>
      )}
      {bubble}
    </div>
  );
}

const meta = {
  title: "Components/HelpBubble",
  component: Demo,
  parameters: { layout: "fullscreen" },
  args: {
    guide: "none",
    outcome: "sent",
    startOpen: false,
    unreadCount: 0,
    extraTabs: false,
    screenshot: false,
    categories: false,
  },
  argTypes: {
    guide: { control: "inline-radio", options: ["none", "minimized", "floating", "docked"] },
    outcome: { control: "inline-radio", options: ["sent", "unconfirmed", "refused", "unavailable", "slow"] },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No Setup Guide: the bubble rests in the corner. Type a message and send it: the ticket number shows as "#10". */
export const Default: Story = {};

/** The panel open. Esc closes it and focus goes back to the bubble; Tab stays inside. */
export const Open: Story = { args: { startOpen: true } };

/** The guide minimized: the bubble sits above its corner button. */
export const AboveGuidePill: Story = { args: { guide: "minimized" } };

/** The guide floating (computer, no column): the bubble sits above the card; a card too tall to clear puts it beside. */
export const AboveGuideCard: Story = { args: { guide: "floating" } };

/** The guide docked in its column: the corner is free. On a phone the guide is the bottom card and the bubble sits above it. */
export const GuideDocked: Story = { args: { guide: "docked" } };

/** Sending never confirmed: the words stay, "Try again" sends the same message (same id), never a second one. */
export const Unconfirmed: Story = { args: { startOpen: true, outcome: "unconfirmed" } };

/** The message was refused: change it and try again (different words get a new id). */
export const Refused: Story = { args: { startOpen: true, outcome: "refused" } };

/** Support can't be reached: the words are kept. */
export const Unavailable: Story = { args: { startOpen: true, outcome: "unavailable" } };

/** A slow answer: "Sending your message…" is announced; close the panel and reopen, the send is still running. */
export const Slow: Story = { args: { startOpen: true, outcome: "slow" } };

/** An app's extra tab (Rallyroo's Messages/News, or a later in-bubble thread), with an unread badge. */
export const ExtraTabsAndUnread: Story = { args: { extraTabs: true, unreadCount: 3, startOpen: true } };

/** The optional fields: a screenshot (only when the app supplies an upload function) and categories. */
export const ScreenshotAndCategories: Story = { args: { startOpen: true, screenshot: true, categories: true } };
