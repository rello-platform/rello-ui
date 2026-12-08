import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SetupGuide, SetupGuideLayout, type SetupGuideProps } from "./SetupGuide";
import { SETUP_GUIDE_STATE_INITIAL, type SetupDone, type SetupGuideState, type SetupGuideStep } from "../../lib/setup-guide";

/**
 * D-25 (prompt 2626): "Close guide" when every step is done, and a way for an app to open the guide again from its
 * account menu. The existing suite (SetupGuide.test.tsx) is untouched; SetupGuide.compat.test.tsx pins the render of a
 * caller that passes none of the new props.
 */

function mkStep(id: string, required: boolean, done: SetupDone, extra: Partial<SetupGuideStep> = {}): SetupGuideStep {
  return {
    id,
    title: `Title ${id}`,
    required,
    href: `/app/${id}`,
    findPath: ["menu", `nav:${id}`, `tab:${id}`],
    section: `section:${id}`,
    coach: { find: `Find ${id} in your menu.`, tip: `Tip for ${id}.`, todo: [`First thing for ${id}.`, `Second thing for ${id}.`] },
    done,
    ...extra,
  };
}

function steps3(license: SetupDone = false, lenders: SetupDone = false, widget: SetupDone = false): SetupGuideStep[] {
  return [
    mkStep("license", true, license, { missing: ["personal NMLS"] }),
    mkStep("lenders", true, lenders),
    mkStep("widget", false, widget),
  ];
}

const ALL_DONE = () => steps3(true, true, true);
const FINISHED: Partial<SetupGuideState> = { started: true, currentStepId: null };

function setMedia({ phone = false }: { phone?: boolean }) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query.includes("max-width") ? phone : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: () => false,
    }),
  });
}

interface HarnessProps {
  steps: SetupGuideStep[];
  initial?: Partial<SetupGuideState>;
  onChange?: (s: SetupGuideState) => void;
  onClose?: SetupGuideProps["onClose"];
  onOpenChange?: (open: boolean) => void;
  onNavigate?: (href: string) => void;
  reopenedExit?: SetupGuideProps["reopenedExit"];
  /** Pass the guide NO new props at all (a caller that has not adopted them). */
  legacy?: boolean;
  /** Hand the guide the account menu's trigger as the opener (otherwise it remembers the focused element). */
  passOpener?: boolean;
  /** The menu closes (and its item unmounts) when the item is pressed, as a real dropdown does. */
  menuClosesOnPress?: boolean;
  layout?: boolean;
}

/** An app: a top-bar menu with a "Setup guide" item, and the guide. The app owns `open`. */
function Harness({ steps, initial, onChange, onClose, onOpenChange, onNavigate, reopenedExit, legacy, passOpener, menuClosesOnPress, layout }: HarnessProps) {
  const [state, setState] = React.useState<SetupGuideState>({ ...SETUP_GUIDE_STATE_INITIAL, ...FINISHED, later: [], ...initial });
  const [open, setOpen] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(true);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const guide = (
    <SetupGuide
      steps={steps}
      state={state}
      onStateChange={(next) => {
        onChange?.(next);
        setState(next);
      }}
      onNavigate={onNavigate ?? vi.fn()}
      {...(legacy
        ? {}
        : {
            open,
            onOpenChange: (v: boolean) => {
              onOpenChange?.(v);
              setOpen(v);
            },
            onClose,
            reopenedExit,
            ...(passOpener ? { openerRef: triggerRef } : {}),
          })}
    />
  );
  const menu = (
    <nav aria-label="Account">
      <button type="button" ref={triggerRef} data-testid="menu-trigger" onClick={() => setMenuOpen((v) => !v)}>
        Account menu
      </button>
      {menuOpen ? (
        <button
          type="button"
          data-testid="menu-item"
          onClick={() => {
            setOpen(true);
            if (menuClosesOnPress) setMenuOpen(false);
          }}
        >
          Show the setup guide
        </button>
      ) : null}
    </nav>
  );
  return layout ? (
    <SetupGuideLayout guide={guide}>
      {menu}
      <main>page content</main>
    </SetupGuideLayout>
  ) : (
    <>
      {menu}
      {guide}
    </>
  );
}

