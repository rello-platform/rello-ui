/**
 * 7176 (ruling 7093 AG, GD-10879): on a phone the guide's card ends the band the note may use, and the card is taller
 * while it holds the note's words. So each choice changes the band that the next one is made from. These cases run
 * that circle, many times, and ask that it stands still.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cardTopWithout, pageTextBoxes, placeGuideNote, type GuideNotePlace } from "./note-place";
import type { Box } from "../way-there/way-there-parts";

const VW = 390;
const box = (top: number, height: number, left = 20, width = 260): Box => ({ top, left, width, height });

interface Phone {
  vh: number;
  ring: Box;
  h: number;
  obstacles: Box[];
  /** The card's top: words on the page (a shorter card), and words in it. */
  tall: number;
  short: number;
  bandTop?: number;
}

const choose = (p: Phone, bandBottom: number): GuideNotePlace =>
  placeGuideNote({
    ring: p.ring,
    heightAt: () => p.h,
    left: 12,
    width: VW - 24,
    bandTop: p.bandTop ?? 0,
    bandBottom,
    rightEdge: VW,
    vh: p.vh,
    obstacles: p.obstacles,
    phone: true,
  });

/** What is on the screen: where the words are, and the note's place when it is on the page. */
const seen = (n: GuideNotePlace) => (n.where === "page" ? `page ${n.top} ${n.left}` : n.where);
/** The choice made from a card of either height, applied, and made again. */
const circle = (p: Phone, start: number, turns = 8): string[] => {
  const out: string[] = [];
  for (let i = 0, band = start; i < turns; i++) {
    const n = choose(p, band);
    out.push(seen(n));
    band = n.where === "card" ? p.short : p.tall;
  }
  return out;
};
const changes = (a: string[]) => a.filter((v, i) => i > 0 && v !== a[i - 1]).length;

/** The auditor's still page: 390 x 780, section top 141, a field in it, Save 20 px below it, a note of 131 px. */
const AUDITOR: Phone = {
  vh: 780,
  ring: { left: 9, top: 135, width: 372, height: 52 },
  h: 131,
  obstacles: [box(141, 24), box(201, 40)],
  tall: 411,
  short: 302,
};

describe("7176 AG: on a phone the note's place stands still", () => {
  it("the auditor's page: one choice from either height of the card, and it stays", () => {
    expect(circle(AUDITOR, AUDITOR.short)).toEqual(Array(8).fill("page 8 12"));
    expect(circle(AUDITOR, AUDITOR.tall)).toEqual(Array(8).fill("page 8 12"));
  });

  it("many sections, notes, obstacles and cards: applied and made again, the choice never changes twice", () => {
    // A small seeded generator, so that a red run can be read again.
    let s = 7176;
    const rnd = (a: number, b: number) => {
      s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
      return Math.round(a + ((s >> 8) / 0x7fffff) * (b - a));
    };
    const count = { card: 0, page: 0, off: 0 };
    const restless: unknown[] = [];
    for (let i = 0; i < 40_000; i++) {
      const vh = rnd(480, 960);
      const tall = rnd(Math.round(vh * 0.3), vh - 120);
      const ring = { left: rnd(4, 200), top: rnd(-260, vh + 80), width: 0, height: rnd(24, 300) };
      ring.width = rnd(60, VW - 4 - ring.left > 60 ? VW - 4 - ring.left : 61);
      const p: Phone = {
        vh,
        ring,
        h: rnd(40, 260),
        obstacles: Array.from({ length: rnd(0, 5) }, () => box(rnd(-60, vh), rnd(10, 90), rnd(0, 200), rnd(30, 300))),
        tall,
        short: rnd(Math.round(vh * 0.3) - 40, tall),
        bandTop: rnd(0, 3) === 0 ? rnd(0, 90) : 0,
      };
      for (const start of [p.short, p.tall]) {
        const c = circle(p, start);
        if (changes(c) > 1 || c[6] !== c[7]) restless.push({ p, c });
      }
      count[choose(p, p.tall).where]++;
    }
    expect(restless.slice(0, 1)).toEqual([]);
    // The cases reach both outcomes, or the property says nothing.
    expect(count.page).toBeGreaterThan(5_000);
    expect(count.card).toBeGreaterThan(5_000);
  });

  it("a shorter band only takes places away: none appears, and none moves", () => {
    for (let bandBottom = 700; bandBottom >= 60; bandBottom -= 5) {
      const n = choose({ ...AUDITOR, obstacles: [box(141, 24)] }, bandBottom);
      // below (199) while it fits, then pinned (8) while it fits, then the card
      expect(seen(n), `band ${bandBottom}`).toBe(bandBottom >= 338 ? "page 199 12" : bandBottom >= 147 ? "page 8 12" : "card");
    }
  });

  it("no place beside a narrow section on a phone: a side note's top moves with the end of the band", () => {
    // Clear to the right of it (from 104 px on), and nowhere else.
    const p = { ...AUDITOR, ring: { left: 12, top: 135, width: 80, height: 52 }, obstacles: [box(8, 120), box(141, 24, 20, 60), box(201, 40, 20, 60)] };
    expect(seen(choose(p, 411))).toBe("card");
  });

  it("above, below and pinned are places of their own", () => {
    const ring = { left: 9, top: 300, width: 372, height: 52 };
    expect(seen(choose({ ...AUDITOR, ring, obstacles: [] }, 600))).toBe("page 157 12");
    expect(seen(choose({ ...AUDITOR, ring, obstacles: [box(250, 20)] }, 600))).toBe("page 364 12");
    expect(seen(choose({ ...AUDITOR, ring, obstacles: [box(250, 20), box(400, 20)] }, 600))).toBe("page 8 12");
    // pinned only while the section's top is in the band
    expect(seen(choose({ ...AUDITOR, ring: { ...ring, top: -20 }, obstacles: [box(100, 20)] }, 600))).toBe("card");
  });
});

