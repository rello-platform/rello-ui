import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StepScreenshot } from "./StepScreenshot";
import { ScreenshotLightbox } from "./ScreenshotLightbox";
import { FIXTURE_STANDIN_IMAGES, fixturePicture } from "../../test/help-article-fixture";

/*
 * v2.65.0 (HELP PAGES P-6), StepScreenshot + ScreenshotLightbox (platform spec §4.5):
 *   - the picture is a button "Open the picture for step N full screen"; the image keeps its alt; markers aria-hidden;
 *     "Stand-in" label; no picture → nothing drawn (a missing image is logged with its id; a stand-in with no picture
 *     yet is quiet).
 *   - the lightbox: role="dialog" aria-modal="true" aria-label="Picture, full screen"; focus to "Close picture" on open,
 *     back to the picture's button on close; Esc and the button close it; Tab stays inside; the page's scroll is locked
 *     while open and released on close AND on unmount.
 */

const shot = fixturePicture("pfp.rate-widget.list");
const opener = () => screen.getByRole("button", { name: "Open the picture for step 2 full screen" });
const dialog = () => screen.queryByRole("dialog", { name: "Picture, full screen" });
const closeBtn = () => screen.getByRole("button", { name: "Close picture" });

beforeEach(() => {
  document.body.style.overflow = "";
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("StepScreenshot", () => {
  it("a button named for its step, holding the picture with its alt; markers are aria-hidden and placed over it", () => {
    render(<StepScreenshot image={shot} stepNumber={2} />);
    const btn = opener();
    const img = btn.querySelector("img")!;
    expect(img).toHaveAttribute("alt", "Screen for pfp.rate-widget.list");
    expect(img).toHaveAttribute("src", "https://help.example/pathfinder-pro/pfp.rate-widget.list.png");
    // R-105: a circle marker is a ring at its point; its number (two markers here, so numbered) is a separate badge.
    const circle = btn.querySelector(".rha-ring") as HTMLElement;
    expect(circle).toHaveAttribute("aria-hidden", "true");
    expect(circle.style.left).toBe("50%");
    expect(circle.style.top).toBe("25%");
    const box = btn.querySelector(".rha-hl") as HTMLElement;
    expect(box).toHaveAttribute("aria-hidden", "true");
    expect(box.style.width).toBe("30%");
    const badge = btn.querySelector(".rha-mk") as HTMLElement;
    expect(badge).toHaveAttribute("aria-hidden", "true");
    expect(badge).toHaveTextContent("1");
  });

  it("a stand-in picture carries the 'Stand-in' label", () => {
    render(<StepScreenshot image={{ ...shot, standIn: true, shotAt: null }} stepNumber={2} />);
    expect(screen.getByText("Stand-in")).toBeInTheDocument();
  });

  it("a stand-in with no picture yet draws nothing and logs nothing (R-22 D-1)", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { container } = render(
      <>
        <StepScreenshot image={FIXTURE_STANDIN_IMAGES["pfp.rate-widget.list"]} stepNumber={2} />
        <StepScreenshot image={shot} stepNumber={3} />
      </>,
    );
    // Only the step with a picture draws one.
    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Open the picture for step 2 full screen" })).toBeNull();
    expect(screen.getByRole("button", { name: "Open the picture for step 3 full screen" })).toBeInTheDocument();
    expect(err).not.toHaveBeenCalled();
  });

  it("a missing image draws nothing (never a broken <img>) and logs its id", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { container } = render(<StepScreenshot image={undefined} imageId="pfp.gone" stepNumber={3} />);
    expect(container.querySelector("img")).toBeNull();
    expect(err.mock.calls.some((c) => (c[1] as { imageId?: string })?.imageId === "pfp.gone")).toBe(true);
  });

  it("a real shot whose address we won't load draws nothing and logs its id", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const bad = fixturePicture("pfp.bad", { desktop: { src: "javascript:alert(1)", w: 10, h: 10 } });
    const { container } = render(<StepScreenshot image={bad} stepNumber={1} />);
    expect(container.querySelector("img")).toBeNull();
    expect(err.mock.calls.some((c) => (c[1] as { imageId?: string })?.imageId === "pfp.bad")).toBe(true);
  });
});

