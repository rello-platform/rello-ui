import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HelpBubble, type HelpBubbleProps } from "./HelpBubble";
import { forgetSendIntentMemory, sendIntentKey } from "./send-intent";
import { HELP_BUBBLE_CODES, type HelpBubbleDraft } from "../../lib/help-bubble";

/*
 * PFP GATEWAY 1717 — AUDIT 111 HOLD A-7946 on rello-ui #54: words edited back to an earlier autosave after a failed send
 * must be saved. Send writes the sent words as the stored draft (sendIntentId); if the bubble's "last saved" marker still
 * names the earlier autosave, every flush (pagehide, close, unmount, the debounce) skips, and a reload brings back the
 * sent words instead of what is in the box.
 *
 * Each case: "earlier draft" autosaves (300 ms) → changed to "submitted revision" and sent before the next autosave → the
 * send answers UNAVAILABLE (or REQUEST_ID_REUSED) → edited back to "earlier draft" → one ending. Then: storage holds
 * "earlier draft" while the unanswered id stays bound to "submitted revision", a reload shows "earlier draft", and the
 * next send carries a NEW id (the words differ from the sent ones).
 *
 * "Reload" is what the auditor simulated: unmount, forget the page's memory, mount again (localStorage stays).
 */

type SendFn = HelpBubbleProps["send"];
const KEY = sendIntentKey("pathfinder-pro", "user-1");
const EARLIER = "earlier draft";
const SUBMITTED = "submitted revision";

function bubble(props: Partial<HelpBubbleProps> & { send: SendFn }) {
  return <HelpBubble appSlug="pathfinder-pro" userId="user-1" userEmail="jo@example.com" {...props} />;
}

const launcher = () => screen.getByRole("button", { name: /^Open help and support/ });
const box = () => screen.getByRole("textbox", { name: "Your message" }) as HTMLTextAreaElement;
const sendButton = () => screen.getByRole("button", { name: "Send" });
const open = () => fireEvent.click(launcher());
const type = (text: string) => fireEvent.change(box(), { target: { value: text } });
const esc = () => fireEvent.keyDown(window, { key: "Escape" });
const idsOf = (send: ReturnType<typeof vi.fn>) => send.mock.calls.map((c) => (c[0] as HelpBubbleDraft).clientRequestId);
const descriptionsOf = (send: ReturnType<typeof vi.fn>) => send.mock.calls.map((c) => (c[0] as HelpBubbleDraft).description);
/** What localStorage holds: the composer's words, and the unanswered send's words (null when there is none). */
function storedNow(): { draft: string | null; intent: string | null } {
  const raw = window.localStorage.getItem(KEY);
  if (raw === null) return { draft: null, intent: null };
  const v = JSON.parse(raw) as { draft?: { text?: string }; intent?: { draft?: { text?: string } } | null };
  return { draft: v.draft?.text ?? null, intent: v.intent?.draft?.text ?? null };
}
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));

beforeEach(() => {
  window.localStorage.clear();
  forgetSendIntentMemory();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

/**
 * Steps 1–4 of the auditor's case: autosave "earlier draft", send "submitted revision" before the next autosave, the send
 * fails with `code`, edit back to "earlier draft". Returns the view and the send mock.
 */
async function earlierDraftAfterAFailedSend(code: string) {
  const send = vi.fn<SendFn>(async () => ({ ok: false, code }));
  const view = render(bubble({ send }));
  open();
  type(EARLIER);
  await waitFor(() => expect(storedNow().draft).toBe(EARLIER)); // the 300 ms autosave
  type(SUBMITTED);
  fireEvent.click(sendButton()); // before that change's autosave
  await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
  await screen.findByRole("alert");
  expect(descriptionsOf(send)).toEqual([SUBMITTED]);
  type(EARLIER);
  return { view, send };
}

/** After the ending: a reload shows "earlier draft", and sending it carries a NEW id. */
async function reloadShowsEarlierAndSendsANewId(send: ReturnType<typeof vi.fn<SendFn>>) {
  forgetSendIntentMemory();
  const view = render(bubble({ send }));
  open();
  expect(box()).toHaveValue(EARLIER);
  fireEvent.click(sendButton());
  await waitFor(() => expect(send).toHaveBeenCalledTimes(2));
  expect(descriptionsOf(send)).toEqual([SUBMITTED, EARLIER]);
  const [first, second] = idsOf(send);
  expect(second).not.toBe(first);
  view.unmount();
}

describe("AUDIT 111 A-7946: an earlier draft edited back after a failed send is saved", () => {
  it("the auditor's case: pagehide saves it", async () => {
    const { view, send } = await earlierDraftAfterAFailedSend(HELP_BUBBLE_CODES.UNAVAILABLE);
    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    expect(storedNow()).toEqual({ draft: EARLIER, intent: SUBMITTED });
    view.unmount();
    await reloadShowsEarlierAndSendsANewId(send);
  });

  it("closing the panel saves it", async () => {
    const { view, send } = await earlierDraftAfterAFailedSend(HELP_BUBBLE_CODES.UNAVAILABLE);
    esc();
    expect(storedNow()).toEqual({ draft: EARLIER, intent: SUBMITTED });
    view.unmount();
    await reloadShowsEarlierAndSendsANewId(send);
  });

  it("unmounting saves it", async () => {
    const { view, send } = await earlierDraftAfterAFailedSend(HELP_BUBBLE_CODES.UNAVAILABLE);
    view.unmount();
    expect(storedNow()).toEqual({ draft: EARLIER, intent: SUBMITTED });
    await reloadShowsEarlierAndSendsANewId(send);
  });

  it("the debounce saves it", async () => {
    const { view, send } = await earlierDraftAfterAFailedSend(HELP_BUBBLE_CODES.UNAVAILABLE);
    await wait(600); // twice the 300 ms autosave delay
    expect(storedNow()).toEqual({ draft: EARLIER, intent: SUBMITTED });
    // Unmount alone would also flush, so prove the debounce did it: storage already held it before the unmount.
    view.unmount();
    await reloadShowsEarlierAndSendsANewId(send);
  });

  it("after REQUEST_ID_REUSED (the id is dropped, the words kept), pagehide saves it", async () => {
    const { view, send } = await earlierDraftAfterAFailedSend(HELP_BUBBLE_CODES.REQUEST_ID_REUSED);
    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    expect(storedNow()).toEqual({ draft: EARLIER, intent: null });
    view.unmount();
    await reloadShowsEarlierAndSendsANewId(send);
  });
});