describe("7176 AG: the card as it would be without the words", () => {
  const card = (height: number, content: number, parts: number[]) => {
    const el = document.createElement("div");
    const rect = (h: number, bottom: number) => ({ top: bottom - h, bottom, height: h, left: 0, right: 300, width: 300 }) as DOMRect;
    el.getBoundingClientRect = () => rect(height, 768);
    Object.defineProperty(el, "clientHeight", { value: height - 2 });
    Object.defineProperty(el, "scrollHeight", { value: content });
    for (const h of parts) {
      const part = document.createElement("p");
      part.getBoundingClientRect = () => rect(h, 0);
      el.appendChild(part);
    }
    return el;
  };
  it("is shorter by them, each with its space", () => {
    expect(cardTopWithout(card(400, 398, []), "p")).toBe(368);
    expect(cardTopWithout(card(400, 398, [93]), "p")).toBe(468);
    expect(cardTopWithout(card(400, 398, [93, 43]), "p")).toBe(518);
  });
  it("at its greatest height, only by what it doesn't need", () => {
    // 598 of content and 2 of border in a card of 400: 100 less still fills it, 300 less leaves 300
    expect(cardTopWithout(card(400, 598, [93]), "p")).toBe(368);
    expect(cardTopWithout(card(400, 598, [293]), "p")).toBe(468);
  });
});

describe("7176 AH: a section off the screen", () => {
  const above = { left: 9, top: -60, width: 372, height: 52 };

  it("phone: with other words where the note would lie, its words stay in the card", () => {
    expect(seen(choose({ ...AUDITOR, ring: above, obstacles: [box(20, 40)] }, 411))).toBe("card");
    expect(seen(choose({ ...AUDITOR, ring: { ...above, top: 790 }, obstacles: [box(680, 40)] }, 411))).toBe("card");
  });

  it("computer: the note is not drawn until the section is back, as before", () => {
    const n = placeGuideNote({
      ring: above,
      heightAt: () => 131,
      left: 12,
      width: 366,
      bandTop: 0,
      bandBottom: 800,
      rightEdge: 1280,
      vh: 800,
      obstacles: [box(20, 40)],
    });
    expect(n.where).toBe("off");
  });
});

describe("7176 AK: words inside display: contents", () => {
  const REGION = { top: 0, left: 0, width: 390, height: 800 };
  const rects = new Map<Element, Box>();
  const rect = (b: Box) => ({ ...b, x: b.left, y: b.top, right: b.left + b.width, bottom: b.top + b.height, toJSON: () => ({}) }) as DOMRect;
  const realRange = Object.getOwnPropertyDescriptor(Range.prototype, "getClientRects");

  function show(html: string, glyphs: Box, holder: Box) {
    document.body.innerHTML = html;
    rects.clear();
    rects.set(document.querySelector("#holder")!, holder);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return rect(rects.get(this) ?? { top: 0, left: 0, width: 0, height: 0 });
    });
    // The words' own boxes: what a browser gives for the text, whatever its parent's box.
    Range.prototype.getClientRects = () => [rect(glyphs)] as unknown as DOMRectList;
    return pageTextBoxes("[data-own]", REGION).map(({ top, left, width, height }) => ({ top, left, width, height }));
  }

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
    if (realRange) Object.defineProperty(Range.prototype, "getClientRects", realRange);
    // @ts-expect-error jsdom may have none; the tests add one
    else delete Range.prototype.getClientRects;
  });

  const GLYPHS = box(200, 18, 30, 60);
  const HOLDER = box(200, 24, 30, 150);

  it("count, by their own boxes, one wrapper deep or two", () => {
    expect(show('<div id="holder"><span style="display:contents">Tab</span></div>', GLYPHS, HOLDER)).toEqual([GLYPHS]);
    expect(show('<div id="holder"><b style="display:contents"><i style="display:contents">Tab</i></b></div>', GLYPHS, HOLDER)).toEqual([GLYPHS]);
  });

  it("don't count when they can't be seen, or are kept for screen readers", () => {
    expect(show('<div id="holder"><span style="display:contents;visibility:hidden">Tab</span></div>', GLYPHS, HOLDER)).toEqual([]);
    expect(show('<div id="holder" style="display:none"><span style="display:contents">Tab</span></div>', GLYPHS, HOLDER)).toEqual([]);
    expect(show('<div id="holder"><span style="display:contents">Tab</span></div>', GLYPHS, box(200, 1, 30, 1))).toEqual([]);
  });

  it("an empty box that is not display: contents is still passed over", () => {
    expect(show('<div id="holder"><span>Tab</span></div>', GLYPHS, HOLDER)).toEqual([]);
  });
});
