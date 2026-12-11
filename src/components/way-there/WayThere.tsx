"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { WAY_THERE_DEFAULT_COPY, type WayThereCopy } from "../../lib/help-home";
import { resolveHelpCopy } from "../../lib/help-article";
import { CloseIcon } from "../help-article/help-icons";
import {
  NOTE_GAP,
  WAY_THERE_CUE_CSS,
  WAY_THERE_OVERLAY_CSS,
  WayThereCue,
  WayThereFade,
  WayThereNote,
  WayThereRing,
  boxOf,
  directionFor,
  findGuideEl,
  placeNote,
  px,
  ringAround,
  visibleBand,
  type Box,
  type Direction,
} from "./way-there-parts";

/*
 * WayThere (v2.66.0, HELP PAGES P-7; KA ruling R-19, approved by Kelly with no mockup: "it must look as the Setup Guide
 * does"). After a help article's "Take me there" has navigated, the app hands this the step's guide key; it points at
 * `[data-guide="<key>"]` exactly as the Setup Guide does, with the Setup Guide's own pieces (way-there-parts.tsx):
 *   - the target is scrolled into view once, outlined, and the rest of the page fades; a note above it names the step;
 *   - the outline pulses gently a few times and settles to a steady outline (none under prefers-reduced-motion);
 *   - when the reader scrolls it off-screen, the Setup Guide's own up/down scroll cue (WAY_THERE_DEFAULT_COPY) shows at
 *     that edge of the screen; pressing it brings the target back;
 *   - nothing is blocked: the fade, outline and note are pointer-events none. Escape calls `onDismiss`, and so does the
 *     close button on the note (v2.67.0, R-96), the only part that takes pointer events; no `onDismiss`, no button.
 *     The button is on the note, so while the target is scrolled off-screen the cue brings both back.
 * A key that isn't on the page shows nothing (R-19: never a broken pointer); after `findForMs` it is logged once and
 * `onMissing` is called, and it is still shown if it appears later. The app clears it by passing `guide={null}`.
 *
 * R-5: takes everything as props; fetches nothing, reads no env.
 */

export interface WayThereProps {
  /** The app's `data-guide` key to point at (HelpGoTo.guide). null or empty: nothing is shown. */
  guide: string | null;
  /** The note's first line, e.g. the step's title (HelpArticle `onGoTo`'s second argument). */
  title: string;
  /** More words under the title. */
  tip?: string;
  /** The reader pressed Escape or the note's close button. The app clears `guide`. Without it there is no button. */
  onDismiss?: () => void;
  /** The key wasn't on the page within `findForMs`. Called once per key. */
  onMissing?: (guide: string) => void;
  /** Default 4000. */
  findForMs?: number;
  copy?: Partial<WayThereCopy>;
}

const OWN = "data-way-there-own";
const MARK = "way-there";
const TAG = "[rello-ui.way-there]";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/** WayThere's own additions to the shared sheet: the cue on the page's edge, the note's close button, the pulse. */
const WAY_THERE_CSS = `${WAY_THERE_OVERLAY_CSS}
${WAY_THERE_CUE_CSS}
.sg-where.wt-cue{position:fixed;left:50%;transform:translateX(-50%);z-index:calc(var(--z-overlay, 40) + 3);width:auto;max-width:calc(100vw - 32px);margin:0;padding:0 18px;background:var(--card-background, #FFFFFF);box-shadow:var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1))}
.sg-where.wt-cue[data-dir="up"]{top:calc(env(safe-area-inset-top, 0px) + 12px)}
.sg-where.wt-cue[data-dir="down"]{bottom:calc(env(safe-area-inset-bottom, 0px) + 12px)}
.sg-where.wt-cue:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px}
.sg-note.wt-closable{min-height:44px;padding-right:48px}
.sg-note .wt-close{position:absolute;top:0;right:0;display:flex;align-items:center;justify-content:center;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:10px;background:transparent;color:var(--brand-primary-foreground, #FFFFFF);cursor:pointer;pointer-events:auto}
.sg-note .wt-close:focus-visible{outline:2px solid var(--brand-primary-foreground, #FFFFFF);outline-offset:-6px}
.sg-note .wt-close svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.sg-ring[data-pulse="settle"]{animation:way-there-settle 1.4s ease-in-out 3}
@keyframes way-there-settle{0%,100%{box-shadow:0 0 0 4px var(--brand-primary-light, rgba(59, 89, 152, 0.15))}50%{box-shadow:0 0 0 12px var(--brand-primary-light, rgba(59, 89, 152, 0.15))}}
@media (prefers-reduced-motion: reduce){.sg-ring[data-pulse]{animation:none}}`;

