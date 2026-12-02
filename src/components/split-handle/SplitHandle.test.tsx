import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SplitHandle, type SplitHandleProps } from "./SplitHandle";
import { clampSplitValue, resolveSplitBounds, SPLIT_HANDLE_DEFAULTS } from "../../lib/split-handle";

/**
 * S-33 (prompt 2701): the shared split handle for two-column builders, matching PathfinderPro's signature
 * ColumnSeparator (b67f802d): drag, arrow keys, double-click reset, minimums on each side, hidden when stacked.
 */

/** jsdom has no PointerEvent: without one, fireEvent drops pointerId and pointerType. A minimal stand-in for the tests. */
if (typeof window.PointerEvent === "undefined") {
  class PointerEventStandIn extends MouseEvent {
    pointerId: number;
    pointerType: string;
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 0;
      this.pointerType = init.pointerType ?? "";
    }
  }
  Object.defineProperty(window, "PointerEvent", { configurable: true, writable: true, value: PointerEventStandIn });
}

const ROW = { left: 100, width: 1000 };

function setMedia(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query.includes("max-width") ? matches : false,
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

type HarnessProps = Partial<Omit<SplitHandleProps, "value" | "onChange" | "rowRef">> & {
  initial?: number;
  onValue?: (v: number) => void;
};

/** An app: a row with two columns and the handle, owning the value. */
function Harness({ initial = 58, onValue, "aria-label": label = "Resize the settings and the preview", ...rest }: HarnessProps) {
  const [value, setValue] = React.useState(initial);
  const rowRef = React.useRef<HTMLDivElement | null>(null);
  const setRow = React.useCallback((el: HTMLDivElement | null) => {
    rowRef.current = el;
    if (el) {
      el.getBoundingClientRect = () =>
        ({ left: ROW.left, width: ROW.width, top: 0, height: 400, right: ROW.left + ROW.width, bottom: 400, x: ROW.left, y: 0, toJSON: () => ({}) }) as DOMRect;
    }
  }, []);
  return (
    <div ref={setRow} data-testid="row" style={{ display: "flex" }}>
      <section id="settings" style={{ flexBasis: `${value}%` }}>
        settings
      </section>
      <SplitHandle
        value={value}
        onChange={(v) => {
          onValue?.(v);
          setValue(v);
        }}
        rowRef={rowRef}
        aria-label={label}
        controls="settings"
        {...rest}
      />
      <aside style={{ flex: 1 }}>preview</aside>
    </div>
  );
}

const handle = () => screen.getByRole("separator");

/** A pointer at `pct` % of the row. */
const at = (pct: number) => ROW.left + (ROW.width * pct) / 100;

function drag(el: HTMLElement, toPct: number, pointerId = 1) {
  fireEvent.pointerDown(el, { pointerId, button: 0, pointerType: "mouse", clientX: at(58) });
  fireEvent.pointerMove(window, { pointerId, clientX: at(toPct) });
  fireEvent.pointerUp(window, { pointerId, clientX: at(toPct) });
}

afterEach(() => {
  cleanup();
  // @ts-expect-error jsdom has no matchMedia; tests add one
  delete window.matchMedia;
  vi.restoreAllMocks();
});

describe("S-33 — a WAI-ARIA window splitter", () => {
  it("role separator, vertical, with the app's label, value, min, max and controls; focusable", () => {
    render(<Harness />);
    const h = handle();
    expect(h).toHaveAttribute("aria-orientation", "vertical");
    expect(h).toHaveAccessibleName("Resize the settings and the preview");
    expect(h).toHaveAttribute("aria-valuenow", "58");
    expect(h).toHaveAttribute("aria-valuemin", "35");
    expect(h).toHaveAttribute("aria-valuemax", "75");
    expect(h).toHaveAttribute("aria-controls", "settings");
    expect(h).toHaveAttribute("tabindex", "0");
  });

  it("the app's own bounds show in the aria values", () => {
    render(<Harness min={30} max={70} initial={50} />);
    expect(handle()).toHaveAttribute("aria-valuemin", "30");
    expect(handle()).toHaveAttribute("aria-valuemax", "70");
    expect(handle()).toHaveAttribute("aria-valuenow", "50");
  });

  it("a 44 px grab area (24 px of the row) and the grip is hidden from assistive tech", () => {
    render(<Harness />);
    const css = document.querySelector("style")?.textContent ?? "";
    expect(css).toMatch(/\.rui-split-handle\{[^}]*flex:0 0 44px;width:44px;min-width:44px;margin:0 -10px/);
    expect(handle().querySelector(".rui-split-handle__grip")).toHaveAttribute("aria-hidden", "true");
  });
});

describe("S-33 — drag", () => {
  it("dragging left and right moves the value with the pointer, and aria-valuenow follows", () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    drag(handle(), 45);
    expect(onValue).toHaveBeenLastCalledWith(45);
    expect(handle()).toHaveAttribute("aria-valuenow", "45");
    drag(handle(), 70);
    expect(onValue).toHaveBeenLastCalledWith(70);
    expect(handle()).toHaveAttribute("aria-valuenow", "70");
  });

  it("each side keeps its minimum: a drag past either end stops at min / max", () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    drag(handle(), 5);
    expect(onValue).toHaveBeenLastCalledWith(35);
    expect(handle()).toHaveAttribute("aria-valuenow", "35");
    drag(handle(), 99);
    expect(onValue).toHaveBeenLastCalledWith(75);
    expect(handle()).toHaveAttribute("aria-valuenow", "75");
  });

  it("the app's minimums hold too", () => {
    const onValue = vi.fn();
    render(<Harness min={40} max={60} initial={50} onValue={onValue} />);
    drag(handle(), 10);
    expect(onValue).toHaveBeenLastCalledWith(40);
    drag(handle(), 90);
    expect(onValue).toHaveBeenLastCalledWith(60);
  });

  it("a touch drag works the same way", () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    fireEvent.pointerDown(handle(), { pointerId: 7, pointerType: "touch", clientX: at(58) });
    fireEvent.pointerMove(window, { pointerId: 7, pointerType: "touch", clientX: at(40) });
    fireEvent.pointerUp(window, { pointerId: 7, pointerType: "touch" });
    expect(onValue).toHaveBeenLastCalledWith(40);
  });

  it("moves after the pointer is released do nothing; another pointer's moves are ignored", () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, pointerType: "mouse", clientX: at(58) });
    fireEvent.pointerMove(window, { pointerId: 2, clientX: at(40) });
    expect(onValue).not.toHaveBeenCalled();
    fireEvent.pointerUp(window, { pointerId: 1 });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: at(40) });
    expect(onValue).not.toHaveBeenCalled();
  });

  it("a right-click does not start a drag", () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 2, pointerType: "mouse", clientX: at(58) });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: at(40) });
    expect(onValue).not.toHaveBeenCalled();
  });

  it("unmounted mid-drag: the window listeners are gone and later moves do nothing", () => {
    const onValue = vi.fn();
    const removed = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<Harness onValue={onValue} />);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, pointerType: "mouse", clientX: at(58) });
    unmount();
    const types = removed.mock.calls.map((c) => c[0]);
    expect(types).toEqual(expect.arrayContaining(["pointermove", "pointerup", "pointercancel"]));
    fireEvent.pointerMove(window, { pointerId: 1, clientX: at(40) });
    expect(onValue).not.toHaveBeenCalled();
  });

  it("the pointer is captured on press and released when the drag ends", () => {
    render(<Harness />);
    const h = handle();
    const captured = new Set<number>();
    const set = vi.fn((id: number) => captured.add(id));
    const release = vi.fn((id: number) => captured.delete(id));
    Object.assign(h, { setPointerCapture: set, releasePointerCapture: release, hasPointerCapture: (id: number) => captured.has(id) });
    fireEvent.pointerDown(h, { pointerId: 3, button: 0, pointerType: "mouse", clientX: at(58) });
    expect(set).toHaveBeenCalledWith(3);
    fireEvent.pointerUp(window, { pointerId: 3 });
    expect(release).toHaveBeenCalledWith(3);
  });
});

