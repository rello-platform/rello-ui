import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { WasThisHelpful } from "./WasThisHelpful";
import { HelpFeedback } from "./help-feedback";

/*
 * v2.65.0 (HELP PAGES P-6), WasThisHelpful + onNote (platform spec §4.5, additive):
 *   - without onNote: exactly as v2.64.0 (thumbs, "Thanks for your feedback!" after 1.2 s, no note box).
 *   - with onNote: after "No", a labelled box "What were you looking for?" (≤ 1000) and Send; the M2 thanks lines; a
 *     failed send keeps the words and offers Retry; one aria-live="polite" status line.
 */

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
const status = () => screen.getByRole("status");
const box = () => screen.getByRole("textbox", { name: "What were you looking for?" }) as HTMLTextAreaElement;

describe("WasThisHelpful without onNote (unchanged from v2.64.0)", () => {
  it("No → no note box; the 1.2 s thanks line reads as before", () => {
    vi.useFakeTimers();
    const onFeedback = vi.fn();
    render(<WasThisHelpful onFeedback={onFeedback} />);
    expect(screen.getByText("Was this helpful?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    expect(onFeedback).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("textbox")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(screen.getByText("Thanks for your feedback!")).toBeInTheDocument();
  });

  it("the compact variant keeps its icon buttons", () => {
    render(<WasThisHelpful onFeedback={vi.fn()} variant="compact" />);
    expect(screen.getByRole("button", { name: "Helpful" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Not helpful" })).toBeInTheDocument();
  });

  it("unmounting before the thanks line clears its timer (no late update)", () => {
    vi.useFakeTimers();
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { unmount } = render(<WasThisHelpful onFeedback={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(err).not.toHaveBeenCalled();
  });
});

describe("WasThisHelpful with onNote", () => {
  it("Yes → 'Thanks. Glad it helped.' in the polite status line", () => {
    const onFeedback = vi.fn();
    render(<WasThisHelpful onFeedback={onFeedback} onNote={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));
    expect(onFeedback).toHaveBeenCalledWith(true, { clientEventId: expect.stringMatching(/^[A-Za-z0-9_-]{8,100}$/) });
    expect(status()).toHaveAttribute("aria-live", "polite");
    expect(status()).toHaveTextContent("Thanks. Glad it helped.");
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("No → the labelled note box (≤ 1000 characters), focused; Send waits for words", () => {
    render(<WasThisHelpful onFeedback={vi.fn()} onNote={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    expect(box()).toHaveAttribute("maxLength", "1000");
    expect(document.activeElement).toBe(box());
    expect(screen.getByRole("button", { name: "No" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    fireEvent.change(box(), { target: { value: "   " } });
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  });

  it("Send → onNote(trimmed words); ok → the M2 thanks line", async () => {
    const onNote = vi.fn(async () => ({ ok: true as const }));
    render(<WasThisHelpful onFeedback={vi.fn()} onNote={onNote} />);
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    fireEvent.change(box(), { target: { value: "  how to put rates on a Wix page " } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send" }));
    });
    expect(onNote).toHaveBeenCalledWith("how to put rates on a Wix page", { clientEventId: expect.stringMatching(/^[A-Za-z0-9_-]{8,100}$/) });
    expect(status()).toHaveTextContent("Thanks. Your note goes to the team that writes these guides.");
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("a failed send keeps the words, shows the error and offers Retry; Retry sends again", async () => {
    const onNote = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, error: "We couldn't save that. Try again in a minute." })
      .mockResolvedValueOnce({ ok: true });
    render(<WasThisHelpful onFeedback={vi.fn()} onNote={onNote} />);
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    fireEvent.change(box(), { target: { value: "wix" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send" }));
    });
    expect(box().value).toBe("wix");
    expect(status()).toHaveTextContent("We couldn't save that. Try again in a minute.");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    });
    expect(onNote).toHaveBeenCalledTimes(2);
    expect(status()).toHaveTextContent("Thanks. Your note goes to the team that writes these guides.");
  });

  it("onNote rejecting reads as a failed send with the default words", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(<WasThisHelpful onFeedback={vi.fn()} onNote={() => Promise.reject(new Error("offline"))} />);
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    fireEvent.change(box(), { target: { value: "wix" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send" }));
    });
    expect(box().value).toBe("wix");
    expect(status()).toHaveTextContent("Your note didn't send.");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("a second press while a send is in flight sends nothing more", async () => {
    let finish: (v: { ok: true }) => void = () => undefined;
    const onNote = vi.fn(() => new Promise<{ ok: true }>((r) => (finish = r)));
    render(<WasThisHelpful onFeedback={vi.fn()} onNote={onNote} />);
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    fireEvent.change(box(), { target: { value: "wix" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    fireEvent.click(screen.getByRole("button", { name: "Sending…" }));
    expect(onNote).toHaveBeenCalledTimes(1);
    await act(async () => finish({ ok: true }));
  });

  it("its words are copy keys (noteCopy)", () => {
    render(<WasThisHelpful onFeedback={vi.fn()} onNote={vi.fn()} noteCopy={{ no: "Not really", noteLabel: "Tell us more" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Not really" }));
    expect(screen.getByRole("textbox", { name: "Tell us more" })).toBeInTheDocument();
  });
});

/*
 * HA-105 (audit 6, R-33): Yes, "No" without a note box, and a sent note each replace the focused controls with the
 * thanks line. Focus goes to that line (tabIndex -1, still the polite status) only when focus was inside the widget
 * when the controls were replaced; it never pulls focus from where the reader has moved.
 */
describe("Was this helpful, where focus goes when the controls are replaced (HA-105)", () => {
  it("Yes → focus moves to the thanks line", async () => {
    const user = userEvent.setup();
    render(<WasThisHelpful onFeedback={vi.fn()} onNote={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Yes" }));
    expect(status()).toHaveTextContent("Thanks. Glad it helped.");
    expect(status()).toHaveAttribute("tabindex", "-1");
    expect(status()).toHaveAttribute("aria-live", "polite");
    expect(document.activeElement).toBe(status());
  });

  it("Yes by keyboard (Enter) → focus moves to the thanks line", async () => {
    const user = userEvent.setup();
    render(<WasThisHelpful onFeedback={vi.fn()} onNote={vi.fn()} />);
    screen.getByRole("button", { name: "Yes" }).focus();
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(status());
  });

  it("No with no note box (HelpFeedback without onNote) → focus moves to the thanks line", async () => {
    const user = userEvent.setup();
    render(<HelpFeedback onFeedback={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "No" }));
    expect(status()).toHaveTextContent("Thanks for telling us.");
    expect(document.activeElement).toBe(status());
  });

  it("a sent note → focus moves to the thanks line", async () => {
    const user = userEvent.setup();
    const onNote = vi.fn(async () => ({ ok: true as const }));
    render(<WasThisHelpful onFeedback={vi.fn()} onNote={onNote} />);
    await user.click(screen.getByRole("button", { name: "No" }));
    await user.type(box(), "Need help");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(status()).toHaveTextContent("Thanks. Your note goes to the team that writes these guides.");
    expect(document.activeElement).toBe(status());
  });

  it("a sent note, when the disabled Send button dropped focus to the page body during the send → the thanks line", async () => {
    let finish: (v: { ok: true }) => void = () => undefined;
    const onNote = vi.fn(() => new Promise<{ ok: true }>((r) => (finish = r)));
    render(<WasThisHelpful onFeedback={vi.fn()} onNote={onNote} />);
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    fireEvent.change(box(), { target: { value: "wix" } });
    const send = screen.getByRole("button", { name: "Send" });
    send.focus();
    fireEvent.click(send);
    // Chrome blurs a focused button when it becomes disabled. jsdom's blur() ignores a disabled element, so lift the
    // flag for the blur and set it back (React keeps rendering it disabled), then check focus really is on the body.
    expect(send).toBeDisabled();
    send.disabled = false;
    send.blur();
    send.disabled = true;
    expect(document.activeElement).toBe(document.body);
    await act(async () => finish({ ok: true }));
    expect(document.activeElement).toBe(status());
  });

  it("the reader moved focus elsewhere during the send → focus stays there", async () => {
    let finish: (v: { ok: true }) => void = () => undefined;
    const onNote = vi.fn(() => new Promise<{ ok: true }>((r) => (finish = r)));
    render(
      <>
        <WasThisHelpful onFeedback={vi.fn()} onNote={onNote} />
        <button type="button">Elsewhere</button>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    fireEvent.change(box(), { target: { value: "wix" } });
    const send = screen.getByRole("button", { name: "Send" });
    send.focus();
    fireEvent.click(send);
    const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
    elsewhere.focus();
    await act(async () => finish({ ok: true }));
    expect(status()).toHaveTextContent("Thanks. Your note goes to the team that writes these guides.");
    expect(document.activeElement).toBe(elsewhere);
  });

  it("Yes pressed while focus is elsewhere (not inside the widget) → focus stays there", () => {
    render(
      <>
        <WasThisHelpful onFeedback={vi.fn()} onNote={vi.fn()} />
        <button type="button">Elsewhere</button>
      </>,
    );
    const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
    elsewhere.focus();
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));
    expect(status()).toHaveTextContent("Thanks. Glad it helped.");
    expect(document.activeElement).toBe(elsewhere);
  });
});


describe("WasThisHelpful + onNote — event ids (v2.66.0, R-34)", () => {
  const ID = /^[A-Za-z0-9_-]{8,100}$/;
  const box = () => screen.getByRole("textbox", { name: "What were you looking for?" }) as HTMLTextAreaElement;

  it("the answer and the note are two events with two ids; a Retry of the same words keeps the note's id", async () => {
    const onFeedback = vi.fn();
    const onNote = vi.fn().mockResolvedValueOnce({ ok: false, error: "Not saved." }).mockResolvedValueOnce({ ok: true });
    render(<WasThisHelpful onFeedback={onFeedback} onNote={onNote} />);
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    const answerId = onFeedback.mock.calls[0]![1].clientEventId as string;
    expect(answerId).toMatch(ID);
    fireEvent.change(box(), { target: { value: "wix" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send" }));
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    });
    const [first, second] = onNote.mock.calls.map((c) => c[1].clientEventId as string);
    expect(first).toMatch(ID);
    expect(second).toBe(first); // the same tap re-sent: written once
    expect(first).not.toBe(answerId);
  });

  it("words edited after a failed send are a new note, with a new id", async () => {
    const onNote = vi.fn().mockResolvedValueOnce({ ok: false, error: "Not saved." }).mockResolvedValueOnce({ ok: true });
    render(<WasThisHelpful onFeedback={vi.fn()} onNote={onNote} />);
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    fireEvent.change(box(), { target: { value: "wix" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send" }));
    });
    fireEvent.change(box(), { target: { value: "wix and squarespace" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    });
    expect(onNote.mock.calls[1]![0]).toBe("wix and squarespace");
    expect(onNote.mock.calls[1]![1].clientEventId).not.toBe(onNote.mock.calls[0]![1].clientEventId);
  });

  it("without onNote nothing changes: onFeedback gets the answer only (v2.64.0)", () => {
    const onFeedback = vi.fn();
    render(<WasThisHelpful onFeedback={onFeedback} />);
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));
    expect(onFeedback.mock.calls[0]).toEqual([true]);
  });
});
