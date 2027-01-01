import * as React from "react";
import type { HelpImage } from "@rello-platform/help-content";
import { helpMarkerBox, safeHelpHref, type HelpMarkerBox } from "../../lib/help-article";

/*
 * The opened picture below 1280 px (v3.3.0, HELP PAGES 589): it is drawn larger than the screen and moved about in its
 * box. A desktop picture is drawn 1,800 px wide and a phone picture 500 px, never wider than its file, so the words in
 * it can be read. It opens with its first outline in the middle (top left when it has none), and the place the reader is
 * looking at is kept through a turn of the phone, another width (on either side of 1280 px) and the "Whole picture"
 * button. From 1280 px up, and where the browser can't be asked how wide it is, the picture has the size it had in
 * v3.1.0, and a first outline which would be out of sight is brought into the box when it opens. A box smaller than its
 * picture takes the keys at every width.
 */

/** Below this viewport width the opened picture is drawn large. */
export const HELP_ENLARGE_BELOW = 1280;
/** Below this one a picture that has a phone version opens as that (the same line as the article's own picture). */
export const PHONE_BELOW = 640;
export const HELP_DRAWN_WIDTH = { desktop: 1800, phone: 500 } as const;
/** An outline larger than the box starts this far in from the box's edge instead of being centred. */
const EDGE = 12;

export const narrower = (px: number, who = "screenshot-lightbox"): boolean => {
  try {
    return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(`(max-width: ${px - 0.02}px)`).matches;
  } catch (err) {
    console.error(`[rello-ui.${who}] couldn't read the viewport width`, { px, err });
    return false;
  }
};

const size = (n: unknown): number | null => (typeof n === "number" && Number.isFinite(n) && n > 0 ? n : null);

interface Opened {
  /** Below 1280 px: the picture is large and the box scrolls. */
  large: boolean;
  /** Chosen when the view opens and held until it closes, so turning the phone never swaps the picture. */
  phone: boolean;
}

export interface Enlarged {
  /** Null until the view has been measured: nothing is drawn yet, so a phone never fetches a picture it won't show. */
  opened: Opened | null;
  /** The picture is larger than its box, so the box has to take the keys. */
  over: boolean;
  whole: boolean;
  toggleWhole: () => void;
  box: React.RefObject<HTMLDivElement | null>;
  /** The drawn width (px) and the shape of the picture shown, for the stylesheet. */
  style: React.CSSProperties;
  onScroll: () => void;
  onLoad: (e: React.SyntheticEvent) => void;
  onError: () => void;
}

/**
 * The point of the picture (fractions of it) to put in the middle of the box so that an outline is there: the outline's
 * own middle, or, where it is larger than the box, a point that starts it just inside the box's edge.
 */
function aim(m: HelpMarkerBox, W: number, H: number, cw: number, ch: number): { x: number; y: number } {
  const w = (m.width ?? 0) / 100;
  const h = (m.height ?? 0) / 100;
  const x = m.left / 100;
  const y = m.top / 100;
  return {
    x: w * W > cw ? (x * W - EDGE + cw / 2) / W : x + w / 2,
    y: h * H > ch ? (y * H - EDGE + ch / 2) / H : y + h / 2,
  };
}

/**
 * Is the whole outline in the box as it stands, before any scrolling? From 1280 px up the picture is never wider than
 * its box, so only its foot can be out of sight.
 */
const inSight = (m: HelpMarkerBox, H: number, ch: number): boolean => ((m.top + (m.height ?? 0)) / 100) * H <= ch;

/** The end of its way that the box stands at: 0 the start, 1 the end. None between them, or with nowhere to go. */
const endOf = (at: number, way: number): 0 | 1 | null => (way < 2 ? null : at < 1 ? 0 : at > way - 1 ? 1 : null);

/** Is this where a box that stood at `was` is left by a new layout: at the same spot, or cut to its new end? */
const leftAt = (was: number, way: number, at: number): boolean => Math.abs(at - Math.min(was, Math.max(0, way))) <= 1;

