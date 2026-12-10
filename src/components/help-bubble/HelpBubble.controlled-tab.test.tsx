import * as React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HelpBubble, type HelpBubbleProps, type HelpBubbleTabApi } from "./HelpBubble";
import { forgetSendIntentMemory } from "./send-intent";
import { HELP_BUBBLE_COMPOSER_TAB_ID } from "../../lib/help-bubble";

/*
 * v2.64.0 (HELP PAGES P-5, SPEC-HELP-CENTER-PLATFORM §4.5): an optional, controlled active tab.
 *   - `activeTab` given: the bubble shows that tab; a tab click, an arrow press, `api.selectTab` and `api.openComposer`
 *     call `onActiveTabChange(id)` and switch nothing on their own. An id no tab has shows the composer's tab and a
 *     console.warn names it.
 *   - `activeTab` omitted: the bubble keeps its own tab exactly as in v2.63.0 (every earlier HelpBubble test file is
 *     unchanged); `onActiveTabChange`, if given, is told of each change, as `onOpenChange` is told of open changes.
 * Why: the Help Center's "Still stuck? Message us" button sits on the page, outside the bubble, and must open the
 * bubble on a tab with no tab `api` in hand (FACTS-PLATFORM-HELP §2b).
 */

const COMPOSER = HELP_BUBBLE_COMPOSER_TAB_ID;
const launcher = () => screen.getByRole("button", { name: /^Open help and support/ });
const dialog = () => screen.getByRole("dialog");
const tab = (name: string) => screen.getByRole("tab", { name });
const selectedTab = () =>
  within(screen.getByRole("tablist")).getAllByRole("tab").find((t) => t.getAttribute("aria-selected") === "true");
const box = () => screen.getByRole("textbox", { name: "Your message" }) as HTMLTextAreaElement;

/** Help (buttons that use the tab api) and News, with the composer's tab last, as R-6 lays the bubble out. */
function appTabs(seen?: { api?: HelpBubbleTabApi }): NonNullable<HelpBubbleProps["tabs"]> {
  return [
    {
      id: "help",
      label: "Help",
      render: (api) => {
        if (seen) seen.api = api;
        return (
          <div>
            <p>Help body</p>
            <button type="button" onClick={() => api.selectTab("news")}>
              Go to news
            </button>
            <button type="button" onClick={() => api.selectTab("nope")}>
              Nowhere
            </button>
            <button type="button" onClick={() => api.openComposer("I read 'Rates' and still need help: ")}>
              Still need help? Message us
            </button>
          </div>
        );
      },
    },
    { id: "news", label: "News", render: () => <p>News body</p> },
  ];
}

function bubble(props: Partial<HelpBubbleProps>) {
  return (
    <HelpBubble
      appSlug="rello"
      userId="user-1"
      userEmail="jo@example.com"
      send={vi.fn()}
      tabs={appTabs()}
      composerTabPosition="last"
      {...props}
    />
  );
}