describe("S-33 — keyboard and double-click", () => {
  it("arrow keys move it by the step, Home / End go to the limits, aria-valuenow follows", () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    const h = handle();
    h.focus();
    fireEvent.keyDown(h, { key: "ArrowLeft" });
    expect(onValue).toHaveBeenLastCalledWith(56);
    expect(h).toHaveAttribute("aria-valuenow", "56");
    fireEvent.keyDown(h, { key: "ArrowRight" });
    fireEvent.keyDown(h, { key: "ArrowRight" });
    expect(onValue).toHaveBeenLastCalledWith(60);
    fireEvent.keyDown(h, { key: "Home" });
    expect(onValue).toHaveBeenLastCalledWith(35);
    fireEvent.keyDown(h, { key: "End" });
    expect(onValue).toHaveBeenLastCalledWith(75);
    fireEvent.keyDown(h, { key: "ArrowRight" });
    expect(h).toHaveAttribute("aria-valuenow", "75");
  });

  it("the app's step is used", () => {
    const onValue = vi.fn();
    render(<Harness step={5} initial={50} onValue={onValue} />);
    fireEvent.keyDown(handle(), { key: "ArrowRight" });
    expect(onValue).toHaveBeenLastCalledWith(55);
  });

  it("other keys are left alone (Tab still moves focus)", () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    const ev = fireEvent.keyDown(handle(), { key: "Tab" });
    expect(ev).toBe(true); // not prevented
    expect(onValue).not.toHaveBeenCalled();
  });

  it("double-click resets to the app's default", () => {
    const onValue = vi.fn();
    render(<Harness initial={70} defaultValue={50} onValue={onValue} />);
    fireEvent.doubleClick(handle());
    expect(onValue).toHaveBeenLastCalledWith(50);
    expect(handle()).toHaveAttribute("aria-valuenow", "50");
  });

  it("double-click with no default given resets to 58", () => {
    const onValue = vi.fn();
    render(<Harness initial={40} onValue={onValue} />);
    fireEvent.doubleClick(handle());
    expect(onValue).toHaveBeenLastCalledWith(58);
  });
});

