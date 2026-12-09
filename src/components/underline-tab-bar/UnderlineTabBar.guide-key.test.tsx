import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { UnderlineTabBar, type UnderlineTab } from "./UnderlineTabBar";

afterEach(() => cleanup());

// Home Insight setup guide U0: a tab can carry a `guideKey`, rendered as `data-guide="<key>"` on the clickable
// element. Absent, nothing is rendered and the markup is origin/main's.

const noop = () => {};
const icon = <svg data-testid="tab-icon" />;

/** One of each shape the bar draws: link, button, locked, with and without icon and count. */
const PLAIN_TABS: UnderlineTab[] = [
  { id: "all", label: "All Leads", href: "/leads?tab=all", icon, count: 3 },
  { id: "invites", label: "Invites", href: "/leads?tab=invites", replace: true },
  { id: "notes", label: "Notes" },
  { id: "pools", label: "Pools", href: "/leads?tab=pools", locked: true, lockedLabel: "Part of full Brand", onLockedClick: noop },
  { id: "off", label: "Off", href: "/leads?tab=off", disabled: true },
];

const KEYED_TABS: UnderlineTab[] = [
  { ...PLAIN_TABS[0], guideKey: "tab:leads-all" },
  { ...PLAIN_TABS[1], guideKey: "tab:leads-invites" },
  { ...PLAIN_TABS[2], guideKey: "tab:leads-notes" },
  { ...PLAIN_TABS[3], guideKey: "tab:leads-pools" },
  { ...PLAIN_TABS[4], guideKey: "tab:leads-off" },
];

describe("UnderlineTabBar guideKey — nothing rendered when absent (markup is origin/main's)", () => {
  it("a bar with a link tab, a button tab, a locked tab and a disabled tab, no guideKey: byte for byte as on origin/main", async () => {
    const { container } = render(<UnderlineTabBar tabs={PLAIN_TABS} activeTab="all" ariaLabel="Leads" />);
    await expect(container.innerHTML).toMatchFileSnapshot("./__golden__/bar-no-guide-key.html");
  });

  it("the same bar with another active tab: byte for byte as on origin/main", async () => {
    const { container } = render(<UnderlineTabBar tabs={PLAIN_TABS} activeTab="notes" ariaLabel="Leads" />);
    await expect(container.innerHTML).toMatchFileSnapshot("./__golden__/bar-notes-active-no-guide-key.html");
  });

  it("an empty guideKey is no key: no attribute at all", () => {
    const { container } = render(
      <UnderlineTabBar tabs={[{ id: "all", label: "All", href: "/x", guideKey: "" }]} activeTab="all" ariaLabel="Leads" />,
    );
    expect(container.querySelector("[data-guide]")).toBeNull();
  });
});

describe("UnderlineTabBar guideKey — rendered on the clickable element", () => {
  it("a link tab, a button tab, a locked tab and a disabled tab each carry their key on the role=tab element", () => {
    render(<UnderlineTabBar tabs={KEYED_TABS} activeTab="all" ariaLabel="Leads" />);
    const byKey = (key: string) => document.querySelector(`[data-guide="${key}"]`) as HTMLElement;
    expect(byKey("tab:leads-all").tagName).toBe("A");
    expect(byKey("tab:leads-all")).toHaveAttribute("role", "tab");
    expect(byKey("tab:leads-invites").tagName).toBe("A");
    expect(byKey("tab:leads-notes").tagName).toBe("BUTTON");
    expect(byKey("tab:leads-notes")).toHaveAttribute("role", "tab");
    const locked = byKey("tab:leads-pools");
    expect(locked.tagName).toBe("BUTTON");
    expect(locked).toHaveAttribute("data-locked", "true");
    expect(locked).toHaveAttribute("role", "tab");
    // A disabled tab with an href renders as a button; it keeps its key.
    expect(byKey("tab:leads-off")).toHaveAttribute("role", "tab");
    expect(document.querySelectorAll("[data-guide]")).toHaveLength(5);
  });

  it("only the keyed tabs get the attribute", () => {
    render(
      <UnderlineTabBar
        tabs={[
          { id: "a", label: "A", href: "/a", guideKey: "tab:a" },
          { id: "b", label: "B", href: "/b" },
        ]}
        activeTab="a"
        ariaLabel="x"
      />,
    );
    expect(document.querySelectorAll("[data-guide]")).toHaveLength(1);
    expect(screen.getByRole("tab", { name: "B" })).not.toHaveAttribute("data-guide");
  });
});