const guideCard = () => screen.getByRole("complementary", { name: "Setup guide" });
const noGuide = () => screen.queryByRole("complementary", { name: "Setup guide" });
const noPill = () => expect(screen.queryByRole("button", { name: /^Setup guide ·/ })).toBeNull();
const menuItem = () => screen.getByTestId("menu-item");

beforeEach(() => {
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  cleanup();
  // @ts-expect-error jsdom has no matchMedia; tests add one
  delete window.matchMedia;
  vi.restoreAllMocks();
});

// Kelly Q317 (2026-12-08) replaced D-25a: "Minimize" stays "Minimize" on a finished guide; the X closes it, at once and
// reported exactly as "Close guide" was. SetupGuide.minimize-always.test.tsx pins the Minimize half.
describe("D-25 ruling 1, as amended by Q317 — every step done: the X closes the guide", () => {
  it("reads 'Minimize' (never 'Close guide') beside the X; the 'You're all set' card shows", () => {
    render(<Harness steps={ALL_DONE()} legacy />);
    const card = guideCard();
    expect(within(card).getByText("You're all set")).toBeInTheDocument();
    expect(within(card).getByRole("button", { name: "Minimize" })).toBeInTheDocument();
    expect(within(card).getByRole("button", { name: "Close the setup guide" })).toBeInTheDocument();
    expect(within(card).queryByRole("button", { name: "Close guide" })).toBeNull();
  });

  it("pressing it removes the guide at once (no card, no corner button) and calls onClose once", () => {
    const onClose = vi.fn();
    const onChange = vi.fn();
    render(<Harness steps={ALL_DONE()} onClose={onClose} onChange={onChange} />);
    fireEvent.click(within(guideCard()).getByRole("button", { name: "Close the setup guide" }));
    expect(noGuide()).toBeNull();
    noPill();
    expect(document.querySelector("[data-setup-guide-fade], [data-setup-guide-ring], [data-setup-guide-label]")).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith({ allDone: true });
    // Closing is not minimizing: the app is never told the guide was minimized.
    expect(onChange).not.toHaveBeenCalledWith(expect.objectContaining({ minimized: true }));
  });

  it("a caller with no onClose still gets the guide removed (and no error)", () => {
    render(<Harness steps={ALL_DONE()} legacy />);
    fireEvent.click(within(guideCard()).getByRole("button", { name: "Close the setup guide" }));
    expect(noGuide()).toBeNull();
    noPill();
  });

  it("the docked column goes away with the guide", async () => {
    render(<Harness steps={ALL_DONE()} onClose={vi.fn()} layout />);
    await waitFor(() => expect(document.querySelector("[data-setup-guide-layout]")).toHaveAttribute("data-docked", "true"));
    fireEvent.click(within(guideCard()).getByRole("button", { name: "Close the setup guide" }));
    await waitFor(() => expect(document.querySelector("[data-setup-guide-layout]")).toHaveAttribute("data-docked", "false"));
  });

  it("the change is announced politely, and the announcement outlives the card", () => {
    render(<Harness steps={ALL_DONE()} onClose={vi.fn()} />);
    const region = document.querySelector('[data-setup-guide-root] [role="status"][aria-live="polite"]') as HTMLElement;
    expect(region).not.toBeNull();
    fireEvent.click(within(guideCard()).getByRole("button", { name: "Close the setup guide" }));
    expect(region.isConnected).toBe(true);
    expect(region).toHaveTextContent("Setup guide closed.");
  });

  it("Escape on a finished guide does what its button does (Q317): minimizes, leaving the corner button; nothing closed", () => {
    const onClose = vi.fn();
    render(<Harness steps={ALL_DONE()} onClose={onClose} />);
    fireEvent.keyDown(within(guideCard()).getByRole("button", { name: "Minimize" }), { key: "Escape" });
    expect(noGuide()).toBeNull();
    expect(screen.getByRole("button", { name: "Setup guide · 3 of 3" })).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("a throwing onClose is logged and never leaves the guide open", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(
      <Harness
        steps={ALL_DONE()}
        onClose={() => {
          throw new Error("boom");
        }}
      />,
    );
    fireEvent.click(within(guideCard()).getByRole("button", { name: "Close the setup guide" }));
    expect(noGuide()).toBeNull();
    expect(err).toHaveBeenCalledWith(expect.stringContaining("[SetupGuide] onClose threw"), expect.anything());
  });

  it("not every step done: 'Minimize' exactly as today, never 'Close guide'", () => {
    const onClose = vi.fn();
    const onChange = vi.fn();
    render(<Harness steps={steps3(true, true, false)} initial={{ started: true, currentStepId: "widget" }} onClose={onClose} onChange={onChange} />);
    const card = guideCard();
    expect(within(card).queryByRole("button", { name: "Close guide" })).toBeNull();
    fireEvent.click(within(card).getByRole("button", { name: "Minimize" }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ minimized: true }));
    expect(screen.getByRole("button", { name: "Setup guide · 2 of 3" })).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("a step the app couldn't check is not 'done': 'Minimize' stays", () => {
    render(<Harness steps={steps3(true, true, "unknown")} initial={{ started: true, currentStepId: "widget" }} />);
    expect(within(guideCard()).getByRole("button", { name: "Minimize" })).toBeInTheDocument();
    expect(within(guideCard()).queryByRole("button", { name: "Close guide" })).toBeNull();
  });
});

describe("D-25 ruling 2 — reopen from the app (open / onOpenChange)", () => {
  it("lists every step with its done mark in words and a link to the page where it lives", async () => {
    const user = userEvent.setup();
    render(<Harness steps={steps3(true, false, "unknown")} initial={{ started: true, currentStepId: "lenders", minimized: true }} />);
    // Before: only the corner button.
    expect(noGuide()).toBeNull();
    await user.click(menuItem());
    const card = guideCard();
    const list = within(card).getByRole("list", { name: "Setup steps" });
    expect(list).not.toHaveAttribute("hidden");
    const rows = within(list).getAllByRole("listitem");
    expect(rows).toHaveLength(3);
    const license = within(rows[0]).getByRole("link", { name: /Title license/ });
    expect(license).toHaveAttribute("href", "/app/license");
    expect(within(rows[0]).getByText("Done")).toBeInTheDocument();
    expect(within(rows[1]).getByRole("link", { name: /Title lenders/ })).toHaveAttribute("href", "/app/lenders");
    expect(within(rows[1]).getByText("Not done")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Required")).toBeInTheDocument();
    expect(within(rows[2]).getByRole("link", { name: /Title widget/ })).toHaveAttribute("href", "/app/widget");
    expect(within(rows[2]).getByText("Not checked")).toBeInTheDocument();
    // The corner button gives way to the card while it is reopened.
    noPill();
  });

  it("a finished guide reopens too: 'You're all set', all three steps, each Done, each a link", async () => {
    const user = userEvent.setup();
    render(<Harness steps={ALL_DONE()} />);
    fireEvent.click(within(guideCard()).getByRole("button", { name: "Close the setup guide" }));
    expect(noGuide()).toBeNull();
    await user.click(menuItem());
    const card = guideCard();
    expect(within(card).getByText("You're all set")).toBeInTheDocument();
    const links = within(card).getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/app/license", "/app/lenders", "/app/widget"]);
    expect(within(card).getAllByText("Done")).toHaveLength(3);
  });

  it("a link goes to its page through the app's router; a modified click is left to the browser", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<Harness steps={ALL_DONE()} onNavigate={onNavigate} />);
    await user.click(menuItem());
    const link = within(guideCard()).getByRole("link", { name: /Title lenders/ });
    const plain = new MouseEvent("click", { bubbles: true, cancelable: true });
    link.dispatchEvent(plain);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith("/app/lenders");
    expect(plain.defaultPrevented).toBe(true);
    // The component's handler runs first (React listens at the root); this document listener then notes whether the
    // browser default was still allowed, and stops jsdom trying to navigate.
    let preventedByGuide: boolean | null = null;
    const note = (e: Event) => {
      preventedByGuide = e.defaultPrevented;
      e.preventDefault();
    };
    document.addEventListener("click", note);
    try {
      link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true }));
    } finally {
      document.removeEventListener("click", note);
    }
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(preventedByGuide).toBe(false);
  });

  it("a guide that was never opened can be opened from the menu: the list is there", async () => {
    const user = userEvent.setup();
    render(<Harness steps={steps3(false, false, false)} initial={{ started: false, currentStepId: null }} />);
    await user.click(menuItem());
    expect(within(guideCard()).getAllByRole("link")).toHaveLength(3);
  });

  it("on a phone the list is open at once (no 'Steps' button to find first)", async () => {
    setMedia({ phone: true });
    const user = userEvent.setup();
    render(<Harness steps={steps3(true, false, false)} initial={{ started: true, currentStepId: "lenders" }} />);
    expect(within(guideCard()).queryByRole("link")).toBeNull();
    await user.click(menuItem());
    expect(within(guideCard()).getAllByRole("link")).toHaveLength(3);
    expect(within(guideCard()).queryByRole("button", { name: /^(Steps|Hide steps)$/ })).toBeNull();
  });

  it("can be reopened as often as wanted; nothing is lost", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness steps={ALL_DONE()} onClose={onClose} />);
    for (let n = 0; n < 3; n++) {
      await user.click(menuItem());
      expect(within(guideCard()).getAllByRole("link")).toHaveLength(3);
      expect(within(guideCard()).getAllByText("Done")).toHaveLength(3);
      fireEvent.click(within(guideCard()).getByRole("button", { name: "Close the setup guide" }));
      expect(noGuide()).toBeNull();
    }
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("announces that it opened, with the progress", async () => {
    const user = userEvent.setup();
    render(<Harness steps={steps3(true, false, false)} initial={{ started: true, currentStepId: "lenders" }} />);
    await user.click(menuItem());
    const region = document.querySelector('[data-setup-guide-root] [role="status"][aria-live="polite"]') as HTMLElement;
    expect(region).toHaveTextContent("Setup guide opened. 1 of 3 done · 1 required left.");
  });

  it("does nothing with an `open` that stays false/undefined: the page is as before", () => {
    render(<Harness steps={steps3(true, false, false)} initial={{ started: true, currentStepId: "lenders" }} />);
    expect(within(guideCard()).queryByRole("link")).toBeNull();
    expect(within(guideCard()).getByRole("button", { name: "Minimize" })).toBeInTheDocument();
  });
});