interface View {
  box: Box | null;
  dir: Direction | null;
  bandTop: number;
  bandBottom: number;
  vw: number;
  vh: number;
}

const EMPTY: View = { box: null, dir: null, bandTop: 0, bandBottom: 0, vw: 0, vh: 0 };

const r2 = (n: number) => Math.round(n * 2) / 2;
function same(a: View, b: View): boolean {
  const bx = (x: Box | null, y: Box | null) =>
    x === null || y === null ? x === y : r2(x.top) === r2(y.top) && r2(x.left) === r2(y.left) && r2(x.width) === r2(y.width) && r2(x.height) === r2(y.height);
  return a.dir === b.dir && a.vw === b.vw && a.vh === b.vh && r2(a.bandTop) === r2(b.bandTop) && r2(a.bandBottom) === r2(b.bandBottom) && bx(a.box, b.box);
}

function readReduced(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  try {
    return window.matchMedia(REDUCED_QUERY).matches;
  } catch (err) {
    console.error(`${TAG} matchMedia failed`, { err });
    return false;
  }
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(readReduced);
  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    let mql: MediaQueryList;
    try {
      mql = window.matchMedia(REDUCED_QUERY);
    } catch (err) {
      console.error(`${TAG} matchMedia failed`, { err });
      return undefined;
    }
    const on = () => setReduced(mql.matches);
    on();
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", on);
      return () => mql.removeEventListener("change", on);
    }
    mql.addListener?.(on);
    return () => mql.removeListener?.(on);
  }, []);
  return reduced;
}

function isOwnRecord(r: MutationRecord): boolean {
  const node = r.target instanceof Element ? r.target : r.target.parentElement;
  return !!node && !!node.closest(`[${OWN}]`);
}

