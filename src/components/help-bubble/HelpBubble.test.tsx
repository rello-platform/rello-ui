import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PLATFORM_BRAND } from "@rello-platform/slugs";
import { HelpBubble, type HelpBubbleProps } from "./HelpBubble";
import { forgetSendIntentMemory, sendIntentKey } from "./send-intent";
import {
  HELP_BUBBLE_CODES,
  HELP_BUBBLE_SEND_TIMEOUT_MS,
  type HelpBubbleDraft,
  type HelpBubbleSendResult,
} from "../../lib/help-bubble";

/*
 * The shared help bubble (PFP GATEWAY 1688, bucket 2 N-10 unit 2), moved from Rello's Help Beacon
 * (components/help-beacon @ Rello 57075496). These tests pin the rules the scope lists: Esc, focus return, the trap,
 * a retry reusing the clientRequestId, different words getting a new one, the unsent copy kept per user.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const seq = (n: string) => (/^[A-Z]+-0*(\d+)$/.exec(n)?.[1] ?? null);

type SendFn = HelpBubbleProps["send"];

function bubble(props: Partial<HelpBubbleProps> & { send: SendFn }) {
  return <HelpBubble appSlug="pathfinder-pro" userId="user-1" userEmail="jo@example.com" {...props} />;
}

const launcher = () => screen.getByRole("button", { name: /^Open help and support/ });
const dialog = () => screen.getByRole("dialog");
const box = () => screen.getByRole("textbox", { name: "Your message" }) as HTMLTextAreaElement;
const sendButton = () => screen.getByRole("button", { name: "Send" });

function openAndType(text: string) {
  fireEvent.click(launcher());
  fireEvent.change(box(), { target: { value: text } });
}

function draftsOf(send: ReturnType<typeof vi.fn>): HelpBubbleDraft[] {
  return send.mock.calls.map((c) => c[0] as HelpBubbleDraft);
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

describe("HelpBubble — launcher and dialog", () => {
  it("the launcher is a labelled 56 px button; it opens a dialog named by its visible title, with no aria-label", () => {
    render(bubble({ send: vi.fn() }));
    const btn = launcher();
    expect(btn).toHaveAttribute("aria-expanded", "false");
    expect(btn.className).toContain("rhb-launcher");
    fireEvent.click(btn);
    const d = screen.getByRole("dialog", { name: "Help" });
    expect(d).toHaveAttribute("aria-modal", "true");
    expect(d).not.toHaveAttribute("aria-label");
    const titleId = d.getAttribute("aria-labelledby");
    expect(titleId).toBeTruthy();
    expect(document.getElementById(titleId!)?.textContent).toBe("Help");
  });

  it("the intro names the platform from PLATFORM_BRAND, never a typed name", () => {
    render(bubble({ send: vi.fn() }));
    fireEvent.click(launcher());
    expect(within(dialog()).getByText(`Send us a message. ${PLATFORM_BRAND.name} Support will answer you by email.`)).toBeInTheDocument();
  });

  it("Esc closes the panel and focus goes back to the launcher", async () => {
    render(bubble({ send: vi.fn() }));
    fireEvent.click(launcher());
    expect(dialog()).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(launcher()));
  });

  it("the close button closes it too, and focus goes back to the launcher", async () => {
    render(bubble({ send: vi.fn() }));
    fireEvent.click(launcher());
    fireEvent.click(screen.getByRole("button", { name: "Close help" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(launcher()));
  });

  it("focus moves into the dialog on open, and Tab / Shift+Tab stay inside it", () => {
    render(bubble({ send: vi.fn() }));
    openAndType("hello");
    const close = screen.getByRole("button", { name: "Close help" });
    expect(dialog().contains(document.activeElement)).toBe(true);
    sendButton().focus();
    fireEvent.keyDown(document.activeElement!, { key: "Tab" });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(sendButton());
  });

  it("an unread count shows on the launcher and in its name", () => {
    render(bubble({ send: vi.fn(), unreadCount: 3 }));
    expect(screen.getByRole("button", { name: "Open help and support, 3 unread" })).toBeInTheDocument();
  });

  it("a bad unread count (NaN, negative) shows nothing", () => {
    const { rerender } = render(bubble({ send: vi.fn(), unreadCount: Number.NaN }));
    expect(screen.getByRole("button", { name: "Open help and support" })).toBeInTheDocument();
    rerender(bubble({ send: vi.fn(), unreadCount: -2 }));
    expect(screen.getByRole("button", { name: "Open help and support" })).toBeInTheDocument();
  });

  it("controlled: open/onOpenChange drive the panel", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(bubble({ send: vi.fn(), open: false, onOpenChange }));
    fireEvent.click(launcher());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(bubble({ send: vi.fn(), open: true, onOpenChange }));
    expect(dialog()).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});

describe("HelpBubble — sending", () => {
  it("a sent message shows the ticket number (the app's formatter) and the email, in a polite live region", async () => {
    const send = vi.fn<SendFn>().mockResolvedValue({ ok: true, ticketNumber: "RALLY-000010" });
    render(bubble({ send, formatTicketNumber: seq }));
    openAndType("  My rates page is blank  ");
    fireEvent.click(sendButton());
    const status = await screen.findByText(
      `We got your message. Your ticket number is #10. ${PLATFORM_BRAND.name} Support will answer you at jo@example.com.`,
    );
    expect(status.closest("[aria-live='polite']")).not.toBeNull();
    const [draft] = draftsOf(send);
    expect(draft!.clientRequestId).toMatch(UUID);
    expect(draft!.description).toBe("My rates page is blank");
    expect(draft!.context.pagePath).toBe(window.location.pathname);
    expect(box().value).toBe("");
    expect(window.localStorage.getItem(sendIntentKey("pathfinder-pro", "user-1"))).toBeNull();
  });

  it("without a formatter the app's string is shown; an unreadable number or no email leaves that part out", async () => {
    const send = vi.fn<SendFn>().mockResolvedValue({ ok: true, ticketNumber: "PFP-7" });
    const { unmount } = render(bubble({ send }));
    openAndType("one");
    fireEvent.click(sendButton());
    expect(await screen.findByText(/Your ticket number is #PFP-7\./)).toBeInTheDocument();
    unmount();
    const send2 = vi.fn<SendFn>().mockResolvedValue({ ok: true, ticketNumber: "garbage" });
    render(bubble({ send: send2, formatTicketNumber: seq, userEmail: null }));
    openAndType("two");
    fireEvent.click(sendButton());
    expect(
      await screen.findByText(`We got your message. ${PLATFORM_BRAND.name} Support will answer you by email.`),
    ).toBeInTheDocument();
  });

  it("an empty message is not sent", () => {
    const send = vi.fn<SendFn>();
    render(bubble({ send }));
    openAndType("   ");
    expect(sendButton()).toBeDisabled();
    fireEvent.submit(box().closest("form")!);
    expect(send).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Type a message first.");
  });

  it("a double tap sends once", async () => {
    let resolve: (r: HelpBubbleSendResult) => void = () => undefined;
    const send = vi.fn<SendFn>().mockImplementation(() => new Promise((r) => (resolve = r)));
    render(bubble({ send }));
    openAndType("hello");
    fireEvent.click(sendButton());
    fireEvent.submit(box().closest("form")!);
    await act(async () => undefined);
    expect(send).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("Sending your message…");
    await act(async () => resolve({ ok: true, ticketNumber: "RALLY-1" }));
  });

  it("a retry reuses the clientRequestId", async () => {
    const send = vi
      .fn<SendFn>()
      .mockResolvedValueOnce({ ok: false, code: HELP_BUBBLE_CODES.UNCONFIRMED })
      .mockResolvedValueOnce({ ok: true, ticketNumber: "RALLY-2" });
    render(bubble({ send }));
    openAndType("same words");
    fireEvent.click(sendButton());
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We couldn't confirm your message was sent. Check your connection, then try again. It won't be sent twice.");
    expect(box().value).toBe("same words");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await screen.findByText(/Your ticket number is #RALLY-2\./);
    const [a, b] = draftsOf(send);
    expect(b!.clientRequestId).toBe(a!.clientRequestId);
  });

  it("different words get a new clientRequestId", async () => {
    const send = vi.fn<SendFn>().mockResolvedValue({ ok: false, code: HELP_BUBBLE_CODES.UNAVAILABLE });
    render(bubble({ send }));
    openAndType("first words");
    fireEvent.click(sendButton());
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Support can't be reached right now. Your message is saved here; try again in a minute.",
    );
    fireEvent.change(box(), { target: { value: "other words" } });
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(2));
    const [a, b] = draftsOf(send);
    expect(b!.clientRequestId).toMatch(UUID);
    expect(b!.clientRequestId).not.toBe(a!.clientRequestId);
  });

  it("REQUEST_ID_REUSED: the next try is a new message", async () => {
    const send = vi.fn<SendFn>().mockResolvedValue({ ok: false, error: "That message was already used.", code: HELP_BUBBLE_CODES.REQUEST_ID_REUSED });
    render(bubble({ send }));
    openAndType("words");
    fireEvent.click(sendButton());
    expect(await screen.findByRole("alert")).toHaveTextContent("That message was already used.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(send).toHaveBeenCalledTimes(2));
    const [a, b] = draftsOf(send);
    expect(b!.clientRequestId).not.toBe(a!.clientRequestId);
  });

  it("REFUSED with no sentence of the app's shows the refused words; an app sentence wins", async () => {
    const send = vi
      .fn<SendFn>()
      .mockResolvedValueOnce({ ok: false, code: HELP_BUBBLE_CODES.REFUSED })
      .mockResolvedValueOnce({ ok: false, error: "Too long.", code: HELP_BUBBLE_CODES.REFUSED });
    render(bubble({ send }));
    openAndType("x");
    fireEvent.click(sendButton());
    expect(await screen.findByRole("alert")).toHaveTextContent("This message couldn't be sent. Shorten or change it, then try again.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Too long."));
  });

  it("a send that throws, or answers nonsense, is told as unconfirmed and keeps the words", async () => {
    const send = vi
      .fn<SendFn>()
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce("nonsense" as unknown as HelpBubbleSendResult);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(bubble({ send }));
    openAndType("keep me");
    fireEvent.click(sendButton());
    expect(await screen.findByRole("alert")).toHaveTextContent(/couldn't confirm/);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(send).toHaveBeenCalledTimes(2));
    expect(await screen.findByRole("alert")).toHaveTextContent(/couldn't confirm/);
    expect(box().value).toBe("keep me");
  });

  it("a send that never answers times out as unconfirmed, and the signal it was given is aborted", async () => {
    vi.useFakeTimers();
    let seen: AbortSignal | null = null;
    const send = vi.fn<SendFn>().mockImplementation((_d, opts) => {
      seen = opts.signal;
      return new Promise(() => undefined);
    });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(bubble({ send }));
    openAndType("slow");
    fireEvent.click(sendButton());
    await act(async () => {
      vi.advanceTimersByTime(HELP_BUBBLE_SEND_TIMEOUT_MS + 1);
    });
    expect(screen.getByRole("alert")).toHaveTextContent(/couldn't confirm/);
    expect(seen!.aborted).toBe(true);
  });

  it("the unsent copy is kept per user, and a re-send after a closed tab is the same message", async () => {
    const send = vi.fn<SendFn>().mockResolvedValue({ ok: false, code: HELP_BUBBLE_CODES.UNCONFIRMED });
    const first = render(bubble({ send }));
    openAndType("unsent words");
    fireEvent.click(sendButton());
    await screen.findByRole("alert");
    first.unmount();
    forgetSendIntentMemory(); // as a closed tab would

    const other = render(bubble({ send, userId: "user-2" }));
    fireEvent.click(launcher());
    expect(box().value).toBe("");
    other.unmount();

    const app2 = render(bubble({ send, appSlug: "home-ready" }));
    fireEvent.click(launcher());
    expect(box().value).toBe("");
    app2.unmount();

    render(bubble({ send }));
    fireEvent.click(launcher());
    expect(box().value).toBe("unsent words");
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(2));
    const [a, b] = draftsOf(send);
    expect(b!.clientRequestId).toBe(a!.clientRequestId);
  });

  it("an unknown user (null) is never stored in localStorage", async () => {
    const send = vi.fn<SendFn>().mockResolvedValue({ ok: false, code: HELP_BUBBLE_CODES.UNCONFIRMED });
    render(bubble({ send, userId: null }));
    openAndType("anon words");
    fireEvent.click(sendButton());
    await screen.findByRole("alert");
    expect(window.localStorage.length).toBe(0);
  });

  it("words typed and not sent survive closing and reopening the panel", () => {
    render(bubble({ send: vi.fn() }));
    openAndType("half written");
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.click(launcher());
    expect(box().value).toBe("half written");
  });

  it("categories are offered only when the app passes them, and the choice is sent", async () => {
    const send = vi.fn<SendFn>().mockResolvedValue({ ok: true, ticketNumber: "RALLY-3" });
    const { unmount } = render(bubble({ send }));
    fireEvent.click(launcher());
    expect(screen.queryByRole("combobox")).toBeNull();
    unmount();
    render(bubble({ send, categories: [{ value: "OTHER", label: "General" }, { value: "BILLING", label: "Billing" }] }));
    fireEvent.click(launcher());
    fireEvent.change(screen.getByRole("combobox", { name: "Ticket category" }), { target: { value: "BILLING" } });
    fireEvent.change(box(), { target: { value: "invoice" } });
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalled());
    expect(draftsOf(send)[0]!.category).toBe("BILLING");
  });

  it("copy overrides replace the defaults", () => {
    render(bubble({ send: vi.fn(), copy: { title: "Support", placeholder: "Tell us" } }));
    fireEvent.click(launcher());
    expect(screen.getByRole("dialog", { name: "Support" })).toBeInTheDocument();
    expect(box()).toHaveAttribute("placeholder", "Tell us");
  });
});

describe("HelpBubble — screenshot (off unless the app supplies an upload function)", () => {
  beforeEach(() => {
    let n = 0;
    (URL as unknown as { createObjectURL: (b: Blob) => string }).createObjectURL = vi.fn(() => `blob:shot-${++n}`);
    (URL as unknown as { revokeObjectURL: (u: string) => void }).revokeObjectURL = vi.fn();
  });

  it("no upload function: no screenshot field", () => {
    render(bubble({ send: vi.fn() }));
    fireEvent.click(launcher());
    expect(screen.queryByRole("button", { name: "Add a screenshot (optional)" })).toBeNull();
  });

  it("with one: the file is uploaded once across retries, its key is sent, and the preview URL is revoked on send", async () => {
    const upload = vi.fn().mockResolvedValue({ ok: true, key: "shots/1.png" });
    const send = vi
      .fn<SendFn>()
      .mockResolvedValueOnce({ ok: false, code: HELP_BUBBLE_CODES.UNCONFIRMED })
      .mockResolvedValueOnce({ ok: true, ticketNumber: "RALLY-4" });
    render(bubble({ send, uploadScreenshot: upload }));
    openAndType("see picture");
    const file = new File([new Uint8Array([1, 2, 3])], "shot.png", { type: "image/png" });
    fireEvent.change(screen.getByLabelText("Screenshot file"), { target: { files: [file] } });
    expect(screen.getByRole("img", { name: "Screenshot to attach" })).toHaveAttribute("src", "blob:shot-1");
    fireEvent.click(sendButton());
    await screen.findByRole("alert");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await screen.findByText(/#RALLY-4/);
    expect(upload).toHaveBeenCalledTimes(1);
    const [a, b] = draftsOf(send);
    expect(a!.screenshotKey).toBe("shots/1.png");
    expect(b!.clientRequestId).toBe(a!.clientRequestId);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:shot-1");
  });

  it("a wrong file type is refused in words; a failed upload offers sending without it", async () => {
    const upload = vi.fn().mockResolvedValue({ ok: false });
    const send = vi.fn<SendFn>().mockResolvedValue({ ok: true, ticketNumber: "RALLY-5" });
    render(bubble({ send, uploadScreenshot: upload }));
    openAndType("pic");
    fireEvent.change(screen.getByLabelText("Screenshot file"), {
      target: { files: [new File(["x"], "a.gif", { type: "image/gif" })] },
    });
    expect(screen.getByRole("alert")).toHaveTextContent("The screenshot must be a PNG, JPEG or WebP image.");
    fireEvent.change(screen.getByLabelText("Screenshot file"), {
      target: { files: [new File(["x"], "a.png", { type: "image/png" })] },
    });
    fireEvent.click(sendButton());
    expect(await screen.findByText("The screenshot didn't upload. Try again, or send your message without it.")).toBeInTheDocument();
    expect(send).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Send without the screenshot" }));
    await screen.findByText(/#RALLY-5/);
    expect(draftsOf(send)[0]!.screenshotKey).toBeUndefined();
  });

  it("unmounting revokes the preview URL", () => {
    const { unmount } = render(bubble({ send: vi.fn(), uploadScreenshot: vi.fn() }));
    fireEvent.click(launcher());
    fireEvent.change(screen.getByLabelText("Screenshot file"), {
      target: { files: [new File(["x"], "a.png", { type: "image/png" })] },
    });
    unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:shot-1");
  });
});

describe("HelpBubble — extra tabs (a later thread, or Rallyroo's Messages/News)", () => {
  it("no extra tabs: no tablist; with them, the composer tab comes first and arrows move between tabs", () => {
    const { unmount } = render(bubble({ send: vi.fn() }));
    fireEvent.click(launcher());
    expect(screen.queryByRole("tablist")).toBeNull();
    unmount();

    render(
      bubble({
        send: vi.fn(),
        tabs: [{ id: "news", label: "News", render: ({ openComposer }) => <button type="button" onClick={() => openComposer("about news")}>Ask</button> }],
      }),
    );
    fireEvent.click(launcher());
    const tabs = within(screen.getByRole("tablist", { name: "Help sections" })).getAllByRole("tab");
    expect(tabs.map((t) => t.textContent)).toEqual(["Messages", "News"]);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tabs[0]!, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "News" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    expect(screen.getByRole("tab", { name: "Messages" })).toHaveAttribute("aria-selected", "true");
    expect(box().value).toBe("about news");
  });
});
