"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { WAY_THERE_DEFAULT_COPY } from "../../lib/help-home";

/*
 * The way there (R-19): the one copy of the Setup Guide's outline, fade, note and up/down scroll cue, moved
 * here from SetupGuide.tsx in v2.66.0 (HELP PAGES P-7) so the help side reuses it instead of copying it. SetupGuide and
 * WayThere both draw with these pieces; SetupGuide's markup, styles and behaviour are unchanged by the move.
 *
 * Internal: exported from neither entry. Targets are found by the app's existing `data-guide="<key>"` attribute.
 * Every overlay is `pointer-events: none`: nothing on the page is ever blocked (WayThere's own close button on its note
 * is the one thing that takes a press).
 */

export type Box = { top: number; left: number; width: number; height: number };
export type Direction = "up" | "down";

/** The gap between the note and the outlined section. */
export const NOTE_GAP = 12;
/** How far the outline sits outside the section. */
export const RING_PAD = 6;

/* ─── Styles (tokens only, every var() with a fallback). SetupGuide composes these into its own sheet in place. ─── */

/** The fade, the outline and the note. */
export const WAY_THERE_OVERLAY_CSS = `.sg-fade{position:fixed;inset:0;z-index:calc(var(--z-overlay, 40) - 1);background:var(--background, #FAFBFC);opacity:.6;pointer-events:none}
.sg-ring{position:fixed;z-index:calc(var(--z-overlay, 40) + 1);border:3px solid var(--brand-primary, #3B5998);border-radius:12px;box-shadow:0 0 0 4px var(--brand-primary-light, rgba(59, 89, 152, 0.15));pointer-events:none}
.sg-note{position:fixed;z-index:calc(var(--z-overlay, 40) + 2);box-sizing:border-box;background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);border-radius:10px;padding:12px 14px;font-size:14px;line-height:1.45;box-shadow:var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1));pointer-events:none;text-align:left}
.sg-note b{display:block}
.sg-note p{margin:2px 0 0}
.sg-note ol{margin:4px 0 0;padding-left:20px;list-style:decimal}
.sg-note::after{content:"";position:absolute;left:24px;border:7px solid transparent}
.sg-note[data-arrow="down"]::after{bottom:-7px;border-bottom:0;border-top-color:var(--brand-primary, #3B5998)}
.sg-note[data-arrow="up"]::after{top:-7px;border-top:0;border-bottom-color:var(--brand-primary, #3B5998)}`;

/** The scroll cue button. */
export const WAY_THERE_CUE_CSS = `.sg-where{width:100%;min-height:44px;margin-top:8px;border:1px dashed var(--brand-primary, #3B5998);background:var(--brand-primary-light, rgba(59, 89, 152, 0.15));color:var(--brand-primary, #3B5998);font:inherit;font-size:14px;font-weight:700;border-radius:8px;cursor:pointer}`;

/* ─── DOM helpers (browser only; called from effects and handlers) ─── */

type CheckVisibility = (options?: { visibilityProperty?: boolean; checkVisibilityCSS?: boolean }) => boolean;

/**
 * Shown = rendered AND not `visibility: hidden` (A4-2: a Tailwind `invisible` copy of a key must not take the pulse
 * from the visible one). Uses `checkVisibility({ visibilityProperty: true })` where the browser has it; elsewhere
 * (Safari before 17.4, jsdom) it reads the computed styles: `visibility` is inherited, `display: none` is checked
 * on the element and each ancestor.
 */
export function isShown(el: Element, tag: string): boolean {
  const check = (el as Element & { checkVisibility?: CheckVisibility }).checkVisibility;
  if (typeof check === "function") {
    try {
      return check.call(el, { visibilityProperty: true, checkVisibilityCSS: true });
    } catch (err) {
      console.warn(`${tag} checkVisibility failed; reading computed styles instead`, { err });
    }
  }
  try {
    const visibility = window.getComputedStyle(el).visibility;
    if (visibility === "hidden" || visibility === "collapse") return false;
    for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
      if (window.getComputedStyle(n).display === "none") return false;
    }
  } catch (err) {
    console.warn(`${tag} could not read computed styles; treating the element as shown`, { err });
  }
  return true;
}

const warnedKeys = new Map<string, Set<string>>();

/**
 * The first visible `[data-guide="<key>"]` on the page that is not inside `[skipWithin]` (the caller's own nodes).
 * `tag` prefixes its one log line per bad key ("[SetupGuide]", "[rello-ui.way-there]").
 */
export function findGuideEl(key: unknown, skipWithin: string, tag: string): HTMLElement | null {
  if (typeof key !== "string" || key.trim() === "") return null;
  let nodes: HTMLElement[];
  try {
    nodes = Array.from(document.querySelectorAll<HTMLElement>(`[data-guide="${key.replace(/["\\]/g, "\\$&")}"]`));
  } catch (err) {
    let seen = warnedKeys.get(tag);
    if (!seen) warnedKeys.set(tag, (seen = new Set()));
    if (!seen.has(key)) {
      seen.add(key);
      console.error(`${tag} could not look up a data-guide key`, { key, err });
    }
    return null;
  }
  for (const el of nodes) {
    if (el.closest(skipWithin)) continue;
    if (isShown(el, tag)) return el;
  }
  return null;
}

