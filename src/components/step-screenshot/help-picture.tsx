"use client";

import * as React from "react";
import type { HelpImage } from "@rello-platform/help-content";
import { helpMarkerBox, safeHelpHref, type HelpMarkerBox } from "../../lib/help-article";

/*
 * A help picture with its markings laid on top (R-7: positions over the image, never drawn into it). The markings are
 * aria-hidden: the step's words carry the meaning. With a phone variant, phones get the phone picture and the desktop
 * markings are not laid over it (they were placed on the desktop picture).
 *
 * Numbers (R-105, Kelly 2026-12-11; R-105b): a picture with one marker draws it with no number (the box outline alone,
 * or the circle alone). The article and the Help tab panel draw no numbers at all. Only the full-screen view
 * (`numbers`) gives a picture with two or more markers a small number badge each, drawn OUTSIDE its marker, so it
 * never covers what the box holds, and clamped inside the picture's edges. The badge is a sibling of the marker (not
 * inside it) placed by --rha-x/--rha-y: CSS math over the picture's percent and the sheet's px sizes (--rha-mk-s,
 * --rha-mk-gap, --rha-ring-r), checked clear at the real widths below.
 */

type BadgeSide = "left" | "above" | "right" | "below";
/** Where the badge lines up along the marker's edge: its start (top or left), its centre (circles), or its end. */
type BadgeAlign = "start" | "center" | "end";
type Candidate = readonly [BadgeSide, BadgeAlign];

/**
 * The badge and ring sizes, px: one source for the sheet (help-styles.tsx prints them) and for the placement below.
 * The panel's are smaller (it already shrank the badge before R-105); the article and the full-screen view use the
 * default.
 */
export const HELP_MARKER_SIZES = {
  base: { badge: 22, gap: 6, ring: 13 },
  panel: { badge: 18, gap: 4, ring: 10 },
} as const;
type Sizes = { readonly badge: number; readonly gap: number; readonly ring: number };

/**
 * R-105c (KA, 2026-12-11): the full-screen view shows its numbers only when the viewport is at least this wide. Below
 * it the full-screen picture is 358–1248 px, and badges were read on words at 358, 736, 868 and 992 (Agent 2, units
 * 259/262); all 4 two-marker pictures are clear at 1280 and 1400. help-styles.tsx prints the media query from this.
 */
export const HELP_FULLSCREEN_NUMBERS_MIN_VIEWPORT = 1280;

/**
 * R-105d (KA, 2026-12-11): no numbers in any view; every picture shows its outlines and rings only. In the full-screen
 * view at 1280 and 1400 px, badge 1 of both account-menu pictures met the "M" of "Megan" when placed left of its ring
 * (a2-262), and placed below the ring it pushed badge 2 onto "Rate Widget" (a2-263). The badge machinery stays, off:
 * this one switch turns the full-screen view's numbers back on (still only at >= HELP_FULLSCREEN_NUMBERS_MIN_VIEWPORT).
 */
export const HELP_PICTURE_NUMBERS_ON = false;

/**
 * The picture widths, px, a placement must be clear at: the real places a picture is drawn WITH markers (KA ruling
 * R-105, prompt 258). The Help tab panel is the narrowest (320–380); the article column 358–760; the full-screen view
 * 1000–1400. Phones get the phone picture, which hides the desktop markers, so no narrower width is checked: a
 * narrower reference would push a badge off empty space and onto a label for a width nobody sees. The CSS clamps
 * still keep the badge inside the picture at any width.
 */
const CHECK_AT: readonly (readonly [Sizes, number])[] = [
  [HELP_MARKER_SIZES.panel, 320],
  [HELP_MARKER_SIZES.panel, 348],
  [HELP_MARKER_SIZES.panel, 380],
  [HELP_MARKER_SIZES.base, 358],
  [HELP_MARKER_SIZES.base, 700],
  [HELP_MARKER_SIZES.base, 760],
  [HELP_MARKER_SIZES.base, 1000],
  [HELP_MARKER_SIZES.base, 1400],
];

/**
 * Tried in this order; the first that covers no marker and no earlier badge at every CHECK_AT width wins. A box's
 * badge tries left first, so the badges of nested boxes sharing a left edge sit outside both.
 */
const BOX_CANDIDATES: readonly Candidate[] = [
  ["left", "start"],
  ["above", "start"],
  ["right", "start"],
  ["below", "start"],
  ["left", "end"],
  ["above", "end"],
  ["right", "end"],
  ["below", "end"],
];
/**
 * A circle points at a spot whose label is usually beside it (a menu row's words sit to its left), so its badge prefers
 * the empty space above the ring, then right of it, and only then left.
 */
const CIRCLE_CANDIDATES: readonly Candidate[] = [
  ["above", "center"],
  ["right", "center"],
  ["left", "center"],
  ["below", "center"],
  ["right", "start"],
  ["left", "start"],
  ["right", "end"],
  ["left", "end"],
];

