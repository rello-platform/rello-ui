import * as React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SetupGuide, type SetupGuideCloseEarly, type SetupGuideProps } from "./SetupGuide";
import { SETUP_GUIDE_STATE_INITIAL, type SetupDone, type SetupGuideState, type SetupGuideStep } from "../../lib/setup-guide";

/**
 * S-32 (prompt 2701): close the guide before every step is done. Opt-in through `closeEarly`: an X on the card and on
 * the corner button, a confirm panel that lists the app's per-step lines for unfinished steps and where to find the
 * guide again, and one recorded close. Without the prop nothing changes (SetupGuide.compat.test.tsx pins the render).
 */

function mkStep(id: string, required: boolean, done: SetupDone): SetupGuideStep {
  return {
    id,
    title: `Title ${id}`,
    required,
    href: `/app/${id}`,
    findPath: ["menu", `nav:${id}`],
    section: `section:${id}`,
    coach: { find: `Find ${id}.`, tip: `Tip for ${id}.`, todo: [] },
    done,
  };
}

/** license done; lenders and widget not; "rates" can't be checked. */
function mixed(): SetupGuideStep[] {
  return [mkStep("license", true, true), mkStep("lenders", true, false), mkStep("widget", false, false), mkStep("rates", false, "unknown")];
}
const ALL_DONE = () => [mkStep("license", true, true), mkStep("lenders", true, true), mkStep("widget", false, true)];

const LINES: Record<string, string> = {
  license: "LICENSE LINE (done, never listed)",
  lenders: "No rates show anywhere until you pick lenders.",
  // widget: no line → not listed
  rates: "  Rates may be out of date.  ",
};

const MID: Partial<SetupGuideState> = { started: true, currentStepId: "lenders" };

/** Saved data that outlives a page (a "visit" ends with an unmount; the next one mounts a fresh app). */
interface Store {
  state: SetupGuideState;
  closedEarly: boolean;
}

interface AppProps {
  steps: SetupGuideStep[];
  store: Store;
  closeEarly?: "on" | "off";
  lines?: Record<string, string>;
  reopenHint?: string;
  onClosed?: SetupGuideCloseEarly["onClosed"];
  onClose?: SetupGuideProps["onClose"];
  onChange?: (s: SetupGuideState) => void;
}

/**
 * An app as the prop's docs ask: it saves the guide state, records an early close from `onClosed`, and on a later visit
 * renders the guide only when its account menu reopens it (`open`), as PFP already does for a finished guide.
 */
function App({ steps, store, closeEarly = "on", lines = LINES, reopenHint, onClosed, onClose, onChange }: AppProps) {
  const [state, setState] = React.useState<SetupGuideState>(store.state);
  const [closedEarly, setClosedEarly] = React.useState(store.closedEarly);
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button type="button" data-testid="menu-item" onClick={() => setOpen(true)}>
        Menu: Setup guide
      </button>
      {closedEarly && !open ? null : (
        <SetupGuide
          steps={steps}
          state={state}
          onStateChange={(next) => {
            onChange?.(next);
            store.state = next;
            setState(next);
          }}
          onNavigate={vi.fn()}
          open={open}
          onOpenChange={setOpen}
          onClose={onClose}
          {...(closeEarly === "on"
            ? {
                closeEarly: {
                  lines,
                  reopenHint,
                  onClosed: (info) => {
                    onClosed?.(info);
                    store.closedEarly = true;
                    setClosedEarly(true);
                  },
                },
              }
            : {})}
        />
      )}
    </>
  );
}

function mkStore(initial: Partial<SetupGuideState> = MID): Store {
  return { state: { ...SETUP_GUIDE_STATE_INITIAL, later: [], ...initial }, closedEarly: false };
}