describe("ScreenshotLightbox (inside StepScreenshot)", () => {
  it("opens as a modal dialog named 'Picture, full screen' with focus on 'Close picture', and tells onOpen", () => {
    const onOpen = vi.fn();
    render(<StepScreenshot image={shot} stepNumber={2} title="Start a new widget" onOpen={onOpen} />);
    opener().focus();
    fireEvent.click(opener());
    const d = dialog()!;
    expect(d).toHaveAttribute("aria-modal", "true");
    expect(document.activeElement).toBe(closeBtn());
    expect(d).toHaveTextContent("Start a new widget");
    expect(d.querySelector("img")).toHaveAttribute("alt", "Screen for pfp.rate-widget.list");
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("Esc closes it and focus returns to the picture's button", () => {
    render(<StepScreenshot image={shot} stepNumber={2} />);
    fireEvent.click(opener());
    expect(dialog()).not.toBeNull();
    fireEvent.keyDown(closeBtn(), { key: "Escape" });
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener());
  });

  it("'Close picture' closes it and focus returns to the picture's button", () => {
    render(<StepScreenshot image={shot} stepNumber={2} />);
    fireEvent.click(opener());
    fireEvent.click(closeBtn());
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener());
  });

  it("focus is trapped: Tab and Shift+Tab stay on 'Close picture'", () => {
    render(
      <>
        <button type="button">Outside</button>
        <StepScreenshot image={shot} stepNumber={2} />
      </>,
    );
    fireEvent.click(opener());
    const tab = fireEvent.keyDown(closeBtn(), { key: "Tab" });
    expect(tab).toBe(false); // default prevented
    expect(document.activeElement).toBe(closeBtn());
    screen.getByRole("button", { name: "Outside" }).focus();
    fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(closeBtn());
  });

  it("a press on the dark backdrop closes it; a press on the picture doesn't", () => {
    render(<StepScreenshot image={shot} stepNumber={2} />);
    fireEvent.click(opener());
    fireEvent.click(dialog()!.querySelector("img")!);
    expect(dialog()).not.toBeNull();
    fireEvent.click(dialog()!);
    expect(dialog()).toBeNull();
  });

  it("locks the page's scroll while open and releases it on close", () => {
    document.body.style.overflow = "auto";
    render(<StepScreenshot image={shot} stepNumber={2} />);
    fireEvent.click(opener());
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.click(closeBtn());
    expect(document.body.style.overflow).toBe("auto");
  });

  it("releases the scroll lock when it unmounts while open", () => {
    document.body.style.overflow = "scroll";
    const { unmount } = render(<StepScreenshot image={shot} stepNumber={2} />);
    fireEvent.click(opener());
    expect(document.body.style.overflow).toBe("hidden");
    unmount();
    expect(document.body.style.overflow).toBe("scroll");
  });

  it("focus returns to the opener when it unmounts while open (a controlled lightbox)", () => {
    function Host() {
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Show
          </button>
          {open ? <ScreenshotLightbox image={shot} open onClose={() => setOpen(false)} /> : null}
        </>
      );
    }
    render(<Host />);
    const show = screen.getByRole("button", { name: "Show" });
    show.focus();
    fireEvent.click(show);
    expect(document.activeElement).toBe(closeBtn());
    act(() => {
      fireEvent.keyDown(closeBtn(), { key: "Escape" });
    });
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(show);
  });

  it("its words are copy keys", () => {
    render(<StepScreenshot image={shot} stepNumber={4} copy={{ openLabel: (n) => `Enlarge ${n}`, close: "Done", dialogLabel: "Big picture" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Enlarge 4" }));
    expect(screen.getByRole("dialog", { name: "Big picture" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
  });
});
