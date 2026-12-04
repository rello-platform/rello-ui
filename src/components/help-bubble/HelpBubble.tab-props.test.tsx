import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HelpBubble, type HelpBubbleProps, type HelpBubbleSent, type HelpBubbleTabApi } from "./HelpBubble";
import { forgetSendIntentMemory, sendIntentKey } from "./send-intent";
import { HELP_BUBBLE_COMPOSER_TAB_ID, type HelpBubbleDraft, type HelpBubbleSendResult } from "../../lib/help-bubble";

/*
 * v2.59.0 (Support U5b, prompt 280): three optional props, so an app with its own tabs can open on one of them and
 * react to a send. Each default leaves v2.58.0's behaviour as it was (the last describe, and v2.58.0's own test files,
 * unchanged).
 *   a. `initialTab` + `composerTabPosition`: which tab shows first, and where the composer's tab sits.
 *   b. `selectTab(id)` on the tab API: an app tab opens another tab, focus moving to it as the tab buttons do.
 *   c. `onSent({ ticketNumber, clientRequestId }, api)`: once per confirmed send.
 */

type SendFn = HelpBubbleProps["send"];

const launcher = () => screen.getByRole("button", { name: /^Open help and support/ });
const dialog = () => screen.getByRole("dialog");
const tabNames = () => within(screen.getByRole("tablist", { name: "Help sections" })).getAllByRole("tab").map((t) => t.textContent);
const selectedTab = () => within(screen.getByRole("tablist")).getAllByRole("tab").find((t) => t.getAttribute("aria-selected") === "true");
const box = () => screen.getByRole("textbox", { name: "Your message" }) as HTMLTextAreaElement;
const sendButton = () => screen.getByRole("button", { name: "Send" });

/** Home (a button opening News, one opening the composer) and News. */
function appTabs(seen?: { api?: HelpBubbleTabApi }): NonNullable<HelpBubbleProps["tabs"]> {
  return [
    {
      id: "home",
      label: "Home",
      render: (api) => {
        if (seen) seen.api = api;
        return (
          <div>
            <p>Home body</p>
            <button type="button" onClick={() => api.selectTab("news")}>
              What&apos;s new
            </button>
            <button type="button" onClick={() => api.selectTab("nope")}>
              Nowhere
            </button>
            <button type="button" onClick={() => api.selectTab(HELP_BUBBLE_COMPOSER_TAB_ID)}>
              Write
            </button>
          </div>
        );
      },
    },
    { id: "news", label: "News", render: () => <p>News body</p> },
  ];
}