export function WayThere({ guide, title, tip, onDismiss, onMissing, findForMs = 4000, copy: copyIn }: WayThereProps) {
  const copy = resolveHelpCopy(WAY_THERE_DEFAULT_COPY, copyIn);
  const key = typeof guide === "string" && guide.trim() !== "" ? guide : null;
  const reduced = useReducedMotion();
  const [mounted, setMounted] = React.useState(false);
  const [view, setView] = React.useState<View>(EMPTY);
  const noteRef = React.useRef<HTMLDivElement | null>(null);
  const targetRef = React.useRef<HTMLElement | null>(null);
  const scrolledFor = React.useRef<string | null>(null);
  const frame = React.useRef<{ id: number; raf: boolean } | null>(null);
  const alive = React.useRef(false);
  const latest = React.useRef({ key, reduced, onDismiss, onMissing });
  latest.current = { key, reduced, onDismiss, onMissing };

  const scrollTo = React.useCallback((el: HTMLElement) => {
    if (typeof el.scrollIntoView !== "function") return;
    try {
      el.scrollIntoView({ block: "center", behavior: latest.current.reduced ? "auto" : "smooth" });
    } catch (err) {
      console.error(`${TAG} scrollIntoView failed`, { guide: latest.current.key, err });
    }
  }, []);

  const measure = React.useCallback(() => {
    if (!alive.current) return;
    const k = latest.current.key;
    const el = k ? findGuideEl(k, `[${OWN}]`, TAG) : null;
    targetRef.current = el;
    if (!el) {
      setView((prev) => (same(prev, EMPTY) ? prev : EMPTY));
      return;
    }
    const band = visibleBand(el, null);
    const next: View = {
      box: boxOf(el),
      dir: directionFor(el, band),
      bandTop: band.top,
      bandBottom: band.bottom,
      vw: window.innerWidth || 0,
      vh: window.innerHeight || 0,
    };
    setView((prev) => (same(prev, next) ? prev : next));
    // Arrived: bring it into view once per key, leaving room for the note above it.
    if (scrolledFor.current !== k) {
      scrolledFor.current = k;
      const noteH = noteRef.current?.offsetHeight ?? 0;
      el.style.setProperty("scroll-margin-top", px(Math.max(noteH, 96) + NOTE_GAP * 2));
      scrollTo(el);
    }
  }, [scrollTo]);

  const schedule = React.useRef<() => void>(() => undefined);
  schedule.current = () => {
    if (!alive.current || frame.current) return;
    const run = () => {
      frame.current = null;
      measure();
    };
    if (typeof window.requestAnimationFrame === "function") frame.current = { id: window.requestAnimationFrame(run), raf: true };
    else frame.current = { id: window.setTimeout(run, 16), raf: false };
  };

  /** Escape and the note's close button. An app's handler that throws is logged, never thrown into the page. */
  const dismiss = React.useCallback(() => {
    try {
      latest.current.onDismiss?.();
    } catch (err) {
      console.error(`${TAG} onDismiss threw`, { guide: latest.current.key, err });
    }
  }, []);

  React.useEffect(() => setMounted(true), []);

  /* Watch the page while there is a key: DOM changes (the app's page arriving), scrolling, resizing. */
  React.useEffect(() => {
    if (!mounted || !key) return undefined;
    alive.current = true;
    scrolledFor.current = null;
    const onChange = () => schedule.current();
    let observer: MutationObserver | null = null;
    if (typeof MutationObserver === "function") {
      observer = new MutationObserver((records) => {
        if (records.every(isOwnRecord)) return;
        onChange();
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["data-guide", "hidden", "class", "style", "open", "aria-expanded", "aria-hidden"],
      });
    }
    window.addEventListener("scroll", onChange, { passive: true });
    document.addEventListener("scroll", onChange, { passive: true, capture: true });
    window.addEventListener("resize", onChange);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !latest.current.key) return;
      dismiss();
    };
    document.addEventListener("keydown", onKey);
    const missingTimer = window.setTimeout(() => {
      if (!alive.current || targetRef.current) return;
      console.warn(`${TAG} no [data-guide] on the page for this key; nothing is shown`, { guide: key });
      try {
        latest.current.onMissing?.(key);
      } catch (err) {
        console.error(`${TAG} onMissing threw`, { guide: key, err });
      }
    }, Math.max(0, Number.isFinite(findForMs) ? findForMs : 4000));
    onChange();
    return () => {
      alive.current = false;
      observer?.disconnect();
      window.removeEventListener("scroll", onChange);
      document.removeEventListener("scroll", onChange, { capture: true });
      window.removeEventListener("resize", onChange);
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(missingTimer);
      const f = frame.current;
      if (f) {
        if (f.raf) window.cancelAnimationFrame(f.id);
        else window.clearTimeout(f.id);
        frame.current = null;
      }
      const el = targetRef.current;
      if (el) el.style.removeProperty("scroll-margin-top");
      targetRef.current = null;
      setView(EMPTY);
    };
  }, [mounted, key, findForMs]);

  /* Re-measure after every render (the note's size may have changed). */
  React.useEffect(() => {
    if (mounted && key) schedule.current();
  });

  if (!mounted || !key || typeof document === "undefined") return null;
  const parts: React.ReactNode[] = [];
  if (view.box) {
    const ring = ringAround(view.box);
    const phone = view.vw > 0 && view.vw <= 640;
    const noteH = noteRef.current?.offsetHeight || 96;
    const place = placeNote(ring, noteH, view.bandTop, view.bandBottom);
    const width = phone ? Math.max(0, view.vw - 24) : Math.max(220, Math.min(440, view.box.width, view.vw - 16));
    const left = phone ? 12 : Math.max(8, Math.min(view.box.left, view.vw - width - 8));
    parts.push(
      <WayThereFade key="fade" mark={MARK} vw={view.vw} vh={view.vh} holes={[ring]} />,
      // Keyed by the guide so a new target starts its pulse again.
      <WayThereRing key={`ring:${key}`} mark={MARK} ring={ring} pulse={!reduced} />,
      <WayThereNote
        key="note"
        ref={noteRef}
        className={onDismiss ? "wt-closable" : undefined}
        label={copy.noteLabel(title)}
        arrow={place.arrow}
        top={place.top}
        left={left}
        width={width}
      >
        <b>{title}</b>
        {tip ? <p>{tip}</p> : null}
        {onDismiss ? (
          <button type="button" className="wt-close" aria-label={copy.closeLabel} onClick={dismiss}>
            <CloseIcon />
          </button>
        ) : null}
      </WayThereNote>,
    );
    if (view.dir) {
      parts.push(
        <WayThereCue
          key="cue"
          dir={view.dir}
          className="wt-cue"
          copy={copy}
          onClick={() => {
            const el = targetRef.current;
            if (el) scrollTo(el);
          }}
        />,
      );
    }
  }
  return createPortal(
    <div data-way-there-root="" {...{ [OWN]: "" }}>
      <style>{WAY_THERE_CSS}</style>
      {parts}
    </div>,
    document.body,
  );
}
WayThere.displayName = "WayThere";
