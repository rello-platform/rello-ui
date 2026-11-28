import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { UnderlineTabBar, type UnderlineTab } from "./UnderlineTabBar";

afterEach(() => cleanup());

// HA-60 (HOME INSIGHT AUDIT 1): the arrow-key skip past a locked or disabled
// tab must step in the direction of travel. Before the fix it always stepped
// forward, so ArrowLeft onto a locked tab bounced back to the current tab and
// End onto a locked last tab wrapped to the first tab.

type Flag = "locked" | "disabled";

/** Tabs t0..t(n-1); the listed indices carry `flag`. */
function makeTabs(n: number, flagged: number[], flag: Flag = "locked"): UnderlineTab[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `t${i}`,
    label: `Tab ${i}`,
    ...(flagged.includes(i) ? { [flag]: true } : {}),
  }));
}

/** Renders the bar with `activeTab`, presses `key` on the active tab, and
 *  returns the onChange mock. */
function press(tabs: UnderlineTab[], activeTab: string, key: string) {
  const onChange = vi.fn();
  render(
    <UnderlineTabBar tabs={tabs} activeTab={activeTab} onChange={onChange} ariaLabel="Tabs" />,
  );
  const label = tabs.find((t) => t.id === activeTab)!.label;
  fireEvent.keyDown(screen.getByRole("tab", { name: new RegExp(`^${label}`) }), { key });
  return onChange;
}

describe("UnderlineTabBar — keyboard skip follows the direction of travel (HA-60)", () => {
  it("(a) ArrowLeft from tab 2 with tab 1 locked lands on tab 0", () => {
    const onChange = press(makeTabs(4, [1]), "t2", "ArrowLeft");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("t0");
  });

  it("(b) ArrowLeft across two consecutive locked tabs lands on the next unlocked tab to the left", () => {
    const onChange = press(makeTabs(5, [2, 3]), "t4", "ArrowLeft");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("t1");
  });

  it("(c) ArrowLeft from tab 0 wraps left past a locked last tab to the last unlocked tab", () => {
    const onChange = press(makeTabs(4, [3]), "t0", "ArrowLeft");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("t2");
  });

  it("(d) End with the last tab locked lands on the last unlocked tab, not tab 0", () => {
    const onChange = press(makeTabs(4, [3]), "t1", "End");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("t2");
  });

  it("(d2) End with the last two tabs locked lands on the last unlocked tab", () => {
    const onChange = press(makeTabs(5, [3, 4]), "t0", "End");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("t2");
  });

  it("(e) ArrowLeft from tab 2 with tab 1 disabled lands on tab 0", () => {
    const onChange = press(makeTabs(4, [1], "disabled"), "t2", "ArrowLeft");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("t0");
  });

  it("(e2) End with the last tab disabled lands on the last enabled tab", () => {
    const onChange = press(makeTabs(4, [3], "disabled"), "t1", "End");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("t2");
  });

  // Controls: correct before the fix and after it.
  it("(f1) ArrowRight across a locked tab lands on the next unlocked tab", () => {
    const onChange = press(makeTabs(4, [1]), "t0", "ArrowRight");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("t2");
  });

  it("(f1b) ArrowRight from the last tab wraps right past a locked first tab", () => {
    const onChange = press(makeTabs(4, [0]), "t3", "ArrowRight");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("t1");
  });

  it("(f2) Home with tab 0 locked lands on the first unlocked tab", () => {
    const onChange = press(makeTabs(4, [0]), "t2", "Home");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("t1");
  });

  it("(f3) every tab locked or disabled: no key ever calls onChange", () => {
    const tabs: UnderlineTab[] = [
      { id: "t0", label: "Tab 0", locked: true },
      { id: "t1", label: "Tab 1", disabled: true },
      { id: "t2", label: "Tab 2", locked: true },
    ];
    for (const key of ["ArrowRight", "ArrowLeft", "Home", "End"]) {
      const onChange = press(tabs, "t0", key);
      expect(onChange, key).not.toHaveBeenCalled();
      cleanup();
    }
  });
});
