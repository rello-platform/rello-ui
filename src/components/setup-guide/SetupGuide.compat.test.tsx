import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SetupGuide, SetupGuideLayout } from "./SetupGuide";
import { SETUP_GUIDE_STATE_INITIAL, type SetupDone, type SetupGuideState, type SetupGuideStep } from "../../lib/setup-guide";

/**
 * D-25 (prompt 2626) ruling 4: a caller that passes none of the new props (`onClose`, `open`, `onOpenChange`,
 * `openerRef`, `reopenedExit`) gets the same page it got before, byte for byte, in every state that is not
 * "every step done". The snapshots in `__snapshots__/` were written from the code as it stood BEFORE the change
 * (origin/main ee47272) and are never regenerated for this change: a diff here is a changed render.
 *
 * Generated ids (`useId`) depend on how many components rendered earlier in the run, so each is renamed to
 * `ID1`, `ID2`, … in order of first appearance. Which element points at which id is still checked.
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

function steps3(license: SetupDone, lenders: SetupDone, widget: SetupDone): SetupGuideStep[] {
  return [mkStep("license", true, license, { missing: ["personal NMLS"] }), mkStep("lenders", true, lenders), mkStep("widget", false, widget)];
}

function setMedia(phone: boolean) {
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

function Mount({ steps, initial, layout }: { steps: SetupGuideStep[]; initial?: Partial<SetupGuideState>; layout?: boolean }) {
  const [state, setState] = React.useState<SetupGuideState>({ ...SETUP_GUIDE_STATE_INITIAL, later: [], ...initial });
  const guide = (
    <SetupGuide steps={steps} state={state} onStateChange={setState} onNavigate={() => undefined} planLabel="Rates package" firstName="Jordan" />
  );
  return layout ? (
    <SetupGuideLayout guide={guide}>
      <main>page content</main>
    </SetupGuideLayout>
  ) : (
    guide
  );
}

/** The whole page, with generated ids renamed in order of first appearance. */
function pageHtml(): string {
  const map = new Map<string, string>();
  return document.body.innerHTML.replace(/(?:_r_[0-9a-z]+_|«r[0-9a-z]+»|:r[0-9a-z]+:)/g, (id) => {
    if (!map.has(id)) map.set(id, `ID${map.size + 1}`);
    return map.get(id) as string;
  });
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  cleanup();
  // @ts-expect-error jsdom has no matchMedia; tests add one
  delete window.matchMedia;
  vi.restoreAllMocks();
});

describe("SetupGuide — a caller that passes none of the new props renders as before (D-25 ruling 4)", () => {
  it("welcome (not started), floating card", () => {
    render(<Mount steps={steps3(true, false, false)} />);
    expect(pageHtml()).toMatchSnapshot();
  });

  it("mid-step: a required step is open, floating card", () => {
    render(<Mount steps={steps3(true, false, false)} initial={{ started: true, currentStepId: "lenders" }} />);
    expect(pageHtml()).toMatchSnapshot();
  });

  it("mid-step, docked beside the page inside <SetupGuideLayout>", () => {
    render(<Mount steps={steps3(true, false, false)} initial={{ started: true, currentStepId: "lenders" }} layout />);
    expect(pageHtml()).toMatchSnapshot();
  });

  it("required steps done, an optional one put off: the 'required steps are done' card (not every step done)", () => {
    render(<Mount steps={steps3(true, true, false)} initial={{ started: true, currentStepId: null, later: ["widget"] }} />);
    expect(pageHtml()).toMatchSnapshot();
  });

  it("a step the app couldn't check (not done), with Retry", () => {
    render(<Mount steps={steps3(true, "unknown", false)} initial={{ started: true, currentStepId: "lenders" }} />);
    expect(pageHtml()).toMatchSnapshot();
  });

  it("minimized: the corner button", () => {
    render(<Mount steps={steps3(true, false, false)} initial={{ started: true, currentStepId: "lenders", minimized: true }} />);
    expect(pageHtml()).toMatchSnapshot();
  });

  it("phone: the bottom card, steps hidden", () => {
    setMedia(true);
    render(<Mount steps={steps3(true, false, false)} initial={{ started: true, currentStepId: "lenders" }} />);
    expect(pageHtml()).toMatchSnapshot();
  });
});
