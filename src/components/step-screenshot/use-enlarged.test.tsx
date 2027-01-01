import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StepScreenshot } from "./StepScreenshot";
import { HELP_ARTICLE_CSS } from "../help-article/help-styles";
import { STEP_SCREENSHOT_DEFAULT_COPY } from "../../lib/help-article";
import { fixturePicture } from "../../test/help-article-fixture";

/*
 * v3.3.0 (HELP PAGES 589): below 1280 px the opened picture is large and moves in its box; a phone picture is the phone
 * picture; the label stands under the picture; a guide's end leaves room for the round help button. jsdom lays nothing
 * out, so the sizes and the scroll position are stood in for here; the real ones were measured in three browsers.
 */

const desktop = { src: "https://help.example/a/list.png", w: 2880, h: 1800 };
const phone = { src: "https://help.example/a/list.phone.png", w: 1170, h: 2000 };
const shot = fixturePicture("pfp.rate-widget.list", { desktop, markers: [{ kind: "box", x: 0.6, y: 0.5, w: 0.1, h: 0.04 }] });
const two = fixturePicture("pfp.two", { desktop, phone, markers: [{ kind: "box", x: 0.6, y: 0.5, w: 0.1, h: 0.04 }] });

let width = 375;
/** The drawn size of the picture, and the size of the box it moves in. */
let picture = { w: 1800, h: 1125 };
let room = { w: 343, h: 600 };
const scrolled = new WeakMap<Element, { left: number; top: number }>();
const at = (el: Element) => scrolled.get(el) ?? { left: 0, top: 0 };

function stand(proto: object, name: string, get: (this: HTMLElement) => number, set?: (this: HTMLElement, v: number) => void) {
  const was = Object.getOwnPropertyDescriptor(proto, name);
  Object.defineProperty(proto, name, { configurable: true, get, set });
  return () => {
    if (was) Object.defineProperty(proto, name, was);
    else delete (proto as Record<string, unknown>)[name];
  };
}
let undo: Array<() => void> = [];