/** Height over width of the picture; a picture with no usable size is taken as 16:10. */
function aspect(w: unknown, h: unknown): number {
  const ok = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;
  return ok(w) && ok(h) ? h / w : 0.625;
}

interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const clamp = (lo: number, v: number, hi: number) => Math.max(lo, Math.min(v, hi));
const overlapArea = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

/** The marker's own rectangle at a picture size: the box, or the circle's ring. */
function markerRect(m: HelpMarkerBox, W: number, H: number, z: Sizes): Rect {
  const x = (m.left / 100) * W;
  const y = (m.top / 100) * H;
  if (m.kind === "circle") return { x0: x - z.ring, y0: y - z.ring, x1: x + z.ring, y1: y + z.ring };
  return { x0: x, y0: y, x1: x + ((m.width ?? 0) / 100) * W, y1: y + ((m.height ?? 0) / 100) * H };
}

/**
 * The badge's top-left corner for a candidate, as px at one picture size (to choose) and as CSS (to draw). The two
 * are the same formula: percent of the picture, the marker's px pad (a circle's ring), the gap and the badge size,
 * clamped inside the picture.
 */
function along(m: HelpMarkerBox, axis: "x" | "y", align: BadgeAlign, unit: (pct: number) => string, S: string): string {
  const start = axis === "x" ? m.left : m.top;
  const size = (axis === "x" ? m.width : m.height) ?? 0;
  const P = unit(start);
  if (m.kind === "circle") {
    if (align === "start") return `calc(${P} - ${S})`;
    if (align === "end") return P;
    return `calc(${P} - ${S} / 2)`;
  }
  return align === "end" ? `calc(${unit(start + size)} - ${S})` : P;
}

function badgeCss(m: HelpMarkerBox, [side, align]: Candidate): { x: string; y: string } {
  const S = "var(--rha-mk-s, " + HELP_MARKER_SIZES.base.badge + "px)";
  const GAP = "var(--rha-mk-gap, " + HELP_MARKER_SIZES.base.gap + "px)";
  const pad = m.kind === "circle" ? "var(--rha-ring-r, " + HELP_MARKER_SIZES.base.ring + "px)" : "0px";
  const pct = (v: number) => `${Math.round(v * 1000) / 1000}%`;
  const L = pct(m.left);
  const T = pct(m.top);
  const R = pct(m.left + (m.width ?? 0));
  const B = pct(m.top + (m.height ?? 0));
  const inside = (v: string) => `clamp(0px, ${v}, calc(100% - ${S}))`;
  const ax = inside(along(m, "x", align, pct, S));
  const ay = inside(along(m, "y", align, pct, S));
  if (side === "left") return { x: `max(0px, calc(${L} - ${pad} - ${GAP} - ${S}))`, y: ay };
  if (side === "above") return { x: ax, y: `max(0px, calc(${T} - ${pad} - ${GAP} - ${S}))` };
  if (side === "right") return { x: `min(calc(100% - ${S}), calc(${R} + ${pad} + ${GAP}))`, y: ay };
  return { x: ax, y: `min(calc(100% - ${S}), calc(${B} + ${pad} + ${GAP}))` };
}

function badgeRect(m: HelpMarkerBox, [side, align]: Candidate, W: number, H: number, z: Sizes): Rect {
  const s = z.badge;
  const pad = m.kind === "circle" ? z.ring : 0;
  const L = (m.left / 100) * W;
  const T = (m.top / 100) * H;
  const R = ((m.left + (m.width ?? 0)) / 100) * W;
  const B = ((m.top + (m.height ?? 0)) / 100) * H;
  const alongPx = (axis: "x" | "y") => {
    const basis = axis === "x" ? W : H;
    const p = axis === "x" ? L : T;
    const end = axis === "x" ? R : B;
    const v = m.kind === "circle" ? (align === "start" ? p - s : align === "end" ? p : p - s / 2) : align === "end" ? end - s : p;
    return clamp(0, v, basis - s);
  };
  let x: number;
  let y: number;
  if (side === "left") [x, y] = [Math.max(0, L - pad - z.gap - s), alongPx("y")];
  else if (side === "above") [x, y] = [alongPx("x"), Math.max(0, T - pad - z.gap - s)];
  else if (side === "right") [x, y] = [Math.min(W - s, R + pad + z.gap), alongPx("y")];
  else [x, y] = [alongPx("x"), Math.min(H - s, B + pad + z.gap)];
  return { x0: x, y0: y, x1: x + s, y1: y + s };
}

/**
 * Chooses each numbered marker's badge place, in order. A place is clear when, at every CHECK_AT size, the badge covers
 * no marker (its own included) and no badge placed before it. With no clear place, the one covering the least wins.
 */