describe("D-25 ruling 2 — closing a reopened guide", () => {
  it("every step done: the X (Q317; was 'Close guide') removes it, calls onClose and onOpenChange(false)", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onOpenChange = vi.fn();
    render(<Harness steps={ALL_DONE()} onClose={onClose} onOpenChange={onOpenChange} />);
    await user.click(menuItem());
    await user.click(within(guideCard()).getByRole("button", { name: "Close the setup guide" }));
    expect(noGuide()).toBeNull();
    noPill();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("an unfinished guide, default: the button is 'Minimize' (today's behaviour); it leaves the corner button and tells the app it closed", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onOpenChange = vi.fn();
    const onClose = vi.fn();
    render(
      <Harness
        steps={steps3(true, false, false)}
        initial={{ started: true, currentStepId: "lenders", minimized: true }}
        onChange={onChange}
        onOpenChange={onOpenChange}
        onClose={onClose}
      />,
    );
    await user.click(menuItem());
    const card = guideCard();
    expect(within(card).queryByRole("button", { name: "Close guide" })).toBeNull();
    await user.click(within(card).getByRole("button", { name: "Minimize" }));
    expect(noGuide()).toBeNull();
    expect(screen.getByRole("button", { name: "Setup guide · 1 of 3 · 1 required left" })).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ minimized: true }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("an unfinished guide with reopenedExit=\"close\": the button is 'Close guide'; the guide is removed and onClose says not all done", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness steps={steps3(true, false, false)} initial={{ started: true, currentStepId: "lenders" }} reopenedExit="close" onClose={onClose} />);
    await user.click(menuItem());
    expect(within(guideCard()).queryByRole("button", { name: "Minimize" })).toBeNull();
    await user.click(within(guideCard()).getByRole("button", { name: "Close guide" }));
    expect(noGuide()).toBeNull();
    noPill();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith({ allDone: false });
  });

  it("reopenedExit does not touch a guide that was not reopened: still 'Minimize'", () => {
    render(<Harness steps={steps3(true, false, false)} initial={{ started: true, currentStepId: "lenders" }} reopenedExit="close" />);
    expect(within(guideCard()).getByRole("button", { name: "Minimize" })).toBeInTheDocument();
  });

  it("the guide stays removed even if the app never clears `open`", () => {
    function Stuck() {
      const [state, setState] = React.useState<SetupGuideState>({ ...SETUP_GUIDE_STATE_INITIAL, ...FINISHED, later: [] });
      return <SetupGuide steps={ALL_DONE()} state={state} onStateChange={setState} onNavigate={vi.fn()} open onOpenChange={() => undefined} />;
    }
    render(<Stuck />);
    fireEvent.click(within(guideCard()).getByRole("button", { name: "Close the setup guide" }));
    expect(noGuide()).toBeNull();
  });
});