const card = () => screen.getByRole("complementary", { name: "Setup guide" });
const noCard = () => screen.queryByRole("complementary", { name: "Setup guide" });
const pill = () => screen.queryByRole("button", { name: /^Setup guide ·/ });
const xButtons = () => screen.queryAllByRole("button", { name: "Close the setup guide" });
const panel = () => screen.getByRole("dialog", { name: "Close the setup guide?" });
const noPanel = () => screen.queryByRole("dialog", { name: "Close the setup guide?" });

beforeEach(() => {
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("S-32 — the X shows only with the prop, and only while a step is unfinished", () => {
  it("open card, unfinished, prop passed: an X labelled 'Close the setup guide' beside Minimize", () => {
    render(<App steps={mixed()} store={mkStore()} />);
    const c = card();
    expect(within(c).getByRole("button", { name: "Minimize" })).toBeInTheDocument();
    const x = within(c).getByRole("button", { name: "Close the setup guide" });
    expect(x).toHaveClass("sg-x");
    expect(x).toHaveAttribute("aria-haspopup", "dialog");
  });

  it("corner button, unfinished, prop passed: the X sits beside the corner button (not inside it)", () => {
    render(<App steps={mixed()} store={mkStore({ ...MID, minimized: true })} />);
    const p = pill();
    expect(p).not.toBeNull();
    const xs = xButtons();
    expect(xs).toHaveLength(1);
    expect(p?.contains(xs[0])).toBe(false);
    expect(xs[0].parentElement).toBe(p?.parentElement);
  });

  it("every step done: today's 'Close guide', no X and no warning (D-25)", () => {
    const onClose = vi.fn();
    const onClosed = vi.fn();
    render(<App steps={ALL_DONE()} store={mkStore({ started: true, currentStepId: null })} onClose={onClose} onClosed={onClosed} />);
    expect(xButtons()).toHaveLength(0);
    fireEvent.click(within(card()).getByRole("button", { name: "Close guide" }));
    expect(noPanel()).toBeNull();
    expect(noCard()).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith({ allDone: true });
    expect(onClosed).not.toHaveBeenCalled();
  });

  it("every step done and minimized: today's corner button, no X", () => {
    render(<App steps={ALL_DONE()} store={mkStore({ started: true, currentStepId: null, minimized: true })} />);
    expect(pill()).not.toBeNull();
    expect(xButtons()).toHaveLength(0);
  });

  it("no prop: no X anywhere; Minimize minimizes as before", () => {
    const onChange = vi.fn();
    render(<App steps={mixed()} store={mkStore()} closeEarly="off" onChange={onChange} />);
    expect(xButtons()).toHaveLength(0);
    fireEvent.click(within(card()).getByRole("button", { name: "Minimize" }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ minimized: true }));
    expect(pill()).not.toBeNull();
    expect(xButtons()).toHaveLength(0);
    expect(document.querySelector("[data-setup-guide-pillbar]")).toBeNull();
  });

  it("the X becomes 'Close guide' when the last step gets done (the panel closes with it)", () => {
    const store = mkStore();
    const { rerender } = render(<App steps={mixed()} store={store} />);
    fireEvent.click(xButtons()[0]);
    expect(panel()).toBeInTheDocument();
    rerender(<App steps={ALL_DONE()} store={store} />);
    expect(noPanel()).toBeNull();
    expect(xButtons()).toHaveLength(0);
    expect(within(card()).getByRole("button", { name: "Close guide" })).toBeInTheDocument();
  });
});

describe("S-32 — the confirm panel", () => {
  it("is a modal dialog listing exactly the passed lines of unfinished steps, then the menu sentence and two buttons", () => {
    render(<App steps={mixed()} store={mkStore()} />);
    fireEvent.click(within(card()).getByRole("button", { name: "Close the setup guide" }));
    const d = panel();
    expect(d).toHaveAttribute("aria-modal", "true");
    expect(d).toHaveAttribute("aria-label", "Close the setup guide?");
    const items = within(d)
      .getAllByRole("listitem")
      .map((li) => li.textContent);
    // license is done (its line is not listed); widget has no line; rates (not checked) is unfinished and listed, trimmed.
    expect(items).toEqual(["No rates show anywhere until you pick lenders.", "Rates may be out of date."]);
    expect(within(d).getByText("You can get back to it any time at Menu > Setup guide.")).toBeInTheDocument();
    const buttons = within(d)
      .getAllByRole("button")
      .map((b) => b.textContent);
    expect(buttons).toEqual(["Close the guide", "Keep setting up"]);
  });

  it("no lines for any unfinished step: no list, still the sentence and both buttons", () => {
    render(<App steps={mixed()} store={mkStore()} lines={{ license: "done step only" }} />);
    fireEvent.click(xButtons()[0]);
    expect(within(panel()).queryByRole("list")).toBeNull();
    expect(within(panel()).getByText("You can get back to it any time at Menu > Setup guide.")).toBeInTheDocument();
  });

  it("the sentence can name another app's menu (reopenHint); blank falls back to the default", () => {
    const { unmount } = render(<App steps={mixed()} store={mkStore()} reopenHint="Find it again under Account > Getting started." />);
    fireEvent.click(xButtons()[0]);
    expect(within(panel()).getByText("Find it again under Account > Getting started.")).toBeInTheDocument();
    expect(within(panel()).queryByText(/Menu > Setup guide/)).toBeNull();
    unmount();
    render(<App steps={mixed()} store={mkStore()} reopenHint="   " />);
    fireEvent.click(xButtons()[0]);
    expect(within(panel()).getByText("You can get back to it any time at Menu > Setup guide.")).toBeInTheDocument();
  });

  it("focus moves into the panel and stays there (Tab and Shift+Tab wrap)", () => {
    render(<App steps={mixed()} store={mkStore()} />);
    fireEvent.click(xButtons()[0]);
    const d = panel();
    const keep = within(d).getByRole("button", { name: "Keep setting up" });
    const close = within(d).getByRole("button", { name: "Close the guide" });
    expect(document.activeElement).toBe(keep);
    fireEvent.keyDown(keep, { key: "Tab" });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(keep);
  });

  it("Escape keeps the guide (card, steps, no close call) and returns focus to the card's X", () => {
    const onClose = vi.fn();
    const onClosed = vi.fn();
    const onChange = vi.fn();
    render(<App steps={mixed()} store={mkStore()} onClose={onClose} onClosed={onClosed} onChange={onChange} />);
    const x = within(card()).getByRole("button", { name: "Close the setup guide" });
    fireEvent.click(x);
    fireEvent.keyDown(panel(), { key: "Escape" });
    expect(noPanel()).toBeNull();
    expect(card()).toBeInTheDocument();
    expect(within(card()).getByRole("button", { name: "Minimize" })).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(onClosed).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(within(card()).getByRole("button", { name: "Close the setup guide" }));
  });

  it("'Keep setting up' from the corner button's X: the corner button stays and focus returns to that X", () => {
    render(<App steps={mixed()} store={mkStore({ ...MID, minimized: true })} />);
    fireEvent.click(xButtons()[0]);
    fireEvent.click(within(panel()).getByRole("button", { name: "Keep setting up" }));
    expect(noPanel()).toBeNull();
    expect(pill()).not.toBeNull();
    expect(document.activeElement).toBe(xButtons()[0]);
  });
});

describe("S-32 — 'Close the guide'", () => {
  it("hides the card and the corner button, calls onClosed once with the unfinished steps, and onClose once", () => {
    const onClose = vi.fn();
    const onClosed = vi.fn();
    const onChange = vi.fn();
    render(<App steps={mixed()} store={mkStore()} onClose={onClose} onClosed={onClosed} onChange={onChange} />);
    fireEvent.click(xButtons()[0]);
    fireEvent.click(within(panel()).getByRole("button", { name: "Close the guide" }));
    expect(noCard()).toBeNull();
    expect(pill()).toBeNull();
    expect(noPanel()).toBeNull();
    expect(onClosed).toHaveBeenCalledTimes(1);
    expect(onClosed).toHaveBeenCalledWith({ unfinishedStepIds: ["lenders", "widget", "rates"] });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith({ allDone: false });
    // Steps keep their state: the guide saves nothing on a close.
    expect(onChange).not.toHaveBeenCalled();
  });

  it("from the corner button's X: the corner button goes too", () => {
    const onClosed = vi.fn();
    render(<App steps={mixed()} store={mkStore({ ...MID, minimized: true })} onClosed={onClosed} />);
    fireEvent.click(xButtons()[0]);
    fireEvent.click(within(panel()).getByRole("button", { name: "Close the guide" }));
    expect(pill()).toBeNull();
    expect(noCard()).toBeNull();
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it("a double click closes once: onClosed and onClose are each called exactly once", () => {
    const onClose = vi.fn();
    const onClosed = vi.fn();
    render(<App steps={mixed()} store={mkStore()} onClose={onClose} onClosed={onClosed} />);
    fireEvent.click(xButtons()[0]);
    const btn = within(panel()).getByRole("button", { name: "Close the guide" });
    // Both presses land before React re-renders (one batch), as a fast double click can.
    act(() => {
      btn.click();
      btn.click();
    });
    expect(onClosed).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("re-renders after the close never call it again", () => {
    const onClosed = vi.fn();
    const store = mkStore();
    const { rerender } = render(<App steps={mixed()} store={store} onClosed={onClosed} />);
    fireEvent.click(xButtons()[0]);
    fireEvent.click(within(panel()).getByRole("button", { name: "Close the guide" }));
    rerender(<App steps={mixed()} store={store} onClosed={onClosed} />);
    rerender(<App steps={[...mixed()]} store={store} onClosed={onClosed} />);
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it("a throwing onClosed is logged and the guide still closes", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(
      <App
        steps={mixed()}
        store={mkStore()}
        onClosed={() => {
          throw new Error("save failed");
        }}
      />,
    );
    fireEvent.click(xButtons()[0]);
    fireEvent.click(within(panel()).getByRole("button", { name: "Close the guide" }));
    expect(noCard()).toBeNull();
    expect(err).toHaveBeenCalledWith(expect.stringContaining("[SetupGuide] closeEarly.onClosed threw"), expect.anything());
  });

  it("stays hidden on a later visit (remount with the saved state) until the menu reopens it, steps unchanged", () => {
    const store = mkStore();
    const first = render(<App steps={mixed()} store={store} />);
    fireEvent.click(xButtons()[0]);
    fireEvent.click(within(panel()).getByRole("button", { name: "Close the guide" }));
    first.unmount();
    expect(store.closedEarly).toBe(true);

    // The next visit: a fresh app from the saved data.
    render(<App steps={mixed()} store={store} />);
    expect(noCard()).toBeNull();
    expect(pill()).toBeNull();
    expect(xButtons()).toHaveLength(0);

    // Menu > Setup guide brings it back, every step with its own done mark.
    fireEvent.click(screen.getByTestId("menu-item"));
    const c = card();
    const links = within(c).getAllByRole("link");
    expect(links.map((a) => a.getAttribute("data-status"))).toEqual(["done", "todo", "todo", "unknown"]);
    // Still unfinished: the X is there again, and closing again records again.
    expect(within(c).getByRole("button", { name: "Close the setup guide" })).toBeInTheDocument();
  });

  it("reopened from the menu and closed early again: closes once more (the guard resets on reopen)", () => {
    const onClosed = vi.fn();
    const store = mkStore();
    store.closedEarly = true;
    render(<App steps={mixed()} store={store} onClosed={onClosed} />);
    fireEvent.click(screen.getByTestId("menu-item"));
    fireEvent.click(within(card()).getByRole("button", { name: "Close the setup guide" }));
    fireEvent.click(within(panel()).getByRole("button", { name: "Close the guide" }));
    expect(onClosed).toHaveBeenCalledTimes(1);
    expect(noCard()).toBeNull();
  });
});