function bubble(props: Partial<HelpBubbleProps> & { send?: SendFn }) {
  return <HelpBubble appSlug="rello" userId="user-1" userEmail="jo@example.com" send={props.send ?? vi.fn()} {...props} />;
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

describe("a. initialTab + composerTabPosition", () => {
  it("opens on the app tab it names, with the composer's tab after the app tabs", () => {
    render(bubble({ tabs: appTabs(), initialTab: "home", composerTabPosition: "last" }));
    fireEvent.click(launcher());
    expect(tabNames()).toEqual(["Home", "News", "Messages"]);
    expect(selectedTab()?.textContent).toBe("Home");
    expect(within(dialog()).getByText("Home body")).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Your message" })).toBeNull();
  });

  it("the arrows follow the order shown, wrapping from the composer's tab back to the first app tab", () => {
    render(bubble({ tabs: appTabs(), initialTab: "home", composerTabPosition: "last" }));
    fireEvent.click(launcher());
    fireEvent.keyDown(selectedTab()!, { key: "ArrowRight" });
    expect(selectedTab()?.textContent).toBe("News");
    fireEvent.keyDown(selectedTab()!, { key: "ArrowRight" });
    expect(selectedTab()?.textContent).toBe("Messages");
    expect(document.activeElement?.textContent).toBe("Messages");
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(selectedTab()?.textContent).toBe("Home");
  });

  it("initialTab is where it starts, not where it returns: the last tab shown stays across close and open, as before", () => {
    render(bubble({ tabs: appTabs(), initialTab: "home", composerTabPosition: "last" }));
    fireEvent.click(launcher());
    fireEvent.click(screen.getByRole("tab", { name: "News" }));
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.click(launcher());
    expect(selectedTab()?.textContent).toBe("News");
  });

  it("an id no tab has (or an empty one) opens the composer, the default", () => {
    for (const initialTab of ["nope", "", "  "]) {
      const { unmount } = render(bubble({ tabs: appTabs(), initialTab }));
      fireEvent.click(launcher());
      expect(selectedTab()?.textContent).toBe("Messages");
      expect(box()).toBeInTheDocument();
      unmount();
    }
  });

  it("initialTab can name the composer's own tab; composerTabPosition 'first' (or anything else) keeps it first", () => {
    render(bubble({ tabs: appTabs(), initialTab: HELP_BUBBLE_COMPOSER_TAB_ID, composerTabPosition: "first" }));
    fireEvent.click(launcher());
    expect(tabNames()).toEqual(["Messages", "Home", "News"]);
    expect(selectedTab()?.textContent).toBe("Messages");
  });
});

describe("b. selectTab on the tab API", () => {
  it("an app tab opens another tab: it is shown and selected, and focus moves to its tab button inside the dialog", () => {
    render(bubble({ tabs: appTabs(), initialTab: "home", composerTabPosition: "last" }));
    fireEvent.click(launcher());
    fireEvent.click(screen.getByRole("button", { name: "What's new" }));
    expect(selectedTab()?.textContent).toBe("News");
    expect(within(dialog()).getByText("News body")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "News" }));
    expect(dialog().contains(document.activeElement)).toBe(true);
  });

  it("selectTab of the composer's id opens the composer", () => {
    render(bubble({ tabs: appTabs(), initialTab: "home" }));
    fireEvent.click(launcher());
    fireEvent.click(screen.getByRole("button", { name: "Write" }));
    expect(selectedTab()?.textContent).toBe("Messages");
    expect(box()).toBeInTheDocument();
  });

  it("an unknown id changes nothing, and a console.warn names it", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(bubble({ tabs: appTabs(), initialTab: "home" }));
    fireEvent.click(launcher());
    fireEvent.click(screen.getByRole("button", { name: "Nowhere" }));
    expect(selectedTab()?.textContent).toBe("Home");
    expect(within(dialog()).getByText("Home body")).toBeInTheDocument();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("selectTab"), expect.objectContaining({ id: "nope" }));
  });
});

