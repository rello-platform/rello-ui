import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HelpBubble, type HelpBubbleProps } from "./HelpBubble";
import { forgetSendIntentMemory, sendIntentKey } from "./send-intent";
import { HELP_BUBBLE_CODES, type HelpBubbleDraft, type HelpBubbleSendResult } from "../../lib/help-bubble";

/*
 * PFP GATEWAY 1703 — AUDIT 111 HOLD A-7876 (+ A-7877) on rello-ui #54: the composer's words are saved as they are
 * typed, not only when Send is pressed, so a reload brings back what is in the box now; a success clears only the
 * words it sent. The id rules don't change: an id stays bound to the words it was made for.
 *
 * "Reload" here is what the auditor simulated: unmount, forget the page's memory, mount again (localStorage stays).
 */

type SendFn = HelpBubbleProps["send"];
const KEY = sendIntentKey("pathfinder-pro", "user-1");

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
const stored = () => window.localStorage.getItem(KEY);

/** Unmount, forget the page's memory (a closed tab), mount again with the same props. */
function reload(view: ReturnType<typeof render>, props: Partial<HelpBubbleProps> & { send: SendFn }) {
  view.unmount();
  forgetSendIntentMemory();
  return render(bubble(props));
}

async function sendAndFail(send: ReturnType<typeof vi.fn>, calls: number) {
  fireEvent.click(sendButton());
  await waitFor(() => expect(send).toHaveBeenCalledTimes(calls));
  await screen.findByRole("alert");
}

beforeEach(() => {
  window.localStorage.clear();
  forgetSendIntentMemory();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("AUDIT 111 A-7876 / A-7877 (the auditor's three cases, re-written)", () => {
  it("never-sent words survive close/reopen and a reload", () => {
    const send = vi.fn<SendFn>();
    let view = render(bubble({ send }));
    open();
    type("Not sent yet");
    esc();
    open();
    expect(box()).toHaveValue("Not sent yet");
    view = reload(view, { send });
    open();
    expect(box()).toHaveValue("Not sent yet");
    view.unmount();
  });

  it("words corrected after a failed send survive a reload (not the first submission)", async () => {
    const send = vi.fn<SendFn>(async () => ({ ok: false, code: HELP_BUBBLE_CODES.UNAVAILABLE }));
    let view = render(bubble({ send }));
    open();
    type("First wording");
    await sendAndFail(send, 1);
    type("Corrected wording");
    view = reload(view, { send });
    open();
    expect(box()).toHaveValue("Corrected wording");
    view.unmount();
  });

  it("A-7877: a success keeps words typed while the send was waiting", async () => {
    let resolve: (r: HelpBubbleSendResult) => void = () => undefined;
    const send = vi.fn<SendFn>(() => new Promise<HelpBubbleSendResult>((r) => (resolve = r)));
    render(bubble({ send }));
    open();
    type("First words");
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    type("New words while waiting");
    await act(async () => resolve({ ok: true, ticketNumber: "RALLY-000010" }));
    await screen.findByText(/Your ticket number is/);
    expect(box()).toHaveValue("New words while waiting");
  });
});

describe("the draft is saved as it is typed", () => {
  it("typed and never sent: survives a reload without closing the panel", () => {
    const send = vi.fn<SendFn>();
    let view = render(bubble({ send }));
    open();
    type("Typed, panel left open");
    view = reload(view, { send });
    open();
    expect(box()).toHaveValue("Typed, panel left open");
    view.unmount();
  });

  it("is saved within 500 ms of the last keystroke, not on every one", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    render(bubble({ send: vi.fn<SendFn>() }));
    open();
    type("Deb");
    type("Debounced words");
    expect(stored() ?? "").not.toContain("Deb");
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(stored() ?? "").toContain("Debounced words");
  });

  it("pagehide saves at once, before the debounce", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    render(bubble({ send: vi.fn<SendFn>() }));
    open();
    type("Leaving the page");
    expect(stored() ?? "").not.toContain("Leaving the page");
    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    expect(stored() ?? "").toContain("Leaving the page");
  });

  it("closing the panel saves at once", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    render(bubble({ send: vi.fn<SendFn>() }));
    open();
    type("Closed quickly");
    esc();
    expect(stored() ?? "").toContain("Closed quickly");
  });

  it("the chosen category is saved and restored with the words", () => {
    const send = vi.fn<SendFn>();
    const categories = [
      { value: "TECHNICAL", label: "Something's broken" },
      { value: "BILLING", label: "Billing" },
    ];
    let view = render(bubble({ send, categories }));
    open();
    type("About my bill");
    fireEvent.change(screen.getByRole("combobox", { name: "Ticket category" }), { target: { value: "BILLING" } });
    view = reload(view, { send, categories });
    open();
    expect(box()).toHaveValue("About my bill");
    expect(screen.getByRole("combobox", { name: "Ticket category" })).toHaveValue("BILLING");
    view.unmount();
  });

  it("an unknown user (null) writes nothing to localStorage", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const view = render(bubble({ send: vi.fn<SendFn>(), userId: null }));
    open();
    type("Anonymous words");
    act(() => {
      vi.advanceTimersByTime(1000);
      window.dispatchEvent(new Event("pagehide"));
    });
    esc();
    view.unmount();
    const all = Object.keys(window.localStorage).map((k) => `${k}=${window.localStorage.getItem(k)}`);
    expect(all.filter((e) => e.includes("rello-ui.help-bubble") || e.includes("Anonymous words"))).toEqual([]);
  });
});