describe("D-25 ruling 3 — keyboard and screen readers", () => {
  it("opening from the menu moves focus into the guide (its heading)", async () => {
    const user = userEvent.setup();
    render(<Harness steps={ALL_DONE()} />);
    await user.click(menuItem());
    await waitFor(() => expect(within(guideCard()).getByRole("heading", { name: "Setup guide" })).toHaveFocus());
  });

  it("opening it from the keyboard (Enter on the menu item) does the same", async () => {
    const user = userEvent.setup();
    render(<Harness steps={ALL_DONE()} />);
    menuItem().focus();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(within(guideCard()).getByRole("heading", { name: "Setup guide" })).toHaveFocus());
  });

  it("opening it docked beside the page: focus waits until the column is shown, then lands on the heading", async () => {
    const user = userEvent.setup();
    render(<Harness steps={ALL_DONE()} initial={{ minimized: true }} layout />);
    await user.click(menuItem());
    await waitFor(() => expect(within(guideCard()).getByRole("heading", { name: "Setup guide" })).toHaveFocus());
  });

  it("closing returns focus to the menu item that opened it (remembered)", async () => {
    const user = userEvent.setup();
    render(<Harness steps={ALL_DONE()} onClose={vi.fn()} />);
    await user.click(menuItem());
    await waitFor(() => expect(within(guideCard()).getByRole("heading", { name: "Setup guide" })).toHaveFocus());
    await user.click(within(guideCard()).getByRole("button", { name: "Close the setup guide" }));
    await waitFor(() => expect(menuItem()).toHaveFocus());
  });

  it("Escape ends a reopened finished guide as its button does (Q317: minimizes) and focus returns to the menu item", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness steps={ALL_DONE()} onClose={onClose} />);
    await user.click(menuItem());
    await waitFor(() => expect(within(guideCard()).getByRole("heading", { name: "Setup guide" })).toHaveFocus());
    await user.keyboard("{Escape}");
    expect(noGuide()).toBeNull();
    expect(screen.getByRole("button", { name: "Setup guide · 3 of 3" })).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    await waitFor(() => expect(menuItem()).toHaveFocus());
  });

  it("Escape on a reopened, unfinished guide does what its button does (default: minimize) and focus still returns to the opener", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness steps={steps3(true, false, false)} initial={{ started: true, currentStepId: "lenders" }} onChange={onChange} />);
    await user.click(menuItem());
    await waitFor(() => expect(within(guideCard()).getByRole("heading", { name: "Setup guide" })).toHaveFocus());
    await user.keyboard("{Escape}");
    expect(noGuide()).toBeNull();
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ minimized: true }));
    await waitFor(() => expect(menuItem()).toHaveFocus());
  });

  it("Escape on an unfinished guide that was NOT reopened still minimizes it (today)", () => {
    const onChange = vi.fn();
    render(<Harness steps={steps3(true, false, false)} initial={{ started: true, currentStepId: "lenders" }} onChange={onChange} />);
    fireEvent.keyDown(within(guideCard()).getByRole("button", { name: "Take me there" }), { key: "Escape" });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ minimized: true }));
    expect(screen.getByRole("button", { name: /^Setup guide ·/ })).toBeInTheDocument();
  });

  it("a menu that closes when its item is pressed: focus goes to the opener the app passed", async () => {
    const user = userEvent.setup();
    render(<Harness steps={ALL_DONE()} passOpener menuClosesOnPress />);
    await user.click(menuItem());
    expect(screen.queryByTestId("menu-item")).toBeNull(); // the item is gone
    await waitFor(() => expect(within(guideCard()).getByRole("heading", { name: "Setup guide" })).toHaveFocus());
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByTestId("menu-trigger")).toHaveFocus());
  });

  it("a passed opener wins over the remembered element", async () => {
    const user = userEvent.setup();
    render(<Harness steps={ALL_DONE()} passOpener />);
    await user.click(menuItem());
    await user.click(within(guideCard()).getByRole("button", { name: "Close the setup guide" }));
    await waitFor(() => expect(screen.getByTestId("menu-trigger")).toHaveFocus());
  });

  it("a menu that closes with no opener passed: focus goes to the last thing focused outside the guide that is still on the page", async () => {
    const user = userEvent.setup();
    render(<Harness steps={ALL_DONE()} menuClosesOnPress />);
    await user.click(screen.getByTestId("menu-trigger")); // closes the menu (it starts open) ...
    await user.click(screen.getByTestId("menu-trigger")); // ... and opens it again, trigger focused
    await user.click(menuItem()); // pressing the item unmounts it
    await waitFor(() => expect(within(guideCard()).getByRole("heading", { name: "Setup guide" })).toHaveFocus());
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByTestId("menu-trigger")).toHaveFocus());
  });

  it("every control in the guide is at least 44 px (the shared styles say so for the new ones too)", async () => {
    const user = userEvent.setup();
    render(<Harness steps={ALL_DONE()} />);
    await user.click(menuItem());
    const css = document.querySelector("[data-setup-guide-root] style")?.textContent ?? "";
    // .sg-btn (Minimize), .sg-x (the X that closes a finished guide, Q317) and .sg-step (each link row) carry a 44 px floor.
    const allCss = Array.from(document.querySelectorAll("[data-setup-guide-root] style")).map((s) => s.textContent ?? "").join("");
    expect(css).toMatch(/\.sg-btn\{[^}]*min-height:44px[^}]*min-width:44px/);
    expect(allCss).toMatch(/\.sg-x\{[^}]*min-width:44px;min-height:44px/);
    expect(css).toMatch(/\.sg-step\{[^}]*min-height:44px/);
    const links = within(guideCard()).getAllByRole("link");
    for (const a of links) expect(a).toHaveClass("sg-step");
    expect(within(guideCard()).getByRole("button", { name: "Minimize" })).toHaveClass("sg-btn");
    expect(within(guideCard()).getByRole("button", { name: "Close the setup guide" })).toHaveClass("sg-x");
  });

  it("the reopened list says done in words, not colour alone, and marks the current step", async () => {
    const user = userEvent.setup();
    render(<Harness steps={steps3(true, false, false)} initial={{ started: true, currentStepId: "lenders" }} />);
    await user.click(menuItem());
    const rows = within(within(guideCard()).getByRole("list", { name: "Setup steps" })).getAllByRole("listitem");
    expect(within(rows[0]).getByText("Done")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Not done")).toBeInTheDocument();
    expect(within(rows[1]).getByRole("link", { name: /Title lenders/ })).toHaveAttribute("aria-current", "step");
  });
});

describe("D-25 cleanup", () => {
  it("unmounting while reopened leaves nothing behind (no focus listener, no pending frame error)", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Harness steps={ALL_DONE()} />);
    await user.click(menuItem());
    unmount();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 40));
    });
    expect(noGuide()).toBeNull();
  });
});