describe("c. onSent", () => {
  const ok = (n: string): SendFn => vi.fn(async () => ({ ok: true, ticketNumber: n }) as HelpBubbleSendResult);

  it("is called once per confirmed send, with the app's ticket number, the clientRequestId and the tab API", async () => {
    const onSent = vi.fn();
    const send = ok("RALLY-000042");
    render(bubble({ send, onSent, tabs: appTabs() }));
    fireEvent.click(launcher());
    fireEvent.change(box(), { target: { value: "The leads page is blank" } });
    fireEvent.click(sendButton());
    await waitFor(() => expect(onSent).toHaveBeenCalledTimes(1));
    const draft = (send as ReturnType<typeof vi.fn>).mock.calls[0]![0] as HelpBubbleDraft;
    const [sent, api] = onSent.mock.calls[0]! as [HelpBubbleSent, HelpBubbleTabApi];
    expect(sent).toEqual({ ticketNumber: "RALLY-000042", clientRequestId: draft.clientRequestId });
    expect(typeof api.selectTab).toBe("function");
    expect(screen.getByRole("status").textContent).toContain("RALLY-000042");
  });

  it("is never called on a failure: an app's ok:false, a refusal, REQUEST_ID_REUSED, a throw or nonsense", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const answers: Array<() => Promise<unknown>> = [
      async () => ({ ok: false }),
      async () => ({ ok: false, error: "No.", code: "REFUSED" }),
      async () => ({ ok: false, code: "REQUEST_ID_REUSED" }),
      async () => {
        throw new Error("network");
      },
      async () => "nonsense",
    ];
    for (const answer of answers) {
      const onSent = vi.fn();
      const send = vi.fn(answer) as unknown as SendFn;
      const { unmount } = render(bubble({ send, onSent }));
      fireEvent.click(launcher());
      fireEvent.change(box(), { target: { value: "words" } });
      fireEvent.click(sendButton());
      await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
      expect(onSent).not.toHaveBeenCalled();
      unmount();
      window.localStorage.clear();
      forgetSendIntentMemory();
    }
  });

  it("an unconfirmed send then a retry the server answers as already received: once, for the first confirmation", async () => {
    const onSent = vi.fn();
    let n = 0;
    const send = vi.fn(async () => (++n === 1 ? { ok: false } : { ok: true, ticketNumber: "RALLY-000007" })) as unknown as SendFn;
    render(bubble({ send, onSent }));
    fireEvent.click(launcher());
    fireEvent.change(box(), { target: { value: "words" } });
    fireEvent.click(sendButton());
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(onSent).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(onSent).toHaveBeenCalledTimes(1));
    const ids = (send as unknown as ReturnType<typeof vi.fn>).mock.calls.map((c) => (c[0] as HelpBubbleDraft).clientRequestId);
    expect(ids[0]).toBe(ids[1]);
    expect(onSent.mock.calls[0]![0]).toEqual({ ticketNumber: "RALLY-000007", clientRequestId: ids[0] });
  });

  it("never twice for one id: the same message confirmed again (a remount re-sending its stored id) calls it once", async () => {
    const onSent = vi.fn();
    const send = ok("RALLY-000009");
    const stored = JSON.stringify({ draft: { text: "words" }, intent: { id: "id-same", draft: { text: "words" } } });
    window.localStorage.setItem(sendIntentKey("rello", "user-1"), stored);
    const first = render(bubble({ send, onSent }));
    fireEvent.click(launcher());
    fireEvent.click(sendButton());
    await waitFor(() => expect(onSent).toHaveBeenCalledTimes(1));
    first.unmount();
    window.localStorage.setItem(sendIntentKey("rello", "user-1"), stored);
    render(bubble({ send, onSent }));
    fireEvent.click(launcher());
    fireEvent.click(sendButton());
    await waitFor(() => expect((send as ReturnType<typeof vi.fn>).mock.calls.length).toBe(2));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("RALLY-000009"));
    expect(((send as ReturnType<typeof vi.fn>).mock.calls[1]![0] as HelpBubbleDraft).clientRequestId).toBe("id-same");
    expect(onSent).toHaveBeenCalledTimes(1);
  });

  it("a throw inside it is caught and logged, and the confirmation the person sees stays", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const onSent = vi.fn(() => {
      throw new Error("app bug");
    });
    render(bubble({ send: ok("RALLY-000011"), onSent }));
    fireEvent.click(launcher());
    fireEvent.change(box(), { target: { value: "words" } });
    fireEvent.click(sendButton());
    await waitFor(() => expect(onSent).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("status").textContent).toContain("RALLY-000011");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(box().value).toBe("");
    expect(error).toHaveBeenCalledWith(expect.stringContaining("onSent threw"), expect.anything());
  });

  it("onSent's api.selectTab opens an app tab (the app shows the new ticket there)", async () => {
    const onSent = vi.fn((_: HelpBubbleSent, api: HelpBubbleTabApi) => api.selectTab("news"));
    render(bubble({ send: ok("RALLY-000012"), onSent, tabs: appTabs() }));
    fireEvent.click(launcher());
    fireEvent.change(box(), { target: { value: "words" } });
    fireEvent.click(sendButton());
    await waitFor(() => expect(selectedTab()?.textContent).toBe("News"));
    expect(within(dialog()).getByText("News body")).toBeInTheDocument();
    expect(dialog().contains(document.activeElement)).toBe(true);
  });

  it("not called when the bubble is gone before the answer (the confirmation is never shown)", async () => {
    const onSent = vi.fn();
    let answer: (v: HelpBubbleSendResult) => void = () => {};
    const send = vi.fn(() => new Promise<HelpBubbleSendResult>((r) => (answer = r))) as unknown as SendFn;
    const { unmount } = render(bubble({ send, onSent }));
    fireEvent.click(launcher());
    fireEvent.change(box(), { target: { value: "words" } });
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalled());
    unmount();
    await act(async () => answer({ ok: true, ticketNumber: "RALLY-000013" }));
    expect(onSent).not.toHaveBeenCalled();
  });
});