function placeBadges(markers: readonly HelpMarkerBox[], ar: number): (Candidate | null)[] {
  const placed: { m: HelpMarkerBox; c: Candidate }[] = [];
  return markers.map((m) => {
    if (m.n === null) return null;
    const candidates = m.kind === "circle" ? CIRCLE_CANDIDATES : BOX_CANDIDATES;
    let best: Candidate = candidates[0];
    let bestCover = Infinity;
    for (const c of candidates) {
      let cover = 0;
      for (const [z, W] of CHECK_AT) {
        const H = W * ar;
        const r = badgeRect(m, c, W, H, z);
        for (const o of markers) cover += overlapArea(r, markerRect(o, W, H, z));
        for (const p of placed) cover += overlapArea(r, badgeRect(p.m, p.c, W, H, z));
      }
      if (cover < bestCover) [best, bestCover] = [c, cover];
      if (cover === 0) break;
    }
    placed.push({ m, c: best });
    return best;
  });
}

/** The picture we can show, or null (a stand-in with no picture yet, or an address we won't load). */
export function usableHelpPicture(image: HelpImage | null | undefined): { src: string; w: number; h: number } | null {
  const d = image && typeof image === "object" ? image.desktop : null;
  if (!d || typeof d !== "object") return null;
  const src = safeHelpHref(d.src);
  if (!src) return null;
  return { src, w: d.w, h: d.h };
}

function dims(n: unknown): number | undefined {
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.round(n) : undefined;
}

/**
 * `numbers`: draw the number badges (pictures with two or more markers only). R-105b: only the full-screen view
 * passes it; in the article and the Help tab panel a picture shows its outlines and rings with no numbers, because in
 * a dense menu or tab bar no side of a marker is free of words at those widths. The step text carries the meaning.
 *
 * `onlyPhone` (v3.3.0): the phone picture at any width, with no markers (they were placed on the desktop one). The opened
 * view uses it so that a phone picture stays the phone picture when the phone is turned. Without a phone variant it is
 * ignored.
 */
export function HelpPicture({
  image,
  phone = true,
  eager = false,
  numbers = false,
  onlyPhone = false,
}: {
  image: HelpImage;
  phone?: boolean;
  eager?: boolean;
  numbers?: boolean;
  onlyPhone?: boolean;
}) {
  const desk = usableHelpPicture(image);
  if (!desk) return null;
  const phoneSrc = (phone || onlyPhone) && image.phone && typeof image.phone === "object" ? safeHelpHref(image.phone.src) : null;
  const alt = typeof image.alt === "string" ? image.alt : "";
  if (onlyPhone && phoneSrc) {
    return (
      <span className="rha-iw">
        <img src={phoneSrc} alt={alt} width={dims(image.phone?.w)} height={dims(image.phone?.h)} loading={eager ? "eager" : "lazy"} decoding="async" />
      </span>
    );
  }
  const img = (
    <img
      src={desk.src}
      alt={alt}
      width={dims(desk.w)}
      height={dims(desk.h)}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
  // The markers the picture actually draws (helpMarkerBox drops the ones the content checks would refuse).
  const markers = (Array.isArray(image.markers) ? image.markers.map(helpMarkerBox) : []).filter(
    (m): m is HelpMarkerBox => m !== null,
  );
  const numbered = numbers && markers.length >= 2;
  const places = numbered ? placeBadges(markers, aspect(desk.w, desk.h)) : [];
  return (
    <span className="rha-iw" data-has-phone={phoneSrc ? "" : undefined}>
      {phoneSrc ? (
        <picture>
          <source media="(max-width: 639.98px)" srcSet={phoneSrc} width={dims(image.phone?.w)} height={dims(image.phone?.h)} />
          {img}
        </picture>
      ) : (
        img
      )}
      {markers.map((m, i) => {
        const tag = m.n !== null ? String(m.n) : undefined;
        const mark =
          m.kind === "circle" ? (
            <span className="rha-ring" aria-hidden="true" data-marker={tag} style={{ left: `${m.left}%`, top: `${m.top}%` }} />
          ) : (
            <span
              className="rha-hl"
              aria-hidden="true"
              data-marker={tag}
              style={{ left: `${m.left}%`, top: `${m.top}%`, width: `${m.width}%`, height: `${m.height}%` }}
            />
          );
        const place = places[i];
        if (!numbered || m.n === null || !place) return <React.Fragment key={i}>{mark}</React.Fragment>;
        const at = badgeCss(m, place);
        return (
          <React.Fragment key={i}>
            {mark}
            <span
              className="rha-mk"
              aria-hidden="true"
              data-side={place.join("-")}
              style={{ "--rha-x": at.x, "--rha-y": at.y } as React.CSSProperties}
            >
              {m.n}
            </span>
          </React.Fragment>
        );
      })}
    </span>
  );
}
