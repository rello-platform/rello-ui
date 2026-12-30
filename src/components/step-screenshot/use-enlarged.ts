import * as React from "react";
import type { HelpImage } from "@rello-platform/help-content";
import { helpMarkerBox, safeHelpHref, type HelpMarkerBox } from "../../lib/help-article";

/*
 * The opened picture below 1280 px (v3.3.0, HELP PAGES 589): it is drawn larger than the screen and moved about in its
 * box. A desktop picture is drawn 1,800 px wide and a phone picture 500 px, never wider than its file, so the words in
 * it can be read. It opens with its first outline in the middle (top left when it has none), and the place the reader is
 * looking at is kept through a turn of the phone, another width and the "Whole picture" button. From 1280 px up, and
 * where the browser can't be asked how wide it is, the view is the one of v3.1.0, except that a first outline which
 * would be out of sight is brought into the box when the picture opens.
 */

/** Below this viewport width the opened picture is drawn large. */
export const HELP_ENLARGE_BELOW = 1280;
/** Below this one a picture that has a phone version opens as that (the same line as the article's own picture). */
const PHONE_BELOW = 640;
export const HELP_DRAWN_WIDTH = { desktop: 1800, phone: 500 } as const;
/** An outline larger than the box starts this far in from the box's edge instead of being centred. */
const EDGE = 12;

const narrower = (px: number): boolean => {
  try {
    return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(`(max-width: ${px - 0.02}px)`).matches;
  } catch (err) {
    console.error("[rello-ui.screenshot-lightbox] couldn't read the viewport width", { px, err });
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
  whole: boolean;
  toggleWhole: () => void;
  box: React.RefObject<HTMLDivElement | null>;
  /** The drawn width (px) and the shape of the picture shown, for the stylesheet. */
  style: React.CSSProperties;
  onScroll: () => void;
  onLoad: () => void;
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

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function useEnlarged(image: HelpImage, shown: boolean): Enlarged {
  const [opened, setOpened] = React.useState<Opened | null>(null);
  const [whole, setWhole] = React.useState(false);
  const box = React.useRef<HTMLDivElement>(null);
  /** The middle of what the reader is looking at, as fractions of the picture. */
  const place = React.useRef<{ x: number; y: number } | null>(null);
  /** Where we last put the box, so that our own scrolling is not taken for the reader's. */
  const put = React.useRef<{ left: number; top: number } | null>(null);
  /** From 1280 px up: the opened picture has had its one look for the outline. */
  const looked = React.useRef(false);

  const phoneFile = image?.phone && typeof image.phone === "object" && safeHelpHref(image.phone.src) ? image.phone : null;
  const phone = !!opened?.phone && !!phoneFile;
  const file = phone ? phoneFile : image?.desktop;
  const fileW = size(file?.w);
  const fileH = size(file?.h);

  useIsoLayoutEffect(() => {
    if (!shown) {
      setOpened(null);
      setWhole(false);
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

  const position = React.useCallback(() => {
    const el = box.current;
    const picture = el?.querySelector<HTMLElement>(".rha-iw");
    if (!el || !picture) return;
    const mode = el.dataset.size; // "full" or "whole" below 1280 px, none from there up
    const W = picture.offsetWidth;
    const H = picture.offsetHeight;
    if (!W || !H) return; // not laid out yet: tried again when the picture loads
    const cw = el.clientWidth;
    const ch = el.clientHeight;
    const m = firstRef.current;
    let at = place.current;
    if (!mode) {
      // From 1280 px up only the starting place is ours, once, and only for an outline that would be out of sight.
      if (looked.current) return;
      looked.current = true;
      if (!m || inSight(m, H, ch)) return;
      at = aim(m, W, H, cw, ch);
    } else if (!at) {
      at = m ? aim(m, W, H, cw, ch) : { x: cw / 2 / W, y: ch / 2 / H }; // no outline: the top left
      place.current = at;
    }
    el.scrollLeft = at.x * W - cw / 2;
    el.scrollTop = at.y * H - ch / 2;
    put.current = { left: el.scrollLeft, top: el.scrollTop };
  }, []);

  const large = !!opened?.large;
  useIsoLayoutEffect(() => {
    if (large && !whole) position();
  }, [large, whole, position]);

  React.useEffect(() => {
    if (!shown) return undefined;
    const onResize = () => {
      const next = narrower(HELP_ENLARGE_BELOW);
      setOpened((was) => (was && was.large !== next ? { ...was, large: next } : was));
      if (next) position();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [shown, position]);

  const onScroll = React.useCallback(() => {
    const el = box.current;
    const picture = el?.querySelector<HTMLElement>(".rha-iw");
    if (!el || !picture || el.dataset.size !== "full" || !picture.offsetWidth || !picture.offsetHeight) return;
    if (put.current && Math.abs(el.scrollLeft - put.current.left) < 1 && Math.abs(el.scrollTop - put.current.top) < 1) return;
    place.current = {
      x: (el.scrollLeft + el.clientWidth / 2) / picture.offsetWidth,
      y: (el.scrollTop + el.clientHeight / 2) / picture.offsetHeight,
    };
  }, []);

  const toggleWhole = React.useCallback(() => setWhole((was) => !was), []);
  const drawn = phone ? HELP_DRAWN_WIDTH.phone : HELP_DRAWN_WIDTH.desktop;
  const style = {
    "--rha-drawn": `${fileW ? Math.min(drawn, fileW) : drawn}px`,
    "--rha-file": `${fileW ?? drawn}px`,
    "--rha-shape": fileW && fileH ? fileW / fileH : 1.6,
  } as React.CSSProperties;

  return { opened: opened && { large: opened.large, phone }, whole, toggleWhole, box, style, onScroll, onLoad: position };
}
