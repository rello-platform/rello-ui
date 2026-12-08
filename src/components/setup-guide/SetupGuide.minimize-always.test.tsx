import * as React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SetupGuide, type SetupGuideCloseEarly, type SetupGuideProps } from "./SetupGuide";
import { SETUP_GUIDE_STATE_INITIAL, type SetupDone, type SetupGuideState, type SetupGuideStep } from "../../lib/setup-guide";

/**
 * Kelly Q317 (2026-12-08, PFP GATEWAY 1953), replacing D-25a / pattern L25: "Minimize" always minimizes and never
 * relabels in place, finished or not; only the X closes the guide. On a finished guide the X closes at once (nothing is
 * unfinished, so no warning panel) and reports the close exactly as D-25's "Close guide" did (`onClose({ allDone: true })`,
 * no `closedEarly`, no `closeEarly.onClosed`). Kelly's case (PFP 1949): the last step turned done while the card was
 * open, the button under his cursor became "Close guide", he pressed what he knew as Minimize, and the guide vanished.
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

const steps = (last: SetupDone) => [mkStep("license", true, true), mkStep("lenders", true, true), mkStep("signature", false, last)];
const LINES: Record<string, string> = { signature: "Your emails won't show today's rate." };

interface Store {
  state: SetupGuideState;
}
const mkStore = (extra: Partial<SetupGuideState> = {}): Store => ({
  state: { ...SETUP_GUIDE_STATE_INITIAL, later: [], started: true, currentStepId: "signature", ...extra },
});

interface AppProps {
  list: SetupGuideStep[];
  store: Store;
  closeEarly?: "on" | "off";
  onClose?: SetupGuideProps["onClose"];
  onClosed?: SetupGuideCloseEarly["onClosed"];
  onChange?: (s: SetupGuideState) => void;
  onOpenChange?: (open: boolean) => void;
  reopenedExit?: SetupGuideProps["reopenedExit"];
}

/** An app as the docs ask: it saves what it is handed, and its account menu reopens the guide (`open`). */
function App({ list, store, closeEarly = "on", onClose, onClosed, onChange, onOpenChange, reopenedExit }: AppProps) {
  const [state, setState] = React.useState<SetupGuideState>(store.state);
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button type="button" data-testid="menu-item" onClick={() => setOpen(true)}>
        Menu: Setup guide
      </button>
      <SetupGuide
        steps={list}
        state={state}
        onStateChange={(next) => {
          onChange?.(next);
          store.state = next;
          setState(next);
        }}
        onNavigate={vi.fn()}
        open={open}
        onOpenChange={(v) => {
          onOpenChange?.(v);
          setOpen(v);
        }}
        onClose={onClose}
        reopenedExit={reopenedExit}
        {...(closeEarly === "on" ? { closeEarly: { lines: LINES, onClosed: (info) => onClosed?.(info) } } : {})}
      />
    </>
  );
}

const card = () => screen.getByRole("complementary", { name: "Setup guide" });
const noCard = () => screen.queryByRole("complementary", { name: "Setup guide" });
const pill = () => screen.queryByRole("button", { name: /^Setup guide ·/ });
const xIn = (el: HTMLElement) => within(el).queryByRole("button", { name: "Close the setup guide" });
const allX = () => screen.queryAllByRole("button", { name: "Close the setup guide" });
const noPanel = () => screen.queryByRole("dialog", { name: "Close the setup guide?" });
const closeGuideBtn = () => screen.queryByRole("button", { name: "Close guide" });