describe("S-33 — hidden when the builder is stacked", () => {
  it("below the breakpoint (default 860 px): hidden, and a CSS rule hides it from the first paint", () => {
    setMedia(true);
    render(<Harness />);
    const h = screen.getByRole("separator", { hidden: true });
    expect(h).toHaveAttribute("hidden");
    const css = document.querySelector("style")?.textContent ?? "";
    expect(css).toContain("@media (max-width: 859.98px){.rui-split-");
  });

  it("at or above the breakpoint: shown", () => {
    setMedia(false);
    render(<Harness />);
    expect(handle()).not.toHaveAttribute("hidden");
  });

  it("the app's breakpoint is used; 0 means the handle never hides itself", () => {
    setMedia(true);
    const { unmount } = render(<Harness stackBelow={1024} />);
    expect(document.querySelector("style")?.textContent ?? "").toContain("@media (max-width: 1023.98px)");
    unmount();
    render(<Harness stackBelow={0} />);
    expect(handle()).not.toHaveAttribute("hidden");
    expect(document.querySelector("style")?.textContent ?? "").not.toContain("@media (max-width");
  });
});

describe("S-33 — the pure bounds (root entry)", () => {
  it("defaults are the signature's readable limits", () => {
    expect(SPLIT_HANDLE_DEFAULTS).toEqual({ min: 35, max: 75, step: 2, defaultValue: 58 });
    expect(resolveSplitBounds()).toEqual({ min: 35, max: 75, step: 2, defaultValue: 58 });
  });

  it("bad input never throws: non-finite → default, swapped min/max, step ≤ 0 → 2, default held inside", () => {
    expect(resolveSplitBounds({ min: Number.NaN, max: Infinity })).toEqual({ min: 35, max: 75, step: 2, defaultValue: 58 });
    expect(resolveSplitBounds({ min: 80, max: 20 })).toEqual({ min: 20, max: 80, step: 2, defaultValue: 58 });
    expect(resolveSplitBounds({ step: 0 }).step).toBe(2);
    expect(resolveSplitBounds({ step: -3 }).step).toBe(2);
    expect(resolveSplitBounds({ min: 60, max: 70 }).defaultValue).toBe(60);
    expect(resolveSplitBounds({ min: -10, max: 140 })).toMatchObject({ min: 0, max: 100 });
  });

  it("clampSplitValue holds a value inside, and a missing one is the default", () => {
    expect(clampSplitValue(10)).toBe(35);
    expect(clampSplitValue(90)).toBe(75);
    expect(clampSplitValue(50)).toBe(50);
    expect(clampSplitValue(Number.NaN)).toBe(58);
    expect(clampSplitValue("62")).toBe(58);
    expect(clampSplitValue(undefined, { defaultValue: 40 })).toBe(40);
  });

  it("a NaN value from the app renders the default, never NaN", () => {
    render(<Harness initial={Number.NaN} />);
    expect(handle()).toHaveAttribute("aria-valuenow", "58");
  });
});

describe("S-33 — re-renders mid-drag", () => {
  it("a drag keeps working across the app's re-renders", () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, pointerType: "mouse", clientX: at(58) });
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: at(50) });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: at(44) });
    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(onValue.mock.calls.map((c) => c[0])).toEqual([50, 44]);
  });
});