beforeEach(() => {
  width = 375;
  picture = { w: 1800, h: 1125 };
  room = { w: 343, h: 600 };
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: width <= parseFloat(q.split("max-width:")[1]!) }));
  const isPicture = (el: HTMLElement) => el.classList.contains("rha-iw") && !!el.closest(".rha-lb-in");
  const isBox = (el: HTMLElement) => el.classList.contains("rha-lb-in");
  undo = [
    stand(HTMLElement.prototype, "offsetWidth", function () { return isPicture(this) ? picture.w : 0; }),
    stand(HTMLElement.prototype, "offsetHeight", function () { return isPicture(this) ? picture.h : 0; }),
    stand(HTMLElement.prototype, "clientWidth", function () { return isBox(this) ? room.w : 0; }),
    stand(HTMLElement.prototype, "clientHeight", function () { return isBox(this) ? room.h : 0; }),
    stand(HTMLElement.prototype, "scrollLeft", function () { return at(this).left; }, function (v) { scrolled.set(this, { ...at(this), left: Math.max(0, v) }); }),
    stand(HTMLElement.prototype, "scrollTop", function () { return at(this).top; }, function (v) { scrolled.set(this, { ...at(this), top: Math.max(0, v) }); }),
  ];
});
afterEach(() => {
  cleanup();
  undo.forEach((u) => u());
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const open = (image = shot) => {
  render(<StepScreenshot image={image} stepNumber={2} />);
  fireEvent.click(screen.getByRole("button", { name: "Open the picture for step 2 full screen" }));
};
const dialog = () => screen.getByRole("dialog", { name: "Picture, full screen" });
const box = () => dialog().querySelector<HTMLElement>(".rha-lb-in")!;
const shown = () => box().querySelector("img")!;
const sizeButton = () => screen.queryByRole("button", { name: /^(Whole picture|Full size)$/ });
const turn = (w: number, h = room) => {
  width = w;
  room = h;
  act(() => void window.dispatchEvent(new Event("resize")));
};

describe("the opened picture below 1280 px", () => {
  it("is drawn 1,800 px wide in a box that can be focused and has a name", () => {
    width = 768;
    open();
    expect(box()).toHaveAttribute("tabindex", "0");
    expect(box()).toHaveAttribute("role", "region");
    expect(box()).toHaveAttribute("aria-label", "The picture. Scroll to move around it.");
    expect(box().style.getPropertyValue("--rha-drawn")).toBe("1800px");
    expect(box()).toHaveAttribute("data-size", "full");
    expect(dialog()).toHaveAttribute("data-enlarge", "");
    // what the whole-picture view is sized from
    expect(box().style.getPropertyValue("--rha-file")).toBe("2880px");
    expect(box().style.getPropertyValue("--rha-shape")).toBe("1.6");
  });

  it("is large up to 1279 px, and the phone picture up to 639 px", () => {
    width = 1279;
    open(two);
    expect(sizeButton()).not.toBeNull();
    cleanup();
    width = 639;
    open(two);
    expect(shown()).toHaveAttribute("src", phone.src);
  });

  it("a file that states no size is drawn at the set width", () => {
    width = 768;
    open(fixturePicture("pfp.nosize", { desktop: { src: desktop.src } as typeof desktop, markers: [] }));
    expect(box().style.getPropertyValue("--rha-drawn")).toBe("1800px");
  });

  it("a file that states a size below nothing is drawn at the set width", () => {
    width = 768;
    open(fixturePicture("pfp.negative", { desktop: { src: desktop.src, w: -10, h: 1800 }, markers: [] }));
    expect(box().style.getPropertyValue("--rha-drawn")).toBe("1800px");
    expect(box().style.getPropertyValue("--rha-file")).toBe("1800px");
    expect(box().style.getPropertyValue("--rha-shape")).toBe("1.6");
  });

  it("on a phone, a picture with no phone version is the desktop one", () => {
    open();
    expect(shown()).toHaveAttribute("src", desktop.src);
  });

  it("the phone picture starts at the top left: the outlines belong to the desktop one", () => {
    picture = { w: 500, h: 855 };
    open(two);
    expect([box().scrollLeft, box().scrollTop]).toEqual([0, 0]);
    expect(shown()).toHaveAttribute("loading", "eager");
  });

  it("starts an outline taller than the box just inside its top edge", () => {
    open(fixturePicture("pfp.tall", { desktop, markers: [{ kind: "box", x: 0.5, y: 0.2, w: 0.04, h: 0.7 }] }));
    expect(box().scrollTop).toBeCloseTo(0.2 * 1125 - 12);
  });

  it("is never drawn wider than its file", () => {
    width = 768;
    open(fixturePicture("pfp.small", { desktop: { src: desktop.src, w: 1200, h: 800 } }));
    expect(box().style.getPropertyValue("--rha-drawn")).toBe("1200px");
  });

  it("on a phone, is the phone picture, 500 px wide, with no outlines", () => {
    open(two);
    expect(shown()).toHaveAttribute("src", phone.src);
    expect(box().style.getPropertyValue("--rha-drawn")).toBe("500px");
    expect(box().querySelector(".rha-hl, .rha-ring")).toBeNull();
  });

  it("from 640 px, is the desktop picture with its outlines", () => {
    width = 640;
    open(two);
    expect(shown()).toHaveAttribute("src", desktop.src);
    expect(box().querySelector(".rha-hl")).not.toBeNull();
  });

  it("keeps the phone picture when the phone is turned", () => {
    open(two);
    turn(812);
    expect(shown()).toHaveAttribute("src", phone.src);
    turn(1440);
    expect(shown()).toHaveAttribute("src", desktop.src);
  });

  it("opens with the first outline in the middle of the box", () => {
    open();
    // the outline's middle: 0.65 of 1,800 across and 0.52 of 1,125 down
    expect([box().scrollLeft, box().scrollTop]).toEqual([0.65 * 1800 - 343 / 2, 0.52 * 1125 - 600 / 2]);
  });

  it("starts an outline wider than the box just inside its left edge", () => {
    open(fixturePicture("pfp.wide", { desktop, markers: [{ kind: "box", x: 0.2, y: 0.5, w: 0.6, h: 0.04 }] }));
    expect(box().scrollLeft).toBeCloseTo(0.2 * 1800 - 12);
  });

  it("opens at the top left when the picture has no outline", () => {
    open(fixturePicture("pfp.plain", { desktop, markers: [] }));
    expect([box().scrollLeft, box().scrollTop]).toEqual([0, 0]);
  });

  it("is placed when the picture arrives, if it had no size before", () => {
    picture = { w: 0, h: 0 };
    open();
    expect(box().scrollLeft).toBe(0);
    picture = { w: 1800, h: 1125 };
    fireEvent.load(shown());
    expect(box().scrollLeft).toBe(0.65 * 1800 - 343 / 2);
  });

  it("works out the place only once the picture has a size: a wide outline still starts at its left edge", () => {
    picture = { w: 0, h: 0 };
    open(fixturePicture("pfp.wide", { desktop, markers: [{ kind: "box", x: 0.2, y: 0.5, w: 0.6, h: 0.04 }] }));
    picture = { w: 1800, h: 1125 };
    fireEvent.load(shown());
    expect(box().scrollLeft).toBeCloseTo(0.2 * 1800 - 12);
  });

  it("keeps what was in the middle when the screen is turned before the reader has moved", () => {
    width = 812;
    room = { w: 780, h: 225 };
    open(fixturePicture("pfp.plain", { desktop, markers: [] }));
    turn(375, { w: 343, h: 600 });
    expect(box().scrollLeft).toBe(780 / 2 - 343 / 2);
  });

  it("keeps the place the reader moved to when the screen's width changes", () => {
    open();
    box().scrollLeft = 1000;
    box().scrollTop = 200;
    fireEvent.scroll(box());
    turn(812, { w: 780, h: 225 });
    expect(box().scrollLeft).toBe(1000 + 343 / 2 - 780 / 2);
    expect(box().scrollTop).toBe(200 + 600 / 2 - 225 / 2);
  });

  it("its own placing is not taken for the reader's move, so turning there and back returns to the same place", () => {
    open(fixturePicture("pfp.corner", { desktop, markers: [{ kind: "box", x: 0, y: 0, w: 0.02, h: 0.02 }] }));
    const before = at(box());
    turn(812, { w: 780, h: 225 });
    fireEvent.scroll(box());
    turn(375, { w: 343, h: 600 });
    expect(at(box())).toEqual(before);
  });

  it("'Whole picture' shows it all, 'Full size' goes back to the same place", () => {
    open();
    box().scrollLeft = 900;
    box().scrollTop = 100;
    fireEvent.scroll(box());
    fireEvent.click(screen.getByRole("button", { name: "Whole picture" }));
    expect(box()).toHaveAttribute("data-size", "whole");
    box().scrollLeft = 0; // the browser clamps the box when its contents shrink
    box().scrollTop = 0;
    fireEvent.scroll(box());
    fireEvent.click(screen.getByRole("button", { name: "Full size" }));
    expect(box()).toHaveAttribute("data-size", "full");
    expect([box().scrollLeft, box().scrollTop]).toEqual([900, 100]);
  });

  it("opens large again, at the outline, after being moved and closed on the whole picture", () => {
    open();
    box().scrollLeft = 900;
    fireEvent.scroll(box());
    fireEvent.click(screen.getByRole("button", { name: "Whole picture" }));
    fireEvent.click(screen.getByRole("button", { name: "Close picture" }));
    fireEvent.click(screen.getByRole("button", { name: "Open the picture for step 2 full screen" }));
    expect(box()).toHaveAttribute("data-size", "full");
    expect(box().scrollLeft).toBe(0.65 * 1800 - 343 / 2);
  });

  it("opened again on a narrower screen, never asks for the picture of the screen before", () => {
    width = 1440;
    open(two);
    fireEvent.click(screen.getByRole("button", { name: "Close picture" }));
    width = 375;
    const asked: string[] = [];
    const set = Element.prototype.setAttribute;
    vi.spyOn(Element.prototype, "setAttribute").mockImplementation(function (this: Element, name: string, value: string) {
      if (name === "src" || name === "srcset") asked.push(value);
      set.call(this, name, value);
    });
    fireEvent.click(screen.getByRole("button", { name: "Open the picture for step 2 full screen" }));
    expect(asked.length).toBeGreaterThan(0);
    expect(asked).not.toContain(desktop.src);
  });

  it("uses an app's own words, and ours for any it doesn't give", () => {
    render(<StepScreenshot image={shot} stepNumber={2} copy={{ ...STEP_SCREENSHOT_DEFAULT_COPY, wholePicture: "All of it", fullSize: undefined, pictureBox: "Move about" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Open the picture for step 2 full screen" }));
    expect(box()).toHaveAttribute("aria-label", "Move about");
    fireEvent.click(screen.getByRole("button", { name: "All of it" }));
    expect(screen.getByRole("button", { name: "Full size" })).toBeInTheDocument();
  });

  it("Tab and Shift+Tab go round the close button, the size button and the box", () => {
    open();
    const close = screen.getByRole("button", { name: "Close picture" });
    const size = screen.getByRole("button", { name: "Whole picture" });
    expect(document.activeElement).toBe(close);
    const tab = (shiftKey = false) => fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey });
    tab();
    expect(document.activeElement).toBe(size);
    tab();
    expect(document.activeElement).toBe(box());
    tab();
    expect(document.activeElement).toBe(close);
    tab(true);
    expect(document.activeElement).toBe(box());
    tab(true);
    expect(document.activeElement).toBe(size);
  });

  it("Esc from the box closes it and focus returns to the picture's button", () => {
    open();
    box().focus();
    fireEvent.keyDown(box(), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Open the picture for step 2 full screen" }));
  });

  it("the arrow keys are left to the browser, which moves the focused box", () => {
    open();
    for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]) {
      expect(fireEvent.keyDown(box(), { key })).toBe(true); // not cancelled
    }
  });
});

describe("the opened picture from 1280 px", () => {
  /** The box of a 1280 x 800 window, and the picture as it is drawn there: taller than the box. */
  const desk = () => {
    width = 1280;
    room = { w: 1248, h: 650 };
    picture = { w: 1248, h: 780 };
  };
  const marked = (y: number, h = 0.04) => fixturePicture("pfp.desk", { desktop, markers: [{ kind: "box", x: 0.3, y, w: 0.2, h }] });

  it("opens with a first outline that would be out of sight in the middle of the box", () => {
    desk();
    open(marked(0.88));
    fireEvent.load(shown());
    expect(box().scrollTop).toBeCloseTo(0.9 * 780 - 650 / 2);
  });

  it("brings down an outline whose foot alone is out of sight", () => {
    desk();
    open(marked(0.8, 0.1)); // 624 to 702 px in a box 650 high
    fireEvent.load(shown());
    expect(box().scrollTop).toBeCloseTo(0.85 * 780 - 650 / 2);
  });

  it("opens at the top when the first outline is already wholly in sight, or there is none", () => {
    desk();
    open(marked(0.5));
    fireEvent.load(shown());
    expect([box().scrollLeft, box().scrollTop]).toEqual([0, 0]);
    cleanup();
    open(fixturePicture("pfp.plain", { desktop, markers: [] }));
    fireEvent.load(shown());
    expect([box().scrollLeft, box().scrollTop]).toEqual([0, 0]);
  });

  it("starts an outline taller than the box just inside its top edge", () => {
    desk();
    open(marked(0.1, 0.88));
    fireEvent.load(shown());
    expect(box().scrollTop).toBeCloseTo(0.1 * 780 - 12);
  });

  it("finds it once the picture has a size, and only that once: the reader's own scrolling stands", () => {
    desk();
    picture = { w: 0, h: 0 };
    open(marked(0.88));
    expect(box().scrollTop).toBe(0);
    picture = { w: 1248, h: 780 };
    fireEvent.load(shown());
    expect(box().scrollTop).toBeCloseTo(0.9 * 780 - 650 / 2);
    box().scrollTop = 40;
    fireEvent.scroll(box());
    fireEvent.load(shown());
    turn(1440);
    expect(box().scrollTop).toBe(40);
  });

  it("finds it again when opened again", () => {
    desk();
    open(marked(0.88));
    fireEvent.load(shown());
    fireEvent.click(screen.getByRole("button", { name: "Close picture" }));
    fireEvent.click(screen.getByRole("button", { name: "Open the picture for step 2 full screen" }));
    fireEvent.load(shown());
    expect(box().scrollTop).toBeCloseTo(0.9 * 780 - 650 / 2);
  });

  it("has one button, and a box that takes the keys because the picture is larger than it", () => {
    desk();
    open(two);
    expect(sizeButton()).toBeNull();
    expect(shown()).toHaveAttribute("src", desktop.src);
    expect(dialog()).not.toHaveAttribute("data-enlarge");
    fireEvent.load(shown());
    expect([box().scrollLeft, box().scrollTop]).toEqual([0, 0]);
    // HA-2363: a reader with only a keyboard reaches the rest of the picture
    expect(box()).toHaveAttribute("tabindex", "0");
    expect(box()).toHaveAttribute("role", "region");
    expect(box()).toHaveAttribute("aria-label", "The picture. Scroll to move around it.");
    expect(box()).not.toHaveAttribute("data-size");
    fireEvent.keyDown(document.activeElement!, { key: "Tab" });
    expect(document.activeElement).toBe(box());
    fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close picture" }));
  });

  it("leaves a box that holds the whole picture as it was: no tab stop", () => {
    desk();
    picture = { w: 1248, h: 600 };
    open(two);
    fireEvent.load(shown());
    expect(box()).not.toHaveAttribute("tabindex");
    expect(box()).not.toHaveAttribute("role");
    fireEvent.keyDown(document.activeElement!, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close picture" }));
  });

  it("asks again whether the picture is larger when the window's height changes", () => {
    desk();
    open(two);
    fireEvent.load(shown());
    turn(1440, { w: 1248, h: 800 });
    expect(box()).not.toHaveAttribute("tabindex");
    turn(1440, { w: 1248, h: 500 });
    expect(box()).toHaveAttribute("tabindex", "0");
  });

  it("is reached by the keys when it is only wider than the box", () => {
    desk();
    picture = { w: 1400, h: 600 };
    open(two);
    fireEvent.load(shown());
    expect(box()).toHaveAttribute("tabindex", "0");
  });

  it("changes over when the window is made narrower, and back", () => {
    width = 1440;
    open();
    turn(1024);
    expect(sizeButton()).not.toBeNull();
    expect(box().scrollLeft).toBe(0.65 * 1800 - 343 / 2);
    turn(1440);
    expect(sizeButton()).toBeNull();
    expect(box()).not.toHaveAttribute("data-size");
  });
});

/* The fix round after AUDIT 82 (HA-2365, 2366, 2368, 2369). */
describe("the reader's own place, a late layout and a file that fails", () => {
  const plain = fixturePicture("pfp.plain", { desktop, markers: [] });
  const low = fixturePicture("pfp.low", { desktop, phone, markers: [{ kind: "box", x: 0.6, y: 0.88, w: 0.1, h: 0.04 }] });
  const move = (left: number, top: number) => {
    box().scrollLeft = left;
    box().scrollTop = top;
    fireEvent.scroll(box());
  };
  const where = () => [box().scrollLeft, box().scrollTop];
  /** To a computer's width and back, with the sizes each has. */
  const toDesk = () => {
    picture = { w: 1248, h: 780 };
    turn(1440, { w: 1248, h: 650 });
  };
  const toTablet = () => {
    picture = { w: 1800, h: 1125 };
    turn(1024, { w: 992, h: 600 });
  };
  const loadedAt = (w: number, h: number) => {
    Object.defineProperty(shown(), "naturalWidth", { configurable: true, get: () => w });
    Object.defineProperty(shown(), "naturalHeight", { configurable: true, get: () => h });
    fireEvent.load(shown());
  };

  const foot = (y: number) => fixturePicture("pfp.foot", { desktop, markers: [{ kind: "box", x: 0.6, y, w: 0.1, h: 0.04 }] });
  const complete = () => Object.defineProperty(shown(), "complete", { configurable: true, get: () => true });

  it("HA-2365: back at the edge it started from, that edge is the reader's place", () => {
    open(plain);
    move(0, 350);
    move(0, 0);
    fireEvent.click(sizeButton()!);
    fireEvent.click(sizeButton()!);
    expect(where()).toEqual([0, 0]);
  });

  it("HA-2365: a scroll the view made itself is still not taken for the reader's", () => {
    open(); // placed on its outline: 998.5, 285
    fireEvent.scroll(box());
    picture = { w: 1800, h: 900 };
    fireEvent.load(shown());
    expect(box().scrollTop).toBeCloseTo(0.52 * 900 - 300); // still the outline, at the picture's new height
  });

  it("HA-2366: the place moved to below 1280 px is the place shown from there up", () => {
    width = 1024;
    room = { w: 992, h: 600 };
    open(plain);
    move(0, 450);
    toDesk();
    expect(box().scrollTop).toBeCloseTo(((450 + 300) / 1125) * 780 - 325);
  });

  it("HA-2366: the place moved to from 1280 px up is the place kept below it", () => {
    width = 1024;
    room = { w: 992, h: 600 };
    open(plain);
    move(0, 450);
    toDesk();
    move(0, 50);
    toTablet();
    expect(box().scrollTop).toBeCloseTo((375 / 780) * 1125 - 300);
  });

  it.each([
    ["the top", 0, 0],
    ["within a pixel of the top", 0.6, 0],
    ["the foot", 130, 525],
    ["within a pixel of the foot", 129.4, 525],
  ])("HA-2374: a reader at %s is there again after a change of width", (_, top, there) => {
    width = 1440;
    picture = { w: 1248, h: 780 };
    room = { w: 1248, h: 650 };
    open(plain);
    move(0, 40);
    move(0, top);
    toTablet();
    expect(box().scrollTop).toBe(there);
  });

  it.each([
    ["left", 0, 0],
    ["right", 1457, 808],
  ])("HA-2374: a reader at the %s edge is there again when the phone is turned", (_, left, there) => {
    open(); // 1800 wide in 343
    move(700, 100);
    move(left, 100);
    turn(1024, { w: 992, h: 600 });
    expect(box().scrollLeft).toBe(there);
  });

  it("HA-2374: a box with nowhere to go is at no edge: what is in the middle stays there", () => {
    width = 1440;
    picture = { w: 1248, h: 780 };
    room = { w: 1248, h: 650 };
    open(plain);
    move(0, 40);
    toTablet();
    expect(box().scrollLeft).toBeCloseTo(0.5 * 1800 - 496);
  });

  it.each([
    ["an outline that is in sight from the top", [{ kind: "box" as const, x: 0.6, y: 0.1, w: 0.1, h: 0.04 }]],
    ["no outline", []],
  ])("HA-2373: the computer picture with %s starts at its top left, wherever the phone picture stood", (_, markers) => {
    picture = { w: 500, h: 855 };
    open(fixturePicture("pfp.upper", { desktop, phone, markers }));
    move(90, 250);
    toDesk();
    expect(shown()).toHaveAttribute("src", desktop.src);
    expect(where()).toEqual([0, 0]);
  });

  it("HA-2470: scrolled down only, the side the reader didn't move along keeps its middle", () => {
    width = 530;
    picture = { w: 500, h: 855 };
    room = { w: 498, h: 600 };
    open(fixturePicture("pfp.narrow", { desktop, phone, markers: [] }));
    move(0, 180);
    turn(375, { w: 343, h: 600 });
    expect(where()).toEqual([77.5, 180]);
  });

  it("HA-2470: moved sideways only, the height keeps its middle", () => {
    picture = { w: 1800, h: 602 };
    open(plain);
    move(700, 0);
    turn(1024, { w: 992, h: 400 });
    expect(box().scrollTop).toBeCloseTo(100);
  });

  it("HA-2470: an edge the reader went to is kept while they move the other way", () => {
    open(plain);
    move(1457, 100);
    move(1457, 200);
    turn(1024, { w: 992, h: 600 });
    expect(box().scrollLeft).toBe(808);
    move(808, 525);
    move(700, 525);
    turn(375, { w: 343, h: 500 });
    expect(box().scrollTop).toBe(625);
  });

  it("HA-2470: a slow move, a pixel at a time, is a move", () => {
    open(plain);
    for (let i = 1; i <= 30; i++) move(i, i);
    turn(1024, { w: 992, h: 400 });
    turn(375, { w: 343, h: 600 });
    expect(box().scrollLeft).toBeCloseTo(30);
    expect(box().scrollTop).toBeCloseTo(30);
  });

  it.each([
    ["sideways while the reader moved down", [1400, 100], { w: 800, h: 600 }, [1000, 300], [1400, 300]],
    ["down while the reader moved sideways", [100, 500], { w: 343, h: 800 }, [300, 325], [300, 500]],
  ])("HA-2470: cut %s, that side keeps the reader's place", (_, before, cut, after, there) => {
    open(plain);
    move(before[0]!, before[1]!);
    room = cut;
    move(after[0]!, after[1]!); // one of the two is the new end: the browser's doing
    turn(375, { w: 343, h: 600 });
    expect(box().scrollLeft).toBeCloseTo(there[0]!);
    expect(box().scrollTop).toBeCloseTo(there[1]!);
  });

  it.each([0, 1, 2, 9])("HA-2491: cut sideways, that side keeps the reader's place over %i more steps down", (steps) => {
    open(plain);
    move(1400, 100);
    room = { w: 800, h: 600 };
    move(1000, 200); // 1000 is the new end: the browser's doing
    for (let i = 1; i <= steps; i++) move(1000, 200 + i * 10);
    turn(375, { w: 343, h: 600 });
    expect(box().scrollLeft).toBeCloseTo(1400);
    expect(box().scrollTop).toBeCloseTo(200 + steps * 10);
  });

  it.each([1, 2, 9])("HA-2491: cut in height by a turn the view was told of, that side keeps the reader's place over %i steps sideways", (steps) => {
    open(plain);
    const el = box();
    let top = 0;
    Object.defineProperty(el, "scrollTop", { configurable: true, get: () => top, set: (y: number) => void (top = Math.max(0, Math.min(y, picture.h - room.h))) });
    move(100, 500);
    turn(430, { w: 398, h: 800 });
    expect(top).toBe(325);
    for (let i = 1; i <= steps; i++) move(100 + i * 20, 325);
    turn(375, { w: 343, h: 600 });
    expect(top).toBe(500);
  });

  it("HA-2491: until the reader moves along that side: then it is where they went", () => {
    open(plain);
    move(1400, 100);
    room = { w: 800, h: 600 };
    move(1000, 200);
    move(1000, 210);
    move(900, 210);
    move(900, 220);
    turn(375, { w: 343, h: 600 });
    expect(box().scrollLeft).toBeCloseTo(900 + 400 - 343 / 2);
  });

  it("HA-2491: a side only we have placed, cut by the layout the reader's first move falls into, goes back to where we put it", () => {
    open(fixturePicture("pfp.right", { desktop, markers: [{ kind: "box", x: 0.8, y: 0.1, w: 0.1, h: 0.04 }] }));
    const placed = box().scrollLeft;
    expect(placed).toBeCloseTo(0.85 * 1800 - 343 / 2);
    room = { w: 800, h: 600 };
    move(1000, 200);
    move(1000, 210);
    turn(375, { w: 343, h: 600 });
    expect(box().scrollLeft).toBeCloseTo(placed);
  });

  it("HA-2491: a side only we have placed is held where it stood when the reader first moved, not where we aimed", () => {
    // The outline's middle is 36 px from the picture's left edge: the box can't centre it and stands at 0.
    open(fixturePicture("pfp.left", { desktop, markers: [{ kind: "box", x: 0, y: 0.5, w: 0.04, h: 0.04 }] }));
    box().scrollLeft = 0;
    move(0, 400);
    move(0, 410);
    picture = { w: 3600, h: 2250 };
    turn(375, { w: 343, h: 600 });
    expect(box().scrollLeft).toBeCloseTo((343 / 2 / 1800) * 3600 - 343 / 2);
  });

  it("a pixel of way is no edge to go to: its middle is kept", () => {
    width = 1440;
    picture = { w: 1248, h: 601 };
    room = { w: 1248, h: 600 };
    open(plain);
    move(0, 1);
    toTablet();
    expect(box().scrollTop).toBeCloseTo((301 / 601) * 1125 - 300);
  });

  it("HA-2366: the box's own shifting as the window narrows is not taken for the reader's place", () => {
    width = 1440;
    picture = { w: 1248, h: 780 };
    room = { w: 1248, h: 650 };
    open(fixturePicture("pfp.foot", { desktop, markers: [{ kind: "box", x: 0.6, y: 0.88, w: 0.1, h: 0.04 }] }));
    Object.defineProperty(shown(), "complete", { configurable: true, get: () => true });
    fireEvent.load(shown());
    // as WebKit does it: the box is clamped as the window changes, and says so before the view is drawn again
    const shifted = () => fireEvent.scroll(box());
    window.addEventListener("resize", shifted);
    box().scrollTop = 40;
    toTablet();
    window.removeEventListener("resize", shifted);
    expect(box().scrollTop).toBeCloseTo(0.9 * 1125 - 300);
  });

  it("HA-2366: the computer picture that takes the phone picture's place starts as if just opened", () => {
    picture = { w: 500, h: 855 };
    open(low);
    move(0, 120);
    const before = shown();
    toDesk();
    expect(shown()).not.toBe(before); // its own <img>: nothing of the phone file's loading carries over
    fireEvent.load(shown());
    expect(shown()).toHaveAttribute("src", desktop.src);
    expect(box().scrollTop).toBeCloseTo(0.9 * 780 - 650 / 2);
    picture = { w: 500, h: 855 };
    turn(375, { w: 343, h: 600 });
    expect(shown()).toHaveAttribute("src", phone.src);
    expect(where()).toEqual([0, 0]);
  });

  const half = fixturePicture("pfp.half", { desktop, markers: [{ kind: "box", x: 0.6, y: 0.5, w: 0.1, h: 0.1 }] });

  it("HA-2368: a box with no height yet is not placed; it is when both have a size", () => {
    room = { w: 343, h: 0 };
    open(half);
    expect(where()).toEqual([0, 0]);
    room = { w: 343, h: 450 };
    fireEvent.load(shown());
    expect(box().scrollTop).toBeCloseTo(0.55 * 1125 - 225);
  });

  it("HA-2368: a box with no width yet is not placed either", () => {
    room = { w: 0, h: 600 };
    open();
    expect(where()).toEqual([0, 0]);
  });

  it("HA-2368: once the file is loaded its own measures count, not the data's", () => {
    picture = { w: 500, h: 855 };
    open(two);
    loadedAt(400, 1000);
    expect(box().style.getPropertyValue("--rha-drawn")).toBe("400px");
    expect(box().style.getPropertyValue("--rha-file")).toBe("400px");
    expect(box().style.getPropertyValue("--rha-shape")).toBe("0.4");
  });

  it("HA-2368: a new opening starts from the data's measures again", () => {
    width = 768;
    open();
    loadedAt(400, 1000);
    fireEvent.click(screen.getByRole("button", { name: "Close picture" }));
    fireEvent.click(screen.getByRole("button", { name: "Open the picture for step 2 full screen" }));
    expect(box().style.getPropertyValue("--rha-file")).toBe("2880px");
  });

  it("HA-2363: below 1280 px the box takes the keys also while the picture fits it, as before", () => {
    picture = { w: 300, h: 200 };
    open();
    expect(box()).toHaveAttribute("tabindex", "0");
    expect(box()).toHaveAttribute("role", "region");
  });

  it("HA-2368: a start at the top left stays there when the loaded file is wider than the data said", () => {
    width = 768;
    room = { w: 700, h: 600 };
    picture = { w: 1200, h: 750 };
    open(fixturePicture("pfp.understated", { desktop: { src: desktop.src, w: 1200, h: 750 }, markers: [] }));
    picture = { w: 1800, h: 1125 };
    loadedAt(2880, 1800);
    expect(where()).toEqual([0, 0]);
  });

  it("from 1280 px a window made lower leaves the opened picture where it was", () => {
    width = 1440;
    picture = { w: 1248, h: 780 };
    room = { w: 1248, h: 650 };
    open(foot(0.88));
    complete();
    fireEvent.load(shown());
    turn(1440, { w: 1248, h: 500 });
    expect(box().scrollTop).toBeCloseTo(0.9 * 780 - 325);
  });

  it.each([
    ["both change", { w: 992, h: 620 }, { w: 992, h: 618 }],
    ["the picture alone changes", { w: 992, h: 620 }, { w: 1248, h: 650 }],
    ["the box alone changes", { w: 1248, h: 780 }, { w: 992, h: 618 }],
  ])("HA-2366: nor is a shift WebKit reports before it says the window changed (%s)", (_, narrower, around) => {
    width = 1440;
    picture = { w: 1248, h: 780 };
    room = { w: 1248, h: 650 };
    open(foot(0.88));
    complete();
    fireEvent.load(shown());
    picture = narrower; // the window is already narrower, the view not yet told
    room = around;
    // The box keeps its spot, or is cut to its new end (Chromium, WebKit, Firefox, measured).
    box().scrollLeft = Math.min(box().scrollLeft, Math.max(0, narrower.w - around.w));
    box().scrollTop = Math.min(box().scrollTop, Math.max(0, narrower.h - around.h));
    fireEvent.scroll(box());
    toTablet();
    expect(box().scrollTop).toBeCloseTo(0.9 * 1125 - 300);
  });

  it("HA-2366: after a layout shift nothing told it of, the reader's next move counts again", () => {
    open(plain);
    room = { w: 343, h: 500 }; // the box changes, with no resize and no load
    move(0, 100);
    move(0, 350);
    fireEvent.click(sizeButton()!);
    fireEvent.click(sizeButton()!);
    expect(box().scrollTop).toBeCloseTo(350);
  });

  it.each([
    ["down", 0, 100],
    ["sideways", 70, 0],
  ])("HA-2375: one move %s straight after a layout change nothing told it of is kept", (_, left, top) => {
    open(plain);
    room = { w: 343, h: 500 };
    move(left, top);
    fireEvent.click(sizeButton()!);
    fireEvent.click(sizeButton()!);
    expect(box().scrollLeft).toBeCloseTo(left);
    expect(box().scrollTop).toBeCloseTo(top);
  });

  it("HA-2375: cut to its new end by such a change, the box still holds the reader's place", () => {
    open(plain);
    move(0, 525); // the foot: 1125 high in 600
    move(0, 520);
    room = { w: 343, h: 700 };
    move(0, 425); // the browser's doing
    turn(375, { w: 343, h: 600 });
    expect(box().scrollTop).toBeCloseTo(520);
  });

  it("HA-2366: each time the computer picture takes the phone picture's place it starts as if just opened", () => {
    picture = { w: 500, h: 855 };
    open(low);
    const widen = () => {
      toDesk();
      complete();
      fireEvent.load(shown());
      expect(box().scrollTop).toBeCloseTo(0.9 * 780 - 650 / 2);
    };
    widen();
    picture = { w: 500, h: 855 };
    turn(375, { w: 343, h: 600 });
    move(0, 0);
    widen();
  });

  it("HA-2368: a file that reports no size of its own leaves the data's", () => {
    width = 768;
    open();
    loadedAt(0, 0);
    expect(box().style.getPropertyValue("--rha-file")).toBe("2880px");
  });

  it("HA-2368: from 1280 px up too, the starting place is worked out again from the loaded file", () => {
    width = 1440;
    picture = { w: 1248, h: 780 };
    room = { w: 1248, h: 650 };
    open(foot(0.88));
    picture = { w: 1248, h: 1000 };
    fireEvent.load(shown());
    expect(box().scrollTop).toBeCloseTo(0.9 * 1000 - 325);
  });

  it("from 1280 px up the loaded picture is looked at once: a window made lower doesn't move it", () => {
    width = 1440;
    picture = { w: 1248, h: 780 };
    room = { w: 1248, h: 650 };
    open(foot(0.3)); // in sight
    complete();
    fireEvent.load(shown());
    turn(1440, { w: 1248, h: 200 });
    expect(box().scrollTop).toBe(0);
  });

  it("HA-2369: a phone picture that can't be loaded gives way to the computer picture, as if just opened", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    picture = { w: 500, h: 855 };
    open(low);
    loadedAt(400, 1000); // the phone file's measures are not the computer file's
    move(0, 120);
    picture = { w: 1800, h: 1125 };
    fireEvent.error(shown());
    expect(shown()).toHaveAttribute("src", desktop.src);
    expect(box().querySelector(".rha-hl")).not.toBeNull();
    expect(box().style.getPropertyValue("--rha-drawn")).toBe("1800px");
    expect(box().scrollTop).toBeCloseTo(0.9 * 1125 - 300);
    expect(log).toHaveBeenCalledWith(expect.stringContaining("phone picture"), expect.objectContaining({ src: phone.src }));
  });

  it("HA-2369: if the computer picture fails too it stays, and a new opening asks for the phone picture again", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    open(two);
    fireEvent.error(shown());
    fireEvent.error(shown());
    expect(shown()).toHaveAttribute("src", desktop.src);
    fireEvent.click(screen.getByRole("button", { name: "Close picture" }));
    fireEvent.click(screen.getByRole("button", { name: "Open the picture for step 2 full screen" }));
    expect(shown()).toHaveAttribute("src", phone.src);
  });

  it("HA-2369: a computer picture's failure does not count against the phone picture", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    picture = { w: 500, h: 855 };
    open(two);
    toDesk();
    fireEvent.error(shown());
    picture = { w: 500, h: 855 };
    turn(375, { w: 343, h: 600 });
    expect(shown()).toHaveAttribute("src", phone.src);
  });
});

