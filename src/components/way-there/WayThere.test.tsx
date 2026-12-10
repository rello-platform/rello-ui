import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WayThere } from "./WayThere";

/*
 * v2.66.0 (HELP PAGES P-7), the help side of the way there (R-19): after "Take me there", the target
 * `[data-guide="<key>"]` gets the Setup Guide's outline, note, fade and, when it is off-screen, the Setup Guide's own
 * scroll cue. A gentle pulse settles to a steady outline; none under prefers-reduced-motion. Nothing is blocked.
 * jsdom has no layout and no matchMedia: positions and the media query are stubbed, as in SetupGuide.test.tsx.
 */

let page: HTMLDivElement;

function addTarget(key: string): HTMLElement {
  const el = document.createElement("div");
  el.setAttribute("data-guide", key);
  el.textContent = key;
  page.appendChild(el);
  return el;
}

function rect(el: Element, top: number, height = 40, left = 10, width = 300) {
  (el as HTMLElement).getBoundingClientRect = () =>
    ({ top, bottom: top + height, left, right: left + width, width, height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;
}

function setMedia({ reduced = false }: { reduced?: boolean }) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query.includes("reduced-motion") ? reduced : false,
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

const ring = () => document.querySelector<HTMLElement>("[data-way-there-ring]");
const fade = () => document.querySelector<HTMLElement>("[data-way-there-fade]");
const sheet = () => document.querySelector("[data-way-there-root] style")?.textContent ?? "";

beforeEach(() => {
  page = document.createElement("div");
  document.body.appendChild(page);
  setMedia({});
});

afterEach(() => {
  cleanup();
  page.remove();
  // @ts-expect-error jsdom has no matchMedia; tests add one
  delete window.matchMedia;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("WayThere — the Setup Guide's outline, note and fade on the help side (R-19)", () => {
  it("the target is outlined, named by a note above it, the rest faded; all pointer-events none", async () => {
    const t = addTarget("rate-widget-copy-code");
    rect(t, 300, 80);
    t.scrollIntoView = vi.fn();
    render(<WayThere guide="rate-widget-copy-code" title="Copy the code" />);
    await waitFor(() => expect(ring()).not.toBeNull());
    expect(ring()).toHaveClass("sg-ring");
    expect(ring()!.style.top).toBe("294px"); // 6 px outside the section, as the Setup Guide draws it
    expect(fade()).toHaveClass("sg-fade");
    const note = screen.getByRole("note", { name: "Help: Copy the code" });
    expect(note).toHaveClass("sg-note");
    expect(note).toHaveTextContent("Copy the code");
    for (const cls of ["sg-fade", "sg-ring", "sg-note"]) {
      expect(sheet()).toMatch(new RegExp(`\\.${cls}\\{[^}]*pointer-events:none`));
    }
  });

  it("arriving, the target is scrolled into view once", async () => {
    const t = addTarget("k");
    rect(t, 300);
    const spy = vi.fn();
    t.scrollIntoView = spy;
    render(<WayThere guide="k" title="Step" />);
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));
    expect(spy).toHaveBeenCalledWith({ block: "center", behavior: "smooth" });
    fireEvent.scroll(window);
    await new Promise((r) => setTimeout(r, 40));
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("off-screen below → the Setup Guide's '↓ Scroll down to see it'; pressing it scrolls there; above → '↑ Scroll up to see it'", async () => {
    const t = addTarget("k");
    rect(t, 300);
    const spy = vi.fn();
    t.scrollIntoView = spy;
    render(<WayThere guide="k" title="Step" />);
    await waitFor(() => expect(ring()).not.toBeNull());
    expect(screen.queryByRole("button", { name: /Scroll (up|down) to see it/ })).toBeNull();

    rect(t, 2400);
    fireEvent.scroll(window);
    const down = await screen.findByRole("button", { name: "↓ Scroll down to see it" });
    expect(down).toHaveClass("sg-where");
    spy.mockClear();
    fireEvent.click(down);
    expect(spy).toHaveBeenCalledWith({ block: "center", behavior: "smooth" });

    rect(t, -600);
    fireEvent.scroll(window);
    expect(await screen.findByRole("button", { name: "↑ Scroll up to see it" })).toBeInTheDocument();
  });

  it("a gentle pulse that settles: the outline pulses (a finite animation) with motion allowed", async () => {
    const t = addTarget("k");
    rect(t, 300);
    t.scrollIntoView = vi.fn();
    render(<WayThere guide="k" title="Step" />);
    await waitFor(() => expect(ring()).not.toBeNull());
    expect(ring()).toHaveAttribute("data-pulse", "settle");
    // Finite (3 times), so it settles to the steady outline; never `infinite`.
    expect(sheet()).toMatch(/\.sg-ring\[data-pulse="settle"\]\{animation:way-there-settle [^}]* 3\}/);
  });

  it("no pulse under prefers-reduced-motion, and the scroll is not smooth", async () => {
    setMedia({ reduced: true });
    const t = addTarget("k");
    rect(t, 300);
    const spy = vi.fn();
    t.scrollIntoView = spy;
    render(<WayThere guide="k" title="Step" />);
    await waitFor(() => expect(ring()).not.toBeNull());
    expect(ring()).not.toHaveAttribute("data-pulse");
    expect(sheet()).toContain("@media (prefers-reduced-motion: reduce){.sg-ring[data-pulse]{animation:none}}");
    await waitFor(() => expect(spy).toHaveBeenCalledWith({ block: "center", behavior: "auto" }));
  });

  it("Escape asks the app to clear it (onDismiss); guide={null} shows nothing", async () => {
    const t = addTarget("k");
    rect(t, 300);
    t.scrollIntoView = vi.fn();
    const onDismiss = vi.fn();
    const { rerender } = render(<WayThere guide="k" title="Step" onDismiss={onDismiss} />);
    await waitFor(() => expect(ring()).not.toBeNull());
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onDismiss).toHaveBeenCalledTimes(1);
    rerender(<WayThere guide={null} title="Step" onDismiss={onDismiss} />);
    expect(document.querySelector("[data-way-there-root]")).toBeNull();
  });

  it("a key that isn't on the page draws nothing; after findForMs it is logged once and onMissing is called", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const onMissing = vi.fn();
    render(<WayThere guide="not-here" title="Step" onMissing={onMissing} findForMs={30} />);
    await waitFor(() => expect(onMissing).toHaveBeenCalledWith("not-here"));
    expect(ring()).toBeNull();
    expect(screen.queryByRole("note")).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[rello-ui.way-there]"), { guide: "not-here" });
    await new Promise((r) => setTimeout(r, 60));
    expect(onMissing).toHaveBeenCalledTimes(1);
  });

  it("a target that arrives after navigation (a later DOM change) is found then", async () => {
    render(<WayThere guide="late" title="Step" />);
    await new Promise((r) => setTimeout(r, 30));
    expect(ring()).toBeNull();
    let t: HTMLElement;
    act(() => {
      t = addTarget("late");
      rect(t, 200);
      t.scrollIntoView = vi.fn();
    });
    await waitFor(() => expect(ring()).not.toBeNull());
  });

  it("unmounting removes its layer and its listeners", async () => {
    const t = addTarget("k");
    rect(t, 300);
    t.scrollIntoView = vi.fn();
    const onDismiss = vi.fn();
    const { unmount } = render(<WayThere guide="k" title="Step" onDismiss={onDismiss} />);
    await waitFor(() => expect(ring()).not.toBeNull());
    unmount();
    expect(document.querySelector("[data-way-there-root]")).toBeNull();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onDismiss).not.toHaveBeenCalled();
  });
});

