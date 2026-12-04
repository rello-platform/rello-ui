import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PLATFORM_BRAND } from "@rello-platform/slugs";
import { HelpBubble, type HelpBubbleProps, type HelpBubbleTab } from "./HelpBubble";
import { forgetSendIntentMemory } from "./send-intent";
import { HELP_BUBBLE_CODES, type HelpBubbleSendResult } from "../../lib/help-bubble";

/*
 * v2.60.0 (PFP GATEWAY 1765, Kelly's yes 2026-12-04): after a confirmed send the panel reads like a conversation.
 * Kelly's RALLY-000035 screenshot showed the old order: the emptied box, then the note, then Send, with his own words
 * gone. Now each confirmed send leaves a pair — the words sent (labelled "You"), then its note — under the intro and
 * above the composer, oldest first, in memory only. Replies inside the bubble are bucket 2 (N-16), not this.
 */

type SendFn = HelpBubbleProps["send"];
const seq = (n: string) => (/^[A-Z]+-0*(\d+)$/.exec(n)?.[1] ?? null);
const note = (n: number) =>
  `We got your message. Your ticket number is #${n}. ${PLATFORM_BRAND.name} Support will answer you at jo@example.com.`;

function bubble(props: Partial<HelpBubbleProps> & { send: SendFn }) {
  return <HelpBubble appSlug="pathfinder-pro" userId="user-1" userEmail="jo@example.com" formatTicketNumber={seq} {...props} />;
}

const launcher = () => screen.getByRole("button", { name: /^Open help and support/ });
const box = () => screen.getByRole("textbox", { name: "Your message" }) as HTMLTextAreaElement;
const sendButton = () => screen.getByRole("button", { name: "Send" });
const panel = () => screen.getByRole("dialog");
const youBlocks = () => Array.from(panel().querySelectorAll<HTMLElement>("[data-help-bubble-you]"));
const youWords = () => youBlocks().map((b) => b.querySelector(".rhb-you-text")?.textContent ?? null);
const notes = () => Array.from(panel().querySelectorAll<HTMLElement>(".rhb-status[data-sent]")).map((n) => n.textContent);

/** What the panel shows, top to bottom: the intro, each sent message and note, the box and the Send button. */
function order(): string[] {
  const nodes = panel().querySelectorAll(".rhb-intro, [data-help-bubble-you], .rhb-status[data-sent], textarea, button[type='submit']");
  return Array.from(nodes).map((n) =>
    n.matches(".rhb-intro") ? "intro" : n.matches("[data-help-bubble-you]") ? "you" : n.matches(".rhb-status") ? "note" : n.matches("textarea") ? "box" : "send",
  );
}

function okSend(...tickets: string[]) {
  const fn = vi.fn<SendFn>();
  for (const t of tickets) fn.mockResolvedValueOnce({ ok: true, ticketNumber: t });
  return fn;
}

async function sendWords(words: string, ticketShown: number) {
  fireEvent.change(box(), { target: { value: words } });
  fireEvent.click(sendButton());
  await screen.findByText(note(ticketShown));
}