describe("the id stays bound to the words it was made for", () => {
  it("corrected after a failure: survives a reload and sends with a NEW id", async () => {
    const send = vi.fn<SendFn>(async () => ({ ok: false, code: HELP_BUBBLE_CODES.UNAVAILABLE }));
    let view = render(bubble({ send }));
    open();
    type("First wording");
    await sendAndFail(send, 1);
    type("Corrected wording");
    view = reload(view, { send });
    open();
    expect(box()).toHaveValue("Corrected wording");
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(2));
    const [first, second] = idsOf(send);
    expect(second).not.toBe(first);
    expect((send.mock.calls[1]![0] as HelpBubbleDraft).description).toBe("Corrected wording");
    view.unmount();
  });

  it("unchanged after a failure: survives a reload and retries with the SAME id", async () => {
    const send = vi.fn<SendFn>(async () => ({ ok: false, code: HELP_BUBBLE_CODES.UNCONFIRMED }));
    let view = render(bubble({ send }));
    open();
    type("Same words");
    await sendAndFail(send, 1);
    view = reload(view, { send });
    open();
    expect(box()).toHaveValue("Same words");
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(2));
    const [first, second] = idsOf(send);
    expect(second).toBe(first);
    view.unmount();
  });

  it("edited and edited back after a failure: still the SAME id", async () => {
    const send = vi.fn<SendFn>(async () => ({ ok: false, code: HELP_BUBBLE_CODES.REFUSED }));
    render(bubble({ send }));
    open();
    type("Round trip");
    await sendAndFail(send, 1);
    type("Round trip, changed");
    type("Round trip");
    await sendAndFail(send, 2);
    const [first, second] = idsOf(send);
    expect(second).toBe(first);
  });

  it("a success with the words unchanged clears them, and a reload brings back nothing", async () => {
    const send = vi.fn<SendFn>(async () => ({ ok: true, ticketNumber: "RALLY-000011" }));
    let view = render(bubble({ send }));
    open();
    type("Done and sent");
    fireEvent.click(sendButton());
    await screen.findByText(/Your ticket number is/);
    expect(box()).toHaveValue("");
    view = reload(view, { send });
    open();
    expect(box()).toHaveValue("");
    view.unmount();
  });

  it("A-7877: the newer words stay saved with no id: a reload restores them, and sending them is a NEW message", async () => {
    let resolve: (r: HelpBubbleSendResult) => void = () => undefined;
    const send = vi.fn<SendFn>(() => new Promise<HelpBubbleSendResult>((r) => (resolve = r)));
    let view = render(bubble({ send }));
    open();
    type("First words");
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    type("First words");
    type("New words while waiting");
    await act(async () => resolve({ ok: true, ticketNumber: "RALLY-000012" }));
    await screen.findByText(/Your ticket number is/);
    view = reload(view, { send });
    open();
    expect(box()).toHaveValue("New words while waiting");
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(2));
    const [first, second] = idsOf(send);
    expect(second).not.toBe(first);
    view.unmount();
  });

  it("a success after the words went back to the sent ones clears them", async () => {
    let resolve: (r: HelpBubbleSendResult) => void = () => undefined;
    const send = vi.fn<SendFn>(() => new Promise<HelpBubbleSendResult>((r) => (resolve = r)));
    render(bubble({ send }));
    open();
    type("Exactly these");
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    type("Exactly these, more");
    type("Exactly these");
    await act(async () => resolve({ ok: true, ticketNumber: "RALLY-000013" }));
    await screen.findByText(/Your ticket number is/);
    expect(box()).toHaveValue("");
  });
});
