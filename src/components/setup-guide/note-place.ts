/**
 * Where the guide's blue note goes so that it keeps off the words and controls we can find (ruling 7093 Q,
 * PATTERN-SETUP-GUIDE L18). Pictures drawn in CSS or SVG and sticky backgrounds are not among them.
 *
 * For a visible section it tries places inside the visible band and takes the first clear one. With none, the coaching
 * text shows in the guide's card.
 *   - Computer: the usual place (above the outline, else below, else pinned at the top), above, below, and any side
 *     that is wide enough. A blocked note whose section is off the screen is hidden.
 *   - Phone: above, below, or pinned while the section's top is in the band. With the section out of sight its words
 *     are in the card.
 *
 * On a phone the card ends the band, and the card is taller while it holds the words. A choice made from the card as it
 * stands would change the band that the next choice is made from (GD-10879: back and forth, on every frame). Two
 * things keep it still, and both must hold:
 *   - `bandBottom` is where the card (and the help button above it) would begin WITHOUT the words and the scroll cue
 *     (`cardTopWithout`), so the choice is the same whatever the card shows now.
 *   - No place on a phone moves with `bandBottom`. A shorter band only takes places away.
 *
 * Browser only, called from effects. Internal: exported from neither entry.
 */
import { NOTE_GAP, RING_PAD, isShown, placeNote, type Box, type NotePlace } from "../way-there/way-there-parts";

export type GuideNotePlace =
  /** On the page, in a clear spot. */
  | { where: "page"; top: number; left: number; width: number; arrow: NotePlace["arrow"] }
  /** No clear side: the words go in the guide's card. */
  | { where: "card"; top: number; left: number; width: number; arrow: "none" }
  /** Computer only: the section is off the screen and the note would lie over other words. Not drawn until it is back. */
  | { where: "off"; top: number; left: number; width: number; arrow: "none" };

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
 * outside the guide's own nodes (`skip`). A box of 1 px or less is left out (mostly text kept for screen readers). Not
 * seen: drawings in SVG or CSS, pictures set as a background, sticky backgrounds.
 */
export function pageTextBoxes(skip: string, region: Box): Box[] {
  const boxes: Box[] = [];
  const visible = (el: Element) => isShown(el, "[SetupGuide]");
  const counts = (r: DOMRect) => r.width > 1 && r.height > 1 && overlaps(r, region);
  const add = (r: DOMRect) => {
    if (counts(r)) boxes.push(r);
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
      // `display: contents` has no box of its own (0 by 0, and never "visible"): its words are judged by the box they sit in.
      let holder: Element = parent;
      let around = parent.getBoundingClientRect();
      while (!around.width && !around.height && holder.parentElement && window.getComputedStyle(holder).display === "contents") {
        holder = holder.parentElement;
        around = holder.getBoundingClientRect();
      }
      if (!counts(around) || !visible(holder)) continue;
      if (holder !== parent && window.getComputedStyle(parent).visibility !== "visible") continue;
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

/** The space above or below the words and the scroll cue in the card, less 1 px so that rounding never makes the card
 * look shorter than it would be. */
const IN_CARD_GAP = 7;

/** Where a phone's card would begin without the parts of it that `selector` finds (it is fixed at its bottom edge). */
export function cardTopWithout(card: Element, selector: string): number {
  const r = card.getBoundingClientRect();
  let natural = r.height + card.scrollHeight - card.clientHeight;
  for (const el of Array.from(card.querySelectorAll(selector))) natural -= el.getBoundingClientRect().height + IN_CARD_GAP;
  return r.bottom - Math.min(r.height, natural);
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
  vh: number;
  obstacles: Box[];
  /** Where the room to the right of the section ends: the window, or the guide's card standing there. */
  rightEdge: number;
  /** The guide's card ends the band (see the top of this file for what `bandBottom` must be then). */
  phone?: boolean;
}): GuideNotePlace {
  const { ring, heightAt, left, width, bandTop, bandBottom, vh, obstacles, rightEdge, phone } = input;
  const h = heightAt(width);
  const usual = placeNote(ring, h, bandTop, bandBottom);
  const clear = (box: Box) => !obstacles.some((o) => overlaps(box, o));
  const inBand = (box: Box) => box.top >= bandTop + EDGE && box.top + box.height <= bandBottom - EDGE;

  const at = { top: usual.top, left, width, arrow: "none" as const };
  const ringEnd = ring.top + ring.height;

  // Computer, the section is off the screen: the note travels with it, unless that would lay it over other words.
  if (!phone && (ring.top >= vh || ringEnd <= 0)) {
    return clear({ ...at, height: h }) ? { where: "page", ...at, arrow: usual.arrow } : { where: "off", ...at };
  }

  // Phone, the section is out of sight: the card says which way to scroll, and says the words too.
  const inset = RING_PAD + 1;
  if (phone && (ring.top + inset >= bandBottom || ringEnd - inset <= bandTop)) return { where: "card", ...at };

  /** The note there, if the place is in the band and clear. */
  const tryAt = (top: number, atLeft: number, w: number, arrow: NotePlace["arrow"], height = h): GuideNotePlace | false => {
    const box = { top, left: atLeft, width: w, height };
    return inBand(box) && clear(box) && { where: "page", top, left: atLeft, width: w, arrow };
  };
  // Beside the section, level with its top; slid up where that would run off the bottom of the window.
  const beside = (w: number, atLeft: number) => {
    if (w < SIDE_MIN_WIDTH) return false;
    const height = heightAt(w);
    return tryAt(Math.max(bandTop + EDGE, Math.min(ring.top, bandBottom - EDGE - height)), atLeft, w, "none", height);
  };
  const rightAt = ring.left + ring.width + NOTE_GAP;
  const leftWidth = Math.min(SIDE_MAX_WIDTH, ring.left - NOTE_GAP - EDGE);
  const pinned = bandTop + EDGE;

  return (
    (!phone && tryAt(usual.top, left, width, usual.arrow)) ||
    tryAt(ring.top - NOTE_GAP - h, left, width, "down") ||
    tryAt(ringEnd + NOTE_GAP, left, width, "up") ||
    (phone
      ? ring.top >= bandTop && tryAt(pinned, left, width, pinned + h + NOTE_GAP <= ring.top ? "down" : "none")
      : beside(Math.min(SIDE_MAX_WIDTH, rightEdge - rightAt - EDGE), rightAt) ||
        beside(leftWidth, ring.left - NOTE_GAP - leftWidth)) || { where: "card", ...at }
  );
}