export function boxOf(el: Element): Box {
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

/**
 * Where on screen `el` could be seen: the window, narrowed by any clipping ancestor (a scrolling panel) and, on a
 * phone, ending at the top of the bottom card. On a computer the guide sits beside the page, so only the edges count.
 */
export function visibleBand(el: Element, phoneCardTop: number | null): { top: number; bottom: number } {
  let top = 0;
  let bottom = window.innerHeight || document.documentElement.clientHeight || 0;
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    let overflowY = "";
    try {
      overflowY = window.getComputedStyle(p).overflowY;
    } catch {
      overflowY = "";
    }
    if (overflowY === "auto" || overflowY === "scroll" || overflowY === "hidden" || overflowY === "clip") {
      const r = p.getBoundingClientRect();
      if (r.height > 0) {
        top = Math.max(top, r.top);
        bottom = Math.min(bottom, r.bottom);
      }
    }
  }
  if (phoneCardTop !== null && phoneCardTop < bottom) bottom = Math.max(top, phoneCardTop);
  return { top, bottom };
}

/** "up" / "down" only when `el` is ENTIRELY out of the visible band (K-1623). Partly visible → null. */
export function directionFor(el: Element, band: { top: number; bottom: number }): Direction | null {
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return null;
  if (r.bottom <= band.top + 1) return "up";
  if (r.top >= band.bottom - 1) return "down";
  return null;
}

export type NotePlace = { top: number; arrow: "down" | "up" | "none" };

/**
 * The coach note goes above the section. With no room above: below it, if that fits in what is visible; otherwise
 * (a section at the top of the page on a phone) pinned to the top of the visible area while the section's top is on
 * screen, so the tip is never hidden behind the bottom card or off the top of the screen.
 */
export function placeNote(ring: Box, noteH: number, bandTop: number, bandBottom: number): NotePlace {
  const above = ring.top - NOTE_GAP - noteH;
  if (above >= bandTop + 8) return { top: above, arrow: "down" };
  const below = ring.top + ring.height + NOTE_GAP;
  if (below + noteH <= bandBottom - 8) return { top: below, arrow: "up" };
  if (ring.top >= bandTop && ring.top < bandBottom) {
    const top = bandTop + 8;
    return { top, arrow: top + noteH + NOTE_GAP <= ring.top ? "down" : "none" };
  }
  return { top: above, arrow: "down" };
}

export function px(n: number): string {
  return `${Math.round(n)}px`;
}

/** The fade over the page, with holes for the section being filled in and the docked guide. */
export function fadeClipPath(vw: number, vh: number, holes: Box[]): string {
  const pts: string[] = ["0px 0px", `${px(vw)} 0px`, `${px(vw)} ${px(vh)}`, `0px ${px(vh)}`, "0px 0px"];
  for (const h of holes) {
    const x1 = px(h.left);
    const y1 = px(h.top);
    const x2 = px(h.left + h.width);
    const y2 = px(h.top + h.height);
    pts.push(`${x1} ${y1}`, `${x1} ${y2}`, `${x2} ${y2}`, `${x2} ${y1}`, `${x1} ${y1}`, "0px 0px");
  }
  return `polygon(evenodd, ${pts.join(", ")})`;
}

/** The outline's box: the section plus RING_PAD on every side. */
export function ringAround(s: Box): Box {
  return { top: s.top - RING_PAD, left: s.left - RING_PAD, width: s.width + RING_PAD * 2, height: s.height + RING_PAD * 2 };
}

/* ─── The pieces ─── */

/** The fade over the rest of the page. `mark` names its data attribute (`data-<mark>-fade`). */
export function WayThereFade({ mark, vw, vh, holes }: { mark: string; vw: number; vh: number; holes: Box[] }) {
  return <div className="sg-fade" aria-hidden="true" {...{ [`data-${mark}-fade`]: "" }} style={{ clipPath: fadeClipPath(vw, vh, holes) }} />;
}

/** The outline around the target. `pulse`: a gentle pulse that settles to the steady outline (help side only). */
export function WayThereRing({ mark, ring, pulse }: { mark: string; ring: Box; pulse?: boolean }) {
  return (
    <div
      className="sg-ring"
      aria-hidden="true"
      {...{ [`data-${mark}-ring`]: "" }}
      data-pulse={pulse ? "settle" : undefined}
      style={{ top: ring.top, left: ring.left, width: ring.width, height: ring.height }}
    />
  );
}

/** The note above (or below) the outline. Its words are the caller's. */
export const WayThereNote = React.forwardRef<
  HTMLDivElement,
  {
    label: string;
    arrow: NotePlace["arrow"];
    top: number;
    left: number;
    width: number;
    /** Kept in the page to be measured, but neither seen nor read (7152: no clear place for it). */
    veiled?: boolean;
    className?: string;
    children: React.ReactNode;
  }
>(function WayThereNote({ label, arrow, top, left, width, veiled, className, children }, ref) {
  return (
    <div ref={ref} className={cn("sg-note", className)} role="note" aria-label={label} data-arrow={arrow} style={{ top, left, width, visibility: veiled ? "hidden" : undefined }}>
      {children}
    </div>
  );
});

/** The Setup Guide's scroll cue, its words from WAY_THERE_DEFAULT_COPY (R-19 amended: reused, never copied). */
export function WayThereCue({
  dir,
  onClick,
  className,
  copy = WAY_THERE_DEFAULT_COPY,
}: {
  dir: Direction;
  onClick: () => void;
  className?: string;
  copy?: Pick<typeof WAY_THERE_DEFAULT_COPY, "scrollUp" | "scrollDown">;
}) {
  return (
    <button type="button" className={cn("sg-where", className)} data-dir={className ? dir : undefined} onClick={onClick}>
      {dir === "up" ? copy.scrollUp : copy.scrollDown}
    </button>
  );
}
