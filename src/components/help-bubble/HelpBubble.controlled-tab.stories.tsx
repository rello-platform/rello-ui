import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { HelpBubble, type HelpBubbleTab } from "./HelpBubble";
import { HELP_BUBBLE_COMPOSER_TAB_ID, type HelpBubbleSendResult } from "../../lib/help-bubble";

/**
 * v2.64.0's controlled tab (`activeTab` + `onActiveTabChange`), laid out as the Help Center's bubble (R-6): a Help tab
 * first, the composer's tab last as "Message us".
 *   - The page's own buttons ("How does this work?", "Still stuck? Message us") open the bubble on a tab with no tab
 *     `api` in hand: they set `open` and `activeTab`.
 *   - A tab click inside the bubble calls `onActiveTabChange`; the app sets `activeTab` and the tab switches.
 *   - Turn `followChanges` off to see that the bubble never switches on its own while controlled: clicks are reported
 *     (the log under the buttons) and nothing moves.
 *   - `unknownId` sets an id no tab has: the composer's tab shows and the console warns with the id.
 * Nothing here calls a server.
 */

interface DemoProps {
  followChanges: boolean;
  unknownId: boolean;
}

const MESSAGE_US = HELP_BUBBLE_COMPOSER_TAB_ID;

function Demo({ followChanges, unknownId }: DemoProps) {
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState<string>("help");
  const [asked, setAsked] = React.useState<string[]>([]);

  const send = React.useCallback(
    () =>
      new Promise<HelpBubbleSendResult>((resolve) => {
        setTimeout(() => resolve({ ok: true, ticketNumber: "DEMO-000064" }), 400);
      }),
    [],
  );

  const onActiveTabChange = React.useCallback(
    (id: string) => {
      setAsked((list) => [id, ...list].slice(0, 5));
      if (followChanges) setActive(id);
    },
    [followChanges],
  );

  const tabs = React.useMemo<HelpBubbleTab[]>(
    () => [
      {
        id: "help",
        label: "Help",
        render: (api) => (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: 16 }}>
            <strong>Help for this page</strong>
            <p style={{ margin: 0 }}>Put your rates on your website</p>
            <button type="button" style={{ minHeight: 44 }} onClick={() => api.openComposer("I read 'Put your rates on your website' and still need help: ")}>
              Still need help? Message us
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  const openOn = (id: string) => {
    setActive(id);
    setOpen(true);
  };

  return (
    <div style={{ minHeight: "100vh", padding: 24, background: "var(--background, #FAFBFC)", color: "var(--foreground, #2D3339)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <button type="button" style={{ minHeight: 44, padding: "0 14px" }} onClick={() => openOn("help")}>
          How does this work?
        </button>
        <button type="button" style={{ minHeight: 44, padding: "0 14px" }} onClick={() => openOn(MESSAGE_US)}>
          Still stuck? Message us
        </button>
      </div>
      <p aria-live="polite" style={{ marginTop: 16, fontSize: 13, color: "var(--neutral-600, #525B62)" }}>
        activeTab: <code>{unknownId ? "faq (no such tab)" : active}</code> · asked for (newest first):{" "}
        <code>{asked.length > 0 ? asked.join(", ") : "nothing yet"}</code>
      </p>
      <HelpBubble
        appSlug="storybook"
        userId="story-user"
        userEmail="jo@example.com"
        send={send}
        tabs={tabs}
        composerTabPosition="last"
        copy={{ composerTab: "Message us", title: "Support" }}
        open={open}
        onOpenChange={setOpen}
        activeTab={unknownId ? "faq" : active}
        onActiveTabChange={onActiveTabChange}
      />
    </div>
  );
}

const meta = {
  title: "Components/HelpBubble/Controlled tab (v2.64.0)",
  component: Demo,
  parameters: { layout: "fullscreen" },
  args: { followChanges: true, unknownId: false },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The page's buttons open the bubble on Help or on "Message us"; clicks inside switch because the app follows them. */
export const Controlled: Story = {};

/** The app ignores the requests: every click is reported under the buttons, and the tab never moves on its own. */
export const AppIgnoresRequests: Story = { args: { followChanges: false } };

/** An id no tab has: the composer's tab shows, and the console warns once with the id. */
export const UnknownId: Story = { args: { unknownId: true } };
