import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DashboardShell, type DashboardNavItem } from "./DashboardShell";

afterEach(() => cleanup());

// Home Insight setup guide U0: a nav item can carry a `guideKey`, rendered as `data-guide="<key>"` on the clickable
// element (the guide finds its targets by that attribute). Absent, nothing is rendered: the markup is origin/main's.
// The phone "Open menu" button always carries `data-guide="menu"`.

const icon = <svg data-testid="icon" />;
const noop = () => {};

function shell(items: DashboardNavItem[]) {
  return render(
    <DashboardShell
      logo={<span>Logo</span>}
      appTitle="App"
      appSubtitle="Sub"
      agentName="Jane Doe"
      agentInitials="JD"
      navGroups={[{ label: "Main", items }]}
      activeNavLabel="Leads"
    />,
  );
}

/** One of each shape the renderers draw: link, button (no href), locked, and a variant (action) item. */
const PLAIN_ITEMS: DashboardNavItem[] = [
  { icon, label: "Leads", href: "/leads" },
  { icon, label: "Team", href: "/team", ariaLabel: "Team page" },
  { icon, label: "Help", onClick: noop },
  { icon, label: "Pools", href: "/pools", locked: true, lockedLabel: "Part of full Brand", onLockedClick: noop },
  { icon, label: "Sign out", variant: "danger" },
];

const KEYED_ITEMS: DashboardNavItem[] = [
  { icon, label: "Leads", href: "/leads", guideKey: "nav:leads" },
  { icon, label: "Team", href: "/team", ariaLabel: "Team page", guideKey: "nav:team" },
  { icon, label: "Help", onClick: noop, guideKey: "nav:help" },
  { icon, label: "Pools", href: "/pools", locked: true, lockedLabel: "Part of full Brand", onLockedClick: noop, guideKey: "nav:pools" },
  { icon, label: "Sign out", variant: "danger", guideKey: "nav:sign-out" },
];

/** The page's markup with the one attribute this unit adds to the phone menu button taken out, so a no-key render
 *  compares byte for byte with origin/main's. */
function bodyWithoutMenuMark(): string {
  return document.body.innerHTML.replace(' data-guide="menu"', "");
}

function openMobilePanel() {
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
}

describe("DashboardShell guideKey — nothing rendered when absent (markup is origin/main's)", () => {
  it("the collapsed rail, no guideKey: byte for byte as on origin/main", async () => {
    shell(PLAIN_ITEMS);
    await expect(bodyWithoutMenuMark()).toMatchFileSnapshot("./__golden__/rail-collapsed-no-guide-key.html");
  });

  it("the hovered (expanded) rail, no guideKey: byte for byte as on origin/main", async () => {
    const { container } = shell(PLAIN_ITEMS);
    const rail = container.querySelector(".hidden.md\\:flex") as HTMLElement;
    expect(rail).not.toBeNull();
    fireEvent.mouseEnter(rail);
    await expect(bodyWithoutMenuMark()).toMatchFileSnapshot("./__golden__/rail-hovered-no-guide-key.html");
  });

  it("the phone panel, no guideKey: byte for byte as on origin/main", async () => {
    shell(PLAIN_ITEMS);
    openMobilePanel();
    await expect(bodyWithoutMenuMark()).toMatchFileSnapshot("./__golden__/mobile-panel-no-guide-key.html");
  });

  it("an empty guideKey is no key: no attribute at all", () => {
    shell([{ icon, label: "Leads", href: "/leads", guideKey: "" }]);
    expect(document.querySelectorAll("[data-guide]")).toHaveLength(1); // only the phone menu button
    expect(document.querySelector('[data-guide=""]')).toBeNull();
  });
});

describe("DashboardShell guideKey — rendered on the clickable element", () => {
  it("the collapsed rail keeps the key on a link, a button, a locked item and a variant item", () => {
    const { container } = shell(KEYED_ITEMS);
    const rail = container.querySelector(".hidden.md\\:flex") as HTMLElement;
    const link = rail.querySelector('[data-guide="nav:leads"]') as HTMLElement;
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/leads");
    expect((rail.querySelector('[data-guide="nav:team"]') as HTMLElement).tagName).toBe("A");
    expect((rail.querySelector('[data-guide="nav:help"]') as HTMLElement).tagName).toBe("BUTTON");
    const locked = rail.querySelector('[data-guide="nav:pools"]') as HTMLElement;
    expect(locked.tagName).toBe("BUTTON");
    expect(locked).toHaveAttribute("data-locked", "true");
    expect((rail.querySelector('[data-guide="nav:sign-out"]') as HTMLElement).tagName).toBe("BUTTON");
  });

  it("the hovered rail keeps the key too", () => {
    const { container } = shell(KEYED_ITEMS);
    const rail = container.querySelector(".hidden.md\\:flex") as HTMLElement;
    fireEvent.mouseEnter(rail);
    for (const key of ["nav:leads", "nav:team", "nav:help", "nav:pools", "nav:sign-out"]) {
      expect(rail.querySelectorAll(`[data-guide="${key}"]`)).toHaveLength(1);
    }
  });

  it("the phone panel carries the key on all four shapes (link, button, locked, variant)", () => {
    shell(KEYED_ITEMS);
    openMobilePanel();
    for (const key of ["nav:leads", "nav:team", "nav:help", "nav:pools", "nav:sign-out"]) {
      // one in the desktop rail, one in the phone panel
      expect(document.querySelectorAll(`[data-guide="${key}"]`)).toHaveLength(2);
    }
    const panelLocked = Array.from(document.querySelectorAll('[data-guide="nav:pools"]')).find(
      (el) => !el.closest(".hidden.md\\:flex"),
    ) as HTMLElement;
    expect(panelLocked).toHaveAttribute("data-locked", "true");
  });

  it("the key sits on the element a click lands on, never on a wrapper (the guide pulses what it finds)", () => {
    shell([{ icon, label: "Leads", href: "/leads", guideKey: "nav:leads" }]);
    const el = document.querySelector('[data-guide="nav:leads"]') as HTMLElement;
    expect(["A", "BUTTON"]).toContain(el.tagName);
    expect(el).toHaveAttribute("aria-label", "Leads");
  });

  it("only the keyed items get the attribute", () => {
    shell([
      { icon, label: "Leads", href: "/leads", guideKey: "nav:leads" },
      { icon, label: "Team", href: "/team" },
    ]);
    expect(document.querySelectorAll('[data-guide^="nav:"]')).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Team" })).not.toHaveAttribute("data-guide");
  });
});

describe("DashboardShell — the phone menu button mark", () => {
  it('the "Open menu" button carries data-guide="menu" and keeps its name and size', () => {
    shell(PLAIN_ITEMS);
    const btn = screen.getByRole("button", { name: "Open menu" });
    expect(btn).toHaveAttribute("data-guide", "menu");
    expect(btn.className).toContain("min-h-[44px]");
    expect(btn.className).toContain("min-w-[44px]");
    expect(document.querySelectorAll('[data-guide="menu"]')).toHaveLength(1);
  });
});