describe("the opened picture's stylesheet (measured in three browsers; pinned here)", () => {
  const rule = (selector: string) => {
    const line = HELP_ARTICLE_CSS.split("\n").find((l) => l.startsWith(selector + "{"));
    expect(line, selector).toBeDefined();
    return line!.slice(selector.length);
  };
  it("the two controls stand above the box, 44 px or more", () => {
    expect(rule(".rha-lb-size")).toMatch(/position:absolute;top:8px;left:8px;min-height:48px;min-width:44px/);
    expect(rule(".rha-lb-x")).toMatch(/position:absolute;top:8px;right:8px/);
    expect(HELP_ARTICLE_CSS).toMatch(/\.rha-lb\{[^}]*padding:64px 16px 16px/);
  });
  it("the box fits under them, scrolls on its own and shows its focus", () => {
    expect(rule(".rha-lb[data-enlarge] .rha-lb-in")).toBe("{min-height:0;max-height:calc(100vh - 150px);max-height:calc(100dvh - 150px);overscroll-behavior:contain}");
    expect(rule(".rha-lb-in:focus-visible")).toMatch(/outline:2px solid #FFFFFF/);
  });
  it("the words under the picture stand on a solid dark ground, at the size and place they had", () => {
    const words = rule(".rha-lb-cap");
    // from 8 px above the words to the screen's lower edge, and from side to side: a shadow, so it takes no room and no presses
    expect(words).toMatch(/background:#0A0F19;box-shadow:0 0 0 100vmax #0A0F19;clip-path:inset\(-8px -100vmax -100vmax\)\}$/);
    expect(words).toContain("max-width:900px;margin:12px 0 0;font-size:15px;line-height:1.45;text-align:center");
    expect(words).not.toMatch(/padding|opacity|position/);
  });

  it("the large picture takes its drawn width, and the whole one the screen", () => {
    expect(rule(".rha-lb[data-enlarge] .rha-lb-in .rha-iw img")).toBe("{width:100%;max-width:none}");
    expect(rule('.rha-lb[data-enlarge] .rha-lb-in[data-size="full"] .rha-iw')).toBe("{width:var(--rha-drawn, 1800px)}");
    expect(rule('.rha-lb[data-enlarge] .rha-lb-in[data-size="whole"] .rha-iw')).toMatch(/100dvh - 150px\) \* var\(--rha-shape, 1\.6\)\), var\(--rha-file, 1800px\)/);
  });
});

