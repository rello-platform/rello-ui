import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { HelpBubble, type HelpBubbleSent, type HelpBubbleTab, type HelpBubbleTabApi } from "./HelpBubble";
import { HELP_BUBBLE_COMPOSER_TAB_ID, type HelpBubbleSendResult } from "../../lib/help-bubble";

/**
 * v2.59.0's tab props, on an app with its own tabs (as Rallyroo's Home / Messages / News):
 *   - `initialTab` + `composerTabPosition`: the panel opens on Home, and the composer's tab comes after the app's;
 *   - `selectTab` on the tab API: Home's "What's new" opens News, focus moving to News's tab;
 *   - `onSent`: after a send, the app opens its "Tickets" tab on the new ticket;
 *   - `initialDraft` (`handedDraft`): words and an id the app kept elsewhere show in the composer, and send with that id.
 * Turn `appTabsFirst` off to see the v2.58.0 defaults with the same tabs. Nothing here calls a server.
 */

interface DemoProps {
  appTabsFirst: boolean;
  openAfterSend: boolean;
  handedDraft: boolean;
}

let next = 41;

function Demo({ appTabsFirst, openAfterSend, handedDraft }: DemoProps) {
  const [tickets, setTickets] = React.useState<Array<{ id: string; number: string }>>([]);
  const [opened, setOpened] = React.useState<string | null>(null);

  const send = React.useCallback(
    () =>
      new Promise<HelpBubbleSendResult>((resolve) => {
        setTimeout(() => resolve({ ok: true, ticketNumber: `DEMO-${String(++next).padStart(6, "0")}` }), 400);
      }),
    [],
  );

  const onSent = React.useCallback(
    (sent: HelpBubbleSent, api: HelpBubbleTabApi) => {
      const number = sent.ticketNumber ?? "(no number)";
      setTickets((list) => [{ id: sent.clientRequestId, number }, ...list]);
      if (openAfterSend) {
        setOpened(sent.clientRequestId);
        api.selectTab("tickets");
      }
    },
    [openAfterSend],
  );

  const tabs = React.useMemo<HelpBubbleTab[]>(
    () => [
      {
        id: "home",
        label: "Home",
        render: (api) => (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: 16 }}>
            <strong>How can we help?</strong>
            <button type="button" style={{ minHeight: 44 }} onClick={() => api.openComposer()}>
              Write to us
            </button>
            <button type="button" style={{ minHeight: 44 }} onClick={() => api.selectTab("news")}>
              What&apos;s new: dark mode
            </button>
          </div>
        ),
      },
      {
        id: "tickets",
        label: "Tickets",
        render: (api) => {
          const shown = tickets.find((t) => t.id === opened);
          if (shown) {
            return (
              <div style={{ padding: 16 }}>
                <p>Ticket {shown.number}: we got your message.</p>
                <button type="button" style={{ minHeight: 44 }} onClick={() => setOpened(null)}>
                  All tickets
                </button>
              </div>
            );
          }
          return (
            <div style={{ padding: 16 }}>
              {tickets.length === 0 ? <p>No tickets yet.</p> : null}
              <ul>
                {tickets.map((t) => (
                  <li key={t.id}>
                    <button type="button" style={{ minHeight: 44 }} onClick={() => setOpened(t.id)}>
                      {t.number}
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" style={{ minHeight: 44 }} onClick={() => api.selectTab(HELP_BUBBLE_COMPOSER_TAB_ID)}>
                Write to us
              </button>
            </div>
          );
        },
      },
      { id: "news", label: "News", render: () => <p style={{ padding: 16 }}>Dark mode is here.</p> },
    ],
    [tickets, opened],
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--background, #FAFBFC)" }}>
      <HelpBubble
        appSlug="storybook"
        userId="story-user"
        userEmail="jo@example.com"
        send={send}
        tabs={tabs}
        copy={{ composerTab: "New message" }}
        {...(appTabsFirst ? { initialTab: "home", composerTabPosition: "last" as const } : {})}
        onSent={onSent}
        {...(handedDraft
          ? { initialDraft: { text: "The export button does nothing", clientRequestId: "3f2c6a1e-9b7d-4c1a-8e2f-5d6b7a8c9d0e" } }
          : {})}
      />
    </div>
  );
}

const meta = {
  title: "Components/HelpBubble/Tab props (v2.59.0)",
  component: Demo,
  parameters: { layout: "fullscreen" },
  args: { appTabsFirst: true, openAfterSend: true, handedDraft: false },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opens on Home with Home first; "What's new" goes to News; a send opens the new ticket in Tickets. */
export const OpensOnAnAppTab: Story = {};

/** The same tabs with v2.58.0's defaults: the composer's tab first and open; a send stays on the composer. */
export const Defaults: Story = { args: { appTabsFirst: false, openAfterSend: false } };

/** A draft the app kept elsewhere (`initialDraft`): open "New message" to see its words; Send uses its id. */
export const HandedDraft: Story = { args: { handedDraft: true } };