beforeEach(() => {
  window.localStorage.clear();
  forgetSendIntentMemory();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("HelpBubble v2.60.0 — the panel reads like a conversation after a send", () => {
  it("one send: intro, the words sent (labelled You, line breaks kept), its note in a polite live region, then the empty composer", async () => {
    render(bubble({ send: okSend("RALLY-000010") }));
    fireEvent.click(launcher());
    await sendWords("  My rates page is blank.\nIt happens on the cockpit too.  ", 10);

    expect(order()).toEqual(["intro", "you", "note", "box", "send"]);
    expect(youWords()).toEqual(["My rates page is blank.\nIt happens on the cockpit too."]);
    const you = youBlocks()[0]!;
    expect(within(you).getByText("You")).toHaveClass("rhb-sr");
    expect(notes()).toEqual([note(10)]);
    expect(screen.getByText(note(10)).closest("[aria-live='polite']")).not.toBeNull();
    expect(box().value).toBe("");
    expect(sendButton()).toBeDisabled();
  });

  it("two sends in one open panel: two pairs, oldest at the top, the composer always last", async () => {
    render(bubble({ send: okSend("RALLY-000010", "RALLY-000011") }));
    fireEvent.click(launcher());
    await sendWords("First message", 10);
    await sendWords("Second message", 11);

    expect(order()).toEqual(["intro", "you", "note", "you", "note", "box", "send"]);
    expect(youWords()).toEqual(["First message", "Second message"]);
    expect(notes()).toEqual([note(10), note(11)]);
  });

  it("the words sent show as text, never as HTML: < > & come through as typed", async () => {
    const words = `<img src=x onerror="alert(1)"> <b>bold?</b> & "quotes"`;
    render(bubble({ send: okSend("RALLY-000012") }));
    fireEvent.click(launcher());
    await sendWords(words, 12);

    expect(youWords()).toEqual([words]);
    expect(youBlocks()[0]!.querySelector("img, b")).toBeNull();
  });

  it("a failed or unconfirmed send adds no pair and shows today's error line; earlier pairs stay", async () => {
    const send = vi
      .fn<SendFn>()
      .mockResolvedValueOnce({ ok: true, ticketNumber: "RALLY-000010" })
      .mockResolvedValueOnce({ ok: false, code: HELP_BUBBLE_CODES.UNAVAILABLE })
      .mockResolvedValueOnce({ ok: false, code: HELP_BUBBLE_CODES.UNCONFIRMED });
    render(bubble({ send }));
    fireEvent.click(launcher());
    await sendWords("Sent fine", 10);

    fireEvent.change(box(), { target: { value: "This one fails" } });
    fireEvent.click(sendButton());
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Support can't be reached right now. Your message is saved here; try again in a minute.",
    );
    expect(youWords()).toEqual(["Sent fine"]);
    expect(box().value).toBe("This one fails");

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(send).toHaveBeenCalledTimes(3));
    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't confirm your message was sent.");
    expect(youWords()).toEqual(["Sent fine"]);
    expect(notes()).toEqual([note(10)]);
  });

  it("words typed while a send waits stay in the box and never appear in the pair (A-7877 unchanged)", async () => {
    let resolve: (r: HelpBubbleSendResult) => void = () => undefined;
    const send = vi.fn<SendFn>().mockImplementation(() => new Promise((r) => (resolve = r)));
    render(bubble({ send }));
    fireEvent.click(launcher());
    fireEvent.change(box(), { target: { value: "The words I sent" } });
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    fireEvent.change(box(), { target: { value: "Newer words, not sent" } });
    await act(async () => resolve({ ok: true, ticketNumber: "RALLY-000013" }));

    await screen.findByText(note(13));
    expect(youWords()).toEqual(["The words I sent"]);
    expect(box().value).toBe("Newer words, not sent");
    expect(order()).toEqual(["intro", "you", "note", "box", "send"]);
  });

  it("one pair per confirmed send, whatever onSent does: a retry after an unconfirmed try is one pair; a throwing onSent changes nothing", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const send = vi
      .fn<SendFn>()
      .mockResolvedValueOnce({ ok: false, code: HELP_BUBBLE_CODES.UNCONFIRMED })
      .mockResolvedValueOnce({ ok: true, ticketNumber: "RALLY-000014" })
      .mockResolvedValueOnce({ ok: true, ticketNumber: "RALLY-000015" });
    const onSent = vi.fn(() => {
      throw new Error("the app's onSent broke");
    });
    render(bubble({ send, onSent }));
    fireEvent.click(launcher());
    fireEvent.change(box(), { target: { value: "Retried message" } });
    fireEvent.click(sendButton());
    await screen.findByRole("alert");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await screen.findByText(note(14));
    await sendWords("Another message", 15);

    expect(youWords()).toEqual(["Retried message", "Another message"]);
    expect(notes()).toEqual([note(14), note(15)]);
    expect(onSent).toHaveBeenCalledTimes(2);
  });

  it("an onSent that switches tabs still switches (Rallyroo's thread); back on the composer tab the pair is there", async () => {
    const tabs: HelpBubbleTab[] = [{ id: "thread", label: "Thread", render: () => <p>Thread view</p> }];
    const onSent = vi.fn<NonNullable<HelpBubbleProps["onSent"]>>((_sent, api) => api.selectTab("thread"));
    render(bubble({ send: okSend("RALLY-000016"), tabs, onSent }));
    fireEvent.click(launcher());
    fireEvent.change(box(), { target: { value: "Open my ticket after this" } });
    fireEvent.click(sendButton());

    await waitFor(() => expect(onSent).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("tab", { name: "Thread" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Thread view")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Thread" }));

    fireEvent.click(screen.getByRole("tab", { name: "Messages" }));
    expect(youWords()).toEqual(["Open my ticket after this"]);
    expect(notes()).toEqual([note(16)]);
    expect(order()).toEqual(["intro", "you", "note", "box", "send"]);
  });

  it("the pairs live in memory only: nothing about them is stored, and a reload starts with none", async () => {
    const view = render(bubble({ send: okSend("RALLY-000017") }));
    fireEvent.click(launcher());
    await sendWords("Only in memory", 17);
    const storedText = Object.keys(window.localStorage).map((k) => window.localStorage.getItem(k) ?? "").join("\n");
    expect(storedText).not.toContain("Only in memory");
    expect(storedText).not.toContain("#17");

    view.unmount();
    forgetSendIntentMemory();
    render(bubble({ send: okSend() }));
    fireEvent.click(launcher());
    expect(youBlocks()).toHaveLength(0);
    expect(order()).toEqual(["intro", "box", "send"]);
  });

  it("the You label is in the copy object with a default, and an app can change it", async () => {
    render(bubble({ send: okSend("RALLY-000018"), copy: { youLabel: "Moi" } }));
    fireEvent.click(launcher());
    await sendWords("Bonjour", 18);
    expect(within(youBlocks()[0]!).getByText("Moi")).toHaveClass("rhb-sr");
  });
});