describe("the label and the end of a guide", () => {
  it("'Tap to enlarge' follows the picture inside the button, and is not laid over it", () => {
    render(<StepScreenshot image={shot} stepNumber={2} />);
    const button = screen.getByRole("button", { name: "Open the picture for step 2 full screen" });
    const hint = button.querySelector(".rha-zoomhint")!;
    expect(button.lastElementChild).toBe(hint);
    expect(hint.textContent).toBe("Tap to enlarge");
    const rule = HELP_ARTICLE_CSS.match(/^\.rha-zoomhint\{([^}]*)\}/m)![1]!;
    expect(rule).not.toMatch(/position|bottom:|right:/);
  });

  it("at every width an article's page ends with room for the round help button; the panel doesn't", () => {
    // a line of its own, outside any @media or @container
    // v3.6.0: less the room a phone's page has below it, 16px at the least; without the variable 88px and the safe area
    expect(HELP_ARTICLE_CSS).toMatch(/^\.rha-page\{padding-bottom:max\(16px, calc\(88px \+ env\(safe-area-inset-bottom, 0px\) - var\(--phone-page-room, 0px\)\)\)\}$/m);
    expect(HELP_ARTICLE_CSS.match(/\.rha-page\{[^}]*padding/g)).toHaveLength(1);
    expect(HELP_ARTICLE_CSS).not.toMatch(/\.rha-panel\{[^}]*padding-bottom:calc\(88px/);
  });
});