beforeEach(() => {
  window.localStorage.clear();
  forgetSendIntentMemory();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("controlled: activeTab given", () => {
  it("shows the tab activeTab names (over initialTab), selected, with its body", () => {
    render(bubble({ activeTab: "news", initialTab: "help", onActiveTabChange: vi.fn() }));
    fireEvent.click(launcher());
    expect(selectedTab()?.textContent).toBe("News");
    expect(within(dialog()).getByText("News body")).toBeInTheDocument();
    expect(within(dialog()).queryByText("Help body")).toBeNull();
  });

  it("a new activeTab from the app shows that tab, the composer's included", () => {
    const { rerender } = render(bubble({ activeTab: "help", onActiveTabChange: vi.fn() }));
    fireEvent.click(launcher());
    expect(selectedTab()?.textContent).toBe("Help");
    rerender(bubble({ activeTab: "news", onActiveTabChange: vi.fn() }));
    expect(selectedTab()?.textContent).toBe("News");
    rerender(bubble({ activeTab: COMPOSER, onActiveTabChange: vi.fn() }));
    expect(selectedTab()?.textContent).toBe("Messages");
    expect(box()).toBeInTheDocument();
  });

  it("a tab click calls onActiveTabChange with that tab's id and does not switch on its own", () => {
    const onActiveTabChange = vi.fn();
    render(bubble({ activeTab: "help", onActiveTabChange }));
    fireEvent.click(launcher());
    fireEvent.click(tab("News"));
    expect(onActiveTabChange).toHaveBeenCalledTimes(1);
    expect(onActiveTabChange).toHaveBeenCalledWith("news");
    expect(selectedTab()?.textContent).toBe("Help");
    expect(within(dialog()).getByText("Help body")).toBeInTheDocument();
    expect(within(dialog()).queryByText("News body")).toBeNull();
    fireEvent.click(tab("Messages"));
    expect(onActiveTabChange).toHaveBeenLastCalledWith(COMPOSER);
    expect(selectedTab()?.textContent).toBe("Help");
  });

  it("an arrow press calls onActiveTabChange with the next tab's id (wrapping) and does not switch on its own", () => {
    const onActiveTabChange = vi.fn();
    render(bubble({ activeTab: "help", onActiveTabChange }));
    fireEvent.click(launcher());
    fireEvent.keyDown(selectedTab()!, { key: "ArrowRight" });
    expect(onActiveTabChange).toHaveBeenLastCalledWith("news");
    expect(selectedTab()?.textContent).toBe("Help");
    fireEvent.keyDown(selectedTab()!, { key: "ArrowLeft" });
    expect(onActiveTabChange).toHaveBeenLastCalledWith(COMPOSER);
    expect(selectedTab()?.textContent).toBe("Help");
    expect(onActiveTabChange).toHaveBeenCalledTimes(2);
  });

  it("api.selectTab calls onActiveTabChange without switching; an id no tab has warns and calls nothing", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const onActiveTabChange = vi.fn();
    render(bubble({ activeTab: "help", onActiveTabChange }));
    fireEvent.click(launcher());
    fireEvent.click(screen.getByRole("button", { name: "Go to news" }));
    expect(onActiveTabChange).toHaveBeenCalledWith("news");
    expect(selectedTab()?.textContent).toBe("Help");
    fireEvent.click(screen.getByRole("button", { name: "Nowhere" }));
    expect(onActiveTabChange).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("selectTab"), { id: "nope" });
  });

  it("api.openComposer asks for the composer's tab and still fills an empty box, shown once the app switches", () => {
    const onActiveTabChange = vi.fn();
    const { rerender } = render(bubble({ activeTab: "help", onActiveTabChange }));
    fireEvent.click(launcher());
    fireEvent.click(screen.getByRole("button", { name: "Still need help? Message us" }));
    expect(onActiveTabChange).toHaveBeenCalledWith(COMPOSER);
    expect(selectedTab()?.textContent).toBe("Help");
    rerender(bubble({ activeTab: COMPOSER, onActiveTabChange }));
    expect(box().value).toBe("I read 'Rates' and still need help: ");
  });

  it("an app that follows onActiveTabChange switches tabs as usual, focus moving with the arrows", () => {
    function App() {
      const [active, setActive] = React.useState("help");
      return bubble({ activeTab: active, onActiveTabChange: setActive });
    }
    render(<App />);
    fireEvent.click(launcher());
    fireEvent.click(tab("News"));
    expect(selectedTab()?.textContent).toBe("News");
    fireEvent.keyDown(selectedTab()!, { key: "ArrowRight" });
    expect(selectedTab()?.textContent).toBe("Messages");
    expect(document.activeElement?.textContent).toBe("Messages");
    fireEvent.click(tab("Help"));
    fireEvent.click(screen.getByRole("button", { name: "Go to news" }));
    expect(selectedTab()?.textContent).toBe("News");
  });

  it("the page opens the bubble on a tab with no api in hand (M1's 'Still stuck? Message us')", () => {
    function Page() {
      const [open, setOpen] = React.useState(false);
      const [active, setActive] = React.useState("help");
      return (
        <>
          <button
            type="button"
            onClick={() => {
              setActive(COMPOSER);
              setOpen(true);
            }}
          >
            Still stuck? Message us
          </button>
          {/* initialTab "news" would win if activeTab were ignored: the composer must come from activeTab alone. */}
          {bubble({ open, onOpenChange: setOpen, initialTab: "news", activeTab: active, onActiveTabChange: setActive })}
        </>
      );
    }
    render(<Page />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Still stuck? Message us" }));
    expect(selectedTab()?.textContent).toBe("Messages");
    expect(box()).toBeInTheDocument();
  });

  it("an id no tab has shows the composer's tab and console.warns that id, once per id", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { rerender } = render(bubble({ activeTab: "nope", onActiveTabChange: vi.fn() }));
    fireEvent.click(launcher());
    expect(selectedTab()?.textContent).toBe("Messages");
    expect(box()).toBeInTheDocument();
    const named = () => warn.mock.calls.filter((c) => String(c[0]).includes("activeTab") && (c[1] as { id?: unknown })?.id === "nope");
    expect(named()).toHaveLength(1);
    rerender(bubble({ activeTab: "nope", onActiveTabChange: vi.fn() }));
    expect(named()).toHaveLength(1);
    rerender(bubble({ activeTab: "", onActiveTabChange: vi.fn() }));
    expect(selectedTab()?.textContent).toBe("Messages");
    expect(warn.mock.calls.some((c) => String(c[0]).includes("activeTab") && (c[1] as { id?: unknown })?.id === "")).toBe(true);
  });

  // v2.65.0, HA-01 (HA-1 audit of v2.64.0; R-25): the auditor's two cases, by their names.
  it("warns once when an unknown id returns after a known id", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const named = () => warn.mock.calls.filter((c) => String(c[0]).includes("activeTab") && (c[1] as { id?: unknown })?.id === "missing");
    const { rerender } = render(bubble({ activeTab: "missing", onActiveTabChange: vi.fn() }));
    expect(named()).toHaveLength(1);
    rerender(bubble({ activeTab: "help", onActiveTabChange: vi.fn() }));
    rerender(bubble({ activeTab: "missing", onActiveTabChange: vi.fn() }));
    expect(named()).toHaveLength(1);
    // A different unknown id is still named, once.
    rerender(bubble({ activeTab: "other", onActiveTabChange: vi.fn() }));
    rerender(bubble({ activeTab: "other", onActiveTabChange: vi.fn() }));
    expect(warn.mock.calls.filter((c) => (c[1] as { id?: unknown })?.id === "other")).toHaveLength(1);
  });

  it("warns once in StrictMode for an unknown id", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(<React.StrictMode>{bubble({ activeTab: "missing", onActiveTabChange: vi.fn() })}</React.StrictMode>);
    fireEvent.click(launcher());
    expect(selectedTab()?.textContent).toBe("Messages");
    expect(warn.mock.calls.filter((c) => String(c[0]).includes("activeTab") && (c[1] as { id?: unknown })?.id === "missing")).toHaveLength(1);
  });

  it("an id that arrives with a later tabs list is shown once that tab exists", () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const late = [...appTabs(), { id: "faq", label: "FAQ", render: () => <p>FAQ body</p> }];
    const { rerender } = render(bubble({ activeTab: "faq", onActiveTabChange: vi.fn() }));
    fireEvent.click(launcher());
    expect(selectedTab()?.textContent).toBe("Messages");
    rerender(bubble({ tabs: late, activeTab: "faq", onActiveTabChange: vi.fn() }));
    expect(selectedTab()?.textContent).toBe("FAQ");
    expect(within(dialog()).getByText("FAQ body")).toBeInTheDocument();
  });

  it("activeTab without onActiveTabChange is read-only: a click switches nothing and nothing throws", () => {
    render(bubble({ activeTab: "help" }));
    fireEvent.click(launcher());
    fireEvent.click(tab("News"));
    expect(selectedTab()?.textContent).toBe("Help");
  });

  it("an onActiveTabChange that throws is caught and logged with the id; the bubble stays", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(
      bubble({
        activeTab: "help",
        onActiveTabChange: () => {
          throw new Error("app broke");
        },
      }),
    );
    fireEvent.click(launcher());
    fireEvent.click(tab("News"));
    expect(error).toHaveBeenCalledWith(expect.stringContaining("onActiveTabChange threw"), expect.objectContaining({ id: "news" }));
    expect(selectedTab()?.textContent).toBe("Help");
    expect(dialog()).toBeInTheDocument();
  });
});

