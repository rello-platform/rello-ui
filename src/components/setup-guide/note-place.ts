/**
 * Where the guide's blue note goes so that it covers no text of the page (ruling 7093 Q, PATTERN-SETUP-GUIDE L18).
 *
 * The note keeps the place it had before (above the outline, else below, else pinned at the top) whenever nothing is
 * under it. With a tab row, a card or a field there, it takes another side: below, to the right, to the left. With
 * no clear side (usual on a phone) its words go into the guide's own card instead, and nothing lies on the page.
 *
 * Every candidate that needs room must lie inside the visible band. Above, below and pinned don't move with where the
 * band ENDS, and a phone (where the card ends the band) has no side candidates: a card that grows to hold the words
 * can only remove candidates, so the choice can't flip back and forth.
 *
 * Browser only, called from effects. Internal: exported from neither entry.
 */
import { NOTE_GAP, isShown, placeNote, type Box, type NotePlace } from "../way-there/way-there-parts";

export type GuideNotePlace =
  /** On the page, in a clear spot. */
  | { where: "page"; top: number; left: number; width: number; arrow: NotePlace["arrow"] }
  /** No clear side: the words go in the guide's card. */
  | { where: "card"; top: number; left: number; width: number }
  /** The section is off the screen and the note would lie over other words: not drawn until it is back. */
  | { where: "off"; top: number; left: number; width: number };

/** A side note narrower than this is too thin to read. */
const SIDE_MIN_WIDTH = 200;
const SIDE_MAX_WIDTH = 280;
const EDGE = 8;

/** Things a person reads or uses that are not text nodes. */
const CONTROLS = "input, select, textarea, button, [role='button'], [role='tab'], img, video, iframe, canvas";
const NOT_TEXT = "script, style, noscript, template, option";

const overlaps = (a: Box, b: Box): boolean =>
  a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

/**
 * The boxes of the page's words and controls inside `region` (viewport coordinates; it may reach off the screen),
 * outside the guide's own nodes (`skip`). A box of 1 px or less is text kept for screen readers.
 */
export function pageTextBoxes(skip: string, region: Box): Box[] {
  const boxes: Box[] = [];
  if (typeof document === "undefined" || !document.body) return boxes;
  const shown = new Map<Element, boolean>();
  const visible = (el: Element): boolean => {
    let v = shown.get(el);
    if (v === undefined) shown.set(el, (v = isShown(el, "[SetupGuide]")));
    return v;
  };
  const add = (r: DOMRect) => {
    const box = { top: r.top, left: r.left, width: r.width, height: r.height };
    if (box.width > 1 && box.height > 1 && overlaps(box, region)) boxes.push(box);
  };
  try {
    for (const el of Array.from(document.body.querySelectorAll(CONTROLS))) {
      if (el.closest(skip) || !visible(el)) continue;
      add(el.getBoundingClientRect());
    }
    const walker = document.createTreeWalker(document.body, 4 /* NodeFilter.SHOW_TEXT */);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!parent || !node.textContent?.trim() || parent.closest(skip) || parent.closest(NOT_TEXT)) continue;
      const around = parent.getBoundingClientRect();
      if (around.width <= 1 || around.height <= 1 || !overlaps(around, region) || !visible(parent)) continue;
      // The words' own boxes, not their block's: a short line in a wide paragraph leaves the rest of the line free.
      if (typeof range.getClientRects === "function") {
        range.selectNodeContents(node);
        for (const r of Array.from(range.getClientRects())) add(r);
      } else {
        add(around);
      }
    }
  } catch (err) {
    console.error("[SetupGuide] could not read what lies under the note", { err });
  }
  return boxes;
}

/** The note's height at `width`, read off the note itself; before it exists, a first guess it is re-placed from. */
export function noteHeightAt(note: HTMLElement | null, width: number): number {
  if (!note) return 140;
  const before = note.style.width;
  note.style.width = `${Math.round(width)}px`;
  const height = note.offsetHeight;
  note.style.width = before;
  return height || 140;
}

export function placeGuideNote(input: {
  ring: Box;
  /** The note's height at a width, in px. */
  heightAt: (width: number) => number;
  /** Its usual left edge and width. */
  left: number;
  width: number;
  bandTop: number;
  bandBottom: number;
  vw: number;
  vh: number;
  obstacles: Box[];
  /** Where the room to the right of the section ends: the window, or the guide's card standing there. */
  rightEdge?: number;
}): GuideNotePlace {
  const { ring, heightAt, left, width, bandTop, bandBottom, vw, vh, obstacles } = input;
  const h = heightAt(width);
  const usual = placeNote(ring, h, bandTop, bandBottom);
  const clear = (box: Box) => !obstacles.some((o) => overlaps(box, o));
  const inBand = (box: Box) => box.top >= bandTop + EDGE && box.top + box.height <= bandBottom - EDGE;

  // The section is off the screen: the note travels with it, as before, unless that would lay it over other words.
  if (ring.top >= vh || ring.top + ring.height <= 0) {
    const box = { top: usual.top, left, width, height: h };
    return clear(box) ? { where: "page", top: usual.top, left, width, arrow: usual.arrow } : { where: "off", top: usual.top, left, width };
  }

  const candidates: { box: Box; arrow: NotePlace["arrow"] }[] = [];
  const add = (top: number, at: number, w: number, arrow: NotePlace["arrow"], height = heightAt(w)) =>
    candidates.push({ box: { top, left: at, width: w, height }, arrow });
  add(usual.top, left, width, usual.arrow, h);
  add(ring.top - NOTE_GAP - h, left, width, "down", h);
  add(ring.top + ring.height + NOTE_GAP, left, width, "up", h);
  // Beside the section, level with its top; slid up where that would run off the bottom of the window.
  const sideTop = (w: number) => Math.max(bandTop + EDGE, Math.min(ring.top, bandBottom - EDGE - heightAt(w)));
  const rightAt = ring.left + ring.width + NOTE_GAP;
  const rightWidth = Math.min(SIDE_MAX_WIDTH, (input.rightEdge ?? vw) - rightAt - EDGE);
  if (rightWidth >= SIDE_MIN_WIDTH) add(sideTop(rightWidth), rightAt, rightWidth, "none");
  const leftWidth = Math.min(SIDE_MAX_WIDTH, ring.left - NOTE_GAP - EDGE);
  if (leftWidth >= SIDE_MIN_WIDTH) add(sideTop(leftWidth), ring.left - NOTE_GAP - leftWidth, leftWidth, "none");

  for (const { box, arrow } of candidates) {
    if (inBand(box) && clear(box)) return { where: "page", top: box.top, left: box.left, width: box.width, arrow };
  }
  return { where: "card", top: usual.top, left, width };
}