describe("WayThere with HelpArticle: 'Take me there' hands the app the key and the step for the note", () => {
  it("the app navigates on onGoTo(goTo, step) and passes goTo.guide and step.title to WayThere", async () => {
    const { HelpArticle } = await import("../help-article/HelpArticle");
    const { FIXTURE_GLOSSARY, FIXTURE_PLANS, articleWithGoTo, withPictures } = await import("../../test/help-article-fixture");
    const t = addTarget("rate-widget-copy-code");
    rect(t, 2400);
    t.scrollIntoView = vi.fn();
    const navigate = vi.fn();
    function App() {
      const [way, setWay] = React.useState<{ guide: string; title: string } | null>(null);
      return (
        <>
          <HelpArticle
            article={articleWithGoTo()}
            images={withPictures()}
            glossary={FIXTURE_GLOSSARY}
            plans={FIXTURE_PLANS}
            userPlanKeys={["rates"]}
            seePlansHref="/dashboard/upgrade"
            articleHref={(s) => `/dashboard/help/${s}`}
            onFeedback={vi.fn()}
            onMessageUs={vi.fn()}
            variant="panel"
            onGoTo={(goTo, step) => {
              navigate(goTo.path);
              setWay({ guide: goTo.guide, title: step.title });
            }}
          />
          <WayThere guide={way?.guide ?? null} title={way?.title ?? ""} onDismiss={() => setWay(null)} />
        </>
      );
    }
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Take me there" })[1]!);
    expect(navigate).toHaveBeenCalledWith("/dashboard/rate-widget");
    expect(await screen.findByRole("note", { name: "Help: Copy the code" })).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "↓ Scroll down to see it" })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(document.querySelector("[data-way-there-root]")).toBeNull());
  });
});