describe("defaults: none of the new props passed = v2.58.0", () => {
  it("composer tab first and open; app tabs after it; the tab API still has close and openComposer", () => {
    const seen: { api?: HelpBubbleTabApi } = {};
    render(bubble({ tabs: appTabs(seen) }));
    fireEvent.click(launcher());
    expect(tabNames()).toEqual(["Messages", "Home", "News"]);
    expect(selectedTab()?.textContent).toBe("Messages");
    expect(box()).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Home" }));
    expect(typeof seen.api?.close).toBe("function");
    expect(typeof seen.api?.openComposer).toBe("function");
  });

  it("no tabs: no tablist, and a send with no onSent shows the confirmation as before", async () => {
    render(bubble({ send: vi.fn(async () => ({ ok: true, ticketNumber: "PFP-000001" }) as HelpBubbleSendResult) }));
    fireEvent.click(launcher());
    expect(screen.queryByRole("tablist")).toBeNull();
    fireEvent.change(box(), { target: { value: "words" } });
    fireEvent.click(sendButton());
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("PFP-000001"));
  });

  it("the composer's tab id is 'message', the id v2.58.0 already reserved", () => {
    expect(HELP_BUBBLE_COMPOSER_TAB_ID).toBe("message");
  });
});

describe("d. initialDraft (Support U5b SA-499): a draft the app hands over, used only when the bubble's store has none", () => {
  const ID = "8f14e45f-ceea-467f-a0e6-1b1c1a9d2a10";
  const ok: SendFn = async () => ({ ok: true, ticketNumber: "RALLY-000020" }) as HelpBubbleSendResult;
  const cats = [
    { value: "OTHER", label: "General" },
    { value: "BILLING", label: "Billing" },
  ];

  it("its words and category show in the composer, and a send reuses its clientRequestId", async () => {
    const send = vi.fn(ok);
    render(bubble({ send, categories: cats, initialDraft: { text: "The leads page is blank", category: "BILLING", clientRequestId: ID } }));
    fireEvent.click(launcher());
    expect(box().value).toBe("The leads page is blank");
    expect((screen.getByRole("combobox", { name: "Ticket category" }) as HTMLSelectElement).value).toBe("BILLING");
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    expect((send.mock.calls[0]![0] as HelpBubbleDraft).clientRequestId).toBe(ID);
  });

  it("with localStorage refusing every write (a full quota), the words and the id still hold for this page", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Quota reached", "QuotaExceededError");
    });
    const send = vi.fn(ok);
    render(bubble({ send, initialDraft: { text: "The leads page is blank", clientRequestId: ID } }));
    fireEvent.click(launcher());
    expect(box().value).toBe("The leads page is blank");
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    expect((send.mock.calls[0]![0] as HelpBubbleDraft).clientRequestId).toBe(ID);
  });

  it("the bubble's own saved draft wins: initialDraft is ignored when the store holds one", async () => {
    window.localStorage.setItem(
      sendIntentKey("rello", "user-1"),
      JSON.stringify({ draft: { text: "newer words" }, intent: { id: "id-own", draft: { text: "newer words" } } }),
    );
    const send = vi.fn(ok);
    render(bubble({ send, initialDraft: { text: "older words", clientRequestId: ID } }));
    fireEvent.click(launcher());
    expect(box().value).toBe("newer words");
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    expect((send.mock.calls[0]![0] as HelpBubbleDraft).clientRequestId).toBe("id-own");
  });

  it("without an id the words show and the send gets a new one; changed words get a new one too", async () => {
    const send = vi.fn(ok);
    render(bubble({ send, initialDraft: { text: "words only" } }));
    fireEvent.click(launcher());
    expect(box().value).toBe("words only");
    fireEvent.click(sendButton());
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    expect((send.mock.calls[0]![0] as HelpBubbleDraft).clientRequestId).not.toBe(ID);
    cleanup();
    window.localStorage.clear();
    forgetSendIntentMemory();
    const send2 = vi.fn(ok);
    render(bubble({ send: send2, initialDraft: { text: "first words", clientRequestId: ID } }));
    fireEvent.click(launcher());
    fireEvent.change(box(), { target: { value: "other words" } });
    fireEvent.click(sendButton());
    await waitFor(() => expect(send2).toHaveBeenCalledTimes(1));
    expect((send2.mock.calls[0]![0] as HelpBubbleDraft).clientRequestId).not.toBe(ID);
  });

  it("an unusable initialDraft (no words, wrong types) is ignored: the composer opens empty, as with none", () => {
    const bad = [{ text: "" }, { text: "   ", clientRequestId: ID }, { text: 42 }, null, "words"] as unknown as Array<HelpBubbleProps["initialDraft"]>;
    for (const initialDraft of bad) {
      const { unmount } = render(bubble({ initialDraft }));
      fireEvent.click(launcher());
      expect(box().value).toBe("");
      unmount();
      window.localStorage.clear();
      forgetSendIntentMemory();
    }
  });
});