beforeEach(() => {
  window.history.replaceState(null, "", "/");
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Q317 — a finished guide's header button is 'Minimize', and it minimizes", () => {
  it("every step done: the card reads 'You're all set' and offers 'Minimize' (never 'Close guide')", () => {
    render(<App list={steps(true)} store={mkStore({ currentStepId: null })} />);
    expect(within(card()).getByText("You're all set")).toBeInTheDocument();
    expect(within(card()).getByRole("button", { name: "Minimize" })).toBeInTheDocument();
    expect(closeGuideBtn()).toBeNull();
  });

  it("pressing it minimizes: the corner bar is there, the state says minimized, and no close is reported", () => {
    const onClose = vi.fn();
    const onChange = vi.fn();
    const store = mkStore();
    render(<App list={steps(true)} store={store} onClose={onClose} onChange={onChange} />);
    fireEvent.click(within(card()).getByRole("button", { name: "Minimize" }));
    expect(noCard()).toBeNull();
    expect(pill()).not.toBeNull();
    expect(pill()).toHaveTextContent("3 of 3");
    expect(store.state.minimized).toBe(true);
    expect(store.state.closedEarly).not.toBe(true);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("Escape on a finished card does what its button does: minimizes", () => {
    const onClose = vi.fn();
    render(<App list={steps(true)} store={mkStore()} onClose={onClose} />);
    fireEvent.keyDown(within(card()).getByRole("button", { name: "Minimize" }), { key: "Escape" });
    expect(noCard()).toBeNull();
    expect(pill()).not.toBeNull();
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("Q317 — Kelly's case: the last step turns done while the card is open", () => {
  it("the button under the cursor stays 'Minimize', and pressing it leaves the corner bar on screen", () => {
    const onClose = vi.fn();
    const store = mkStore();
    const { rerender } = render(<App list={steps(false)} store={store} onClose={onClose} />);
    expect(within(card()).getByRole("button", { name: "Minimize" })).toBeInTheDocument();
    rerender(<App list={steps(true)} store={store} onClose={onClose} />);
    expect(closeGuideBtn()).toBeNull();
    fireEvent.click(within(card()).getByRole("button", { name: "Minimize" }));
    expect(pill()).not.toBeNull();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("the same with no closeEarly prop: still 'Minimize', still a bar", () => {
    const store = mkStore();
    const { rerender } = render(<App list={steps(false)} store={store} closeEarly="off" />);
    rerender(<App list={steps(true)} store={store} closeEarly="off" />);
    expect(closeGuideBtn()).toBeNull();
    fireEvent.click(within(card()).getByRole("button", { name: "Minimize" }));
    expect(pill()).not.toBeNull();
  });
});

describe("Q317 — the X on a finished guide closes at once", () => {
  it("open card: the X is there; pressing it closes now, no panel, one close report, nothing on screen", () => {
    const onClose = vi.fn();
    const onClosed = vi.fn();
    const onChange = vi.fn();
    const store = mkStore();
    render(<App list={steps(true)} store={store} onClose={onClose} onClosed={onClosed} onChange={onChange} />);
    const x = xIn(card());
    expect(x).not.toBeNull();
    expect(x).not.toHaveAttribute("aria-haspopup");
    fireEvent.click(x as HTMLElement);
    expect(noPanel()).toBeNull();
    expect(noCard()).toBeNull();
    expect(pill()).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith({ allDone: true });
    // Reported exactly as "Close guide" did: no closedEarly saved, no early-close callback.
    expect(onClosed).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(store.state.closedEarly).not.toBe(true);
  });

  it("the corner bar of a finished guide carries the X too, and it closes at once", () => {
    const onClose = vi.fn();
    render(<App list={steps(true)} store={mkStore({ minimized: true })} onClose={onClose} />);
    expect(pill()).not.toBeNull();
    const xs = allX();
    expect(xs).toHaveLength(1);
    fireEvent.click(xs[0]);
    expect(noPanel()).toBeNull();
    expect(pill()).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith({ allDone: true });
  });

  it("an app that never opted in to closeEarly still has a way to close a finished guide: the X", () => {
    const onClose = vi.fn();
    render(<App list={steps(true)} store={mkStore()} closeEarly="off" onClose={onClose} />);
    const x = xIn(card());
    expect(x).not.toBeNull();
    fireEvent.click(x as HTMLElement);
    expect(noCard()).toBeNull();
    expect(pill()).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith({ allDone: true });
  });

  it("a finished guide reopened from the menu: 'Minimize' minimizes; the X closes and ends the reopen", () => {
    const onClose = vi.fn();
    const onOpenChange = vi.fn();
    render(<App list={steps(true)} store={mkStore({ minimized: true })} onClose={onClose} onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByTestId("menu-item"));
    expect(within(card()).getByRole("button", { name: "Minimize" })).toBeInTheDocument();
    expect(closeGuideBtn()).toBeNull();
    fireEvent.click(within(card()).getByRole("button", { name: "Minimize" }));
    expect(pill()).not.toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    fireEvent.click(screen.getByTestId("menu-item"));
    fireEvent.click(xIn(card()) as HTMLElement);
    expect(noCard()).toBeNull();
    expect(pill()).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith({ allDone: true });
  });
});

describe("Q317 — unfinished guides are as before", () => {
  it("X on an unfinished guide still opens the S-32 warning panel; nothing is closed yet", () => {
    const onClose = vi.fn();
    render(<App list={steps(false)} store={mkStore()} onClose={onClose} />);
    const x = xIn(card()) as HTMLElement;
    expect(x).toHaveAttribute("aria-haspopup", "dialog");
    fireEvent.click(x);
    expect(screen.getByRole("dialog", { name: "Close the setup guide?" })).toBeInTheDocument();
    expect(card()).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("an unfinished guide with no closeEarly prop has no X (opt-in, unchanged)", () => {
    render(<App list={steps(false)} store={mkStore()} closeEarly="off" />);
    expect(allX()).toHaveLength(0);
  });
});

describe('A-8649 (AUDIT 146) — reopenedExit="close" never makes a FINISHED guide\'s button close it', () => {
  const minimizeButton = () => within(card()).queryByRole("button", { name: "Minimize" });
  /** Minimize, then Escape, each on a fresh menu reopen: both minimize, neither closes; then the X closes at once. */
  async function minimizeEscapeThenX(onClose: ReturnType<typeof vi.fn>, onOpenChange: ReturnType<typeof vi.fn>) {
    expect(minimizeButton(), "the header button reads Minimize").not.toBeNull();
    expect(closeGuideBtn(), "never Close guide on a finished guide").toBeNull();
    fireEvent.click(minimizeButton() as HTMLElement);
    expect(noCard()).toBeNull();
    expect(pill(), "Minimize leaves the corner bar").not.toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    fireEvent.click(screen.getByTestId("menu-item"));
    fireEvent.keyDown(within(card()).getByRole("button", { name: "Minimize" }), { key: "Escape" });
    expect(noCard()).toBeNull();
    expect(pill(), "Escape leaves the corner bar").not.toBeNull();
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("menu-item"));
    fireEvent.click(xIn(card()) as HTMLElement);
    expect(noPanel()).toBeNull();
    expect(noCard()).toBeNull();
    expect(pill()).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith({ allDone: true });
  }

  it("(a) finished before the menu reopens it: Minimize and Escape minimize, the X closes", async () => {
    const onClose = vi.fn();
    const onOpenChange = vi.fn();
    render(<App list={steps(true)} store={mkStore({ minimized: true })} reopenedExit="close" onClose={onClose} onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByTestId("menu-item"));
    await minimizeEscapeThenX(onClose, onOpenChange);
  });

  it("(b) unfinished when reopened (\"Close guide\"), then finishes while open: Minimize and Escape minimize, the X closes", async () => {
    const onClose = vi.fn();
    const onOpenChange = vi.fn();
    const store = mkStore({ minimized: true });
    const { rerender } = render(
      <App list={steps(false)} store={store} reopenedExit="close" onClose={onClose} onOpenChange={onOpenChange} />,
    );
    fireEvent.click(screen.getByTestId("menu-item"));
    expect(closeGuideBtn(), "unfinished + reopenedExit=close keeps Close guide (KA ruling)").not.toBeNull();
    rerender(<App list={steps(true)} store={store} reopenedExit="close" onClose={onClose} onOpenChange={onOpenChange} />);
    await minimizeEscapeThenX(onClose, onOpenChange);
  });
});