/** The sizes a scroll position belongs to: the picture's and the box's. */
const sizes = (el: HTMLElement, picture: HTMLElement): string =>
  `${picture.offsetWidth}x${picture.offsetHeight}x${el.clientWidth}x${el.clientHeight}`;

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function useEnlarged(image: HelpImage, shown: boolean): Enlarged {
  const [opened, setOpened] = React.useState<Opened | null>(null);
  const [whole, setWhole] = React.useState(false);
  const [over, setOver] = React.useState(false);
  /** The phone picture couldn't be loaded: the computer picture stands in for it until the view is closed. */
  const [broken, setBroken] = React.useState(false);
  /** The loaded file's own measures; they count over the data's. */
  const [loaded, setLoaded] = React.useState<{ phone: boolean; w: number; h: number } | null>(null);
  const box = React.useRef<HTMLDivElement>(null);
  /**
   * The middle of what the reader is looking at, as fractions of the picture, and the edge the box stands at, if any
   * (it counts over the middle). `aimedAt` marks a middle we chose.
   */
  const place = React.useRef<{ x: number; y: number; endX?: 0 | 1 | null; endY?: 0 | 1 | null; aimedAt?: string } | null>(null);
  /** Where we last put the box, so that our own scrolling is not taken for the reader's. */
  const put = React.useRef<{ left: number; top: number } | null>(null);
  /** Where the box stood at the last look, whoever put it there. */
  const stood = React.useRef({ left: 0, top: 0 });
  /** The sizes at the last look, so that the box shifting under a new layout is not taken for the reader's either. */
  const laid = React.useRef("");
  /** From 1280 px up: the loaded picture has had its one look for the outline. */
  const looked = React.useRef(false);
  /** The file the place and the look belong to. */
  const file = React.useRef<string | null>(null);

  const phoneFile = image?.phone && typeof image.phone === "object" && safeHelpHref(image.phone.src) ? image.phone : null;
  // A phone opening shows the phone picture below 1280 px only, and only if that file loads.
  const phone = !!opened?.large && opened.phone && !!phoneFile && !broken;
  const stated = phone ? phoneFile : image?.desktop;
  const measured = loaded?.phone === phone ? loaded : null;
  const fileW = size(measured?.w) ?? size(stated?.w);
  const fileH = size(measured?.h) ?? size(stated?.h);

  useIsoLayoutEffect(() => {
    if (!shown) {
      setOpened(null);
      setWhole(false);
      setBroken(false);
      setLoaded(null);
      place.current = null;
      looked.current = false;
      return undefined;
    }
    setOpened({ large: narrower(HELP_ENLARGE_BELOW), phone: narrower(PHONE_BELOW) });
    return undefined;
  }, [shown]);

  const first: HelpMarkerBox | null =
    !phone && Array.isArray(image?.markers) ? (image.markers.map(helpMarkerBox).find((m) => m !== null) ?? null) : null;
  const firstRef = React.useRef(first);
  firstRef.current = first;

  const arrange = React.useCallback(() => {
    const el = box.current;
    const picture = el?.querySelector<HTMLElement>(".rha-iw");
    const img = picture?.querySelector("img");
    if (!el || !picture || !img) return;
    const W = picture.offsetWidth;
    const H = picture.offsetHeight;
    const cw = el.clientWidth;
    const ch = el.clientHeight;
    if (!W || !H || !cw || !ch) return; // not laid out yet: tried again when the picture loads
    setOver(W > cw || H > ch);
    if (file.current !== img.getAttribute("src")) {
      file.current = img.getAttribute("src"); // another file starts as if just opened
      place.current = null;
      looked.current = false;
      el.scrollLeft = el.scrollTop = 0; // the box is the same one, and stands where the last file left it
    }
    const mode = el.dataset.size; // "full" or "whole" below 1280 px, none from there up (a whole picture can't move)
    const m = firstRef.current;
    const sized = `${W}x${H}`;
    let at = place.current;
    // The reader's own place always counts; one we chose is worked out again for a picture of another size.
    if (!at || (at.aimedAt && at.aimedAt !== sized)) {
      if (!mode) {
        // From 1280 px up only the starting place is ours, and only for an outline that would be out of sight.
        if (looked.current) return;
        looked.current = img.complete;
        if (!m || inSight(m, H, ch)) return;
      }
      at = { ...(m ? aim(m, W, H, cw, ch) : { x: cw / 2 / W, y: ch / 2 / H }), aimedAt: sized }; // no outline: top left
      if (mode) place.current = at; // from 1280 px up nothing of ours is held: the loaded picture is looked at once
    }
    el.scrollLeft = typeof at.endX === "number" ? at.endX * (W - cw) : at.x * W - cw / 2;
    el.scrollTop = typeof at.endY === "number" ? at.endY * (H - ch) : at.y * H - ch / 2;
  }, []);

  const position = React.useCallback(() => {
    arrange();
    // Wherever the box stands now, moved by us or clamped by the browser, the reader didn't put it there.
    const el = box.current;
    const picture = el?.querySelector<HTMLElement>(".rha-iw");
    if (!el || !picture) return;
    put.current = stood.current = { left: el.scrollLeft, top: el.scrollTop };
    laid.current = sizes(el, picture);
  }, [arrange]);

  useIsoLayoutEffect(() => {
    if (opened) position();
  }, [opened, whole, phone, loaded, position]);

  React.useEffect(() => {
    if (!shown) return undefined;
    const onResize = () => {
      const next = narrower(HELP_ENLARGE_BELOW);
      setOpened((was) => (was && was.large !== next ? { ...was, large: next } : was));
      position();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [shown, position]);

  const onScroll = React.useCallback(() => {
    const el = box.current;
    const picture = el?.querySelector<HTMLElement>(".rha-iw");
    if (!el || !picture || el.dataset.size === "whole" || !picture.offsetWidth || !picture.offsetHeight) return;
    const was = stood.current;
    const wayX = picture.offsetWidth - el.clientWidth;
    const wayY = picture.offsetHeight - el.clientHeight;
    stood.current = { left: el.scrollLeft, top: el.scrollTop };
    const relaid = laid.current !== sizes(el, picture);
    laid.current = sizes(el, picture);
    const stillX = relaid ? leftAt(was.left, wayX, el.scrollLeft) : el.scrollLeft === was.left;
    const stillY = relaid ? leftAt(was.top, wayY, el.scrollTop) : el.scrollTop === was.top;
    // The layout moved the box (WebKit says so before "resize"). A box anywhere else was moved by the reader.
    if (stillX && stillY) return;
    if (put.current && Math.abs(el.scrollLeft - put.current.left) < 1 && Math.abs(el.scrollTop - put.current.top) < 1) return;
    put.current = null; // the reader has moved: coming back to where we put it is theirs too
    const had = place.current;
    // A side the reader didn't move along keeps their middle, for as many moves as it takes: a layout may have cut the box
    // short of it. A middle we chose gives way to what is in sight, unless this very layout cut it.
    const kept = (still: boolean, before: number, at: number) => still && (!had?.aimedAt || at !== before);
    place.current = {
      x: had && kept(stillX, was.left, el.scrollLeft) ? had.x : (el.scrollLeft + el.clientWidth / 2) / picture.offsetWidth,
      y: had && kept(stillY, was.top, el.scrollTop) ? had.y : (el.scrollTop + el.clientHeight / 2) / picture.offsetHeight,
      // A side the reader didn't move along has the edge it had, or none.
      endX: stillX ? had?.endX : endOf(el.scrollLeft, wayX),
      endY: stillY ? had?.endY : endOf(el.scrollTop, wayY),
    };
  }, []);

  const toggleWhole = React.useCallback(() => setWhole((was) => !was), []);
  const onLoad = (e: React.SyntheticEvent) => {
    const img = e.target as HTMLImageElement;
    setLoaded({ phone, w: img.naturalWidth, h: img.naturalHeight });
  };
  const onError = () => {
    if (!phone) return;
    console.error("[rello-ui.screenshot-lightbox] the phone picture couldn't be loaded; showing the computer one", { src: phoneFile?.src });
    setBroken(true);
  };
  const drawn = phone ? HELP_DRAWN_WIDTH.phone : HELP_DRAWN_WIDTH.desktop;
  const style = {
    "--rha-drawn": `${fileW ? Math.min(drawn, fileW) : drawn}px`,
    "--rha-file": `${fileW ?? drawn}px`,
    "--rha-shape": fileW && fileH ? fileW / fileH : 1.6,
  } as React.CSSProperties;

  return { opened: opened && { large: opened.large, phone }, over, whole, toggleWhole, box, style, onScroll, onLoad, onError };
}