describe("activeTab omitted: the bubble keeps its own tab, as in v2.63.0", () => {
  it("a click switches on its own; onActiveTabChange, if given, is told the id", () => {
    const onActiveTabChange = vi.fn();
    render(bubble({ initialTab: "help", onActiveTabChange }));
    fireEvent.click(launcher());
    fireEvent.click(tab("News"));
    expect(selectedTab()?.textContent).toBe("News");
    expect(onActiveTabChange).toHaveBeenCalledWith("news");
  });

  it("the api still switches on its own (selectTab, openComposer)", () => {
    const seen: { api?: HelpBubbleTabApi } = {};
    render(bubble({ tabs: appTabs(seen), initialTab: "help" }));
    fireEvent.click(launcher());
    act(() => seen.api!.selectTab("news"));
    expect(selectedTab()?.textContent).toBe("News");
    fireEvent.click(tab("Help"));
    fireEvent.click(screen.getByRole("button", { name: "Still need help? Message us" }));
    expect(selectedTab()?.textContent).toBe("Messages");
    expect(box().value).toBe("I read 'Rates' and still need help: ");
  });

  it("a non-string activeTab (null from an untyped caller) counts as omitted", () => {
    render(bubble({ activeTab: null as unknown as string, initialTab: "help" }));
    fireEvent.click(launcher());
    fireEvent.click(tab("News"));
    expect(selectedTab()?.textContent).toBe("News");
  });
});
