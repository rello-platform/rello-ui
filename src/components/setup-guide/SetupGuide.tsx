"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "../../lib/cn";
import { measureCornerOccupant, reportCornerOccupant } from "../../lib/corner-stack";
import { HELP_BUBBLE_CORNER_GAP, HELP_BUBBLE_LAUNCHER_SIZE } from "../../lib/help-bubble";
import { cardTopWithout, noteHeightAt, pageTextBoxes, placeGuideNote, type GuideNotePlace } from "./note-place";
import {
  nextSetupStep,
  parseSetupGuideState,
  setupMissingItems,
  validSetupSteps,
  type SetupGuideState,
  type SetupGuideStep,
} from "../../lib/setup-guide";
import { WAY_THERE_DEFAULT_COPY } from "../../lib/help-home";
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
  findGuideEl as findGuideElIn,
  placeNote,
  px,
  ringAround,
  visibleBand,
  type Box,
  type Direction,
} from "../way-there/way-there-parts";

/**
 * The Setup Guide (v2.48.0, PFP GATEWAY K-1622 + K-1623). One welcome / setup guide for every app:
 * PLATFORM-SETUP-GUIDE/PATTERN-SETUP-GUIDE-ALL-APPS-261130.md. Approved mockup v6.
 *
 * The app owns the data: it reads each step's `done` from its own saved records, saves `state`, and navigates.
 * The guide never writes data and never marks a step done (R2). It finds the places it points at by the
 * `data-guide="<key>"` attribute the app puts on its menu button, menu items, tabs and sections.
 *
 *   - Way there (K-1731, v2.50.0): "Take me there" calls `onNavigate(href)` and the step's section is outlined when it
 *     arrives. By default (`wayThere="direct"`) nothing in the app's menu pulses: Kelly's first walk found the
 *     menu-teaching hop confusing (it pulsed "Click here" toward a page that looked like the one already open). The
 *     card shows `coach.find` as written, so an app writes it as what to do on arrival.
 *   - Find (opt-in, `wayThere="menu"`): pulses the deepest key of `findPath` present on the page, so the pulse
 *     follows the person's clicks.
 *   - Fill: outlines `[data-guide="<section>"]`, shows the coach note near it, or its words in the card when no place
 *     we try is clear (note-place.ts), and fades the rest of the page.
 *     Nothing is ever blocked: every overlay is `pointer-events: none` (R8).
 *   - Computer (> 640 px): docked in its own column when inside `<SetupGuideLayout>`; otherwise a floating card.
 *     Phone (≤ 640 px): a short card along the bottom (R6). Minimized: a corner button.
 *   - Close and reopen (D-25, as amended by Kelly Q317 2026-12-08, which replaced D-25a / L25): "Minimize" is always
 *     "Minimize" and always minimizes, finished or not; it never relabels under the person's cursor. Only the X closes.
 *     When EVERY step is done the X shows (with or without `closeEarly`) and closes at once, with no warning: the guide is
 *     gone (no corner button) and `onClose({ allDone: true })` is called; the app records that, and does not render a
 *     finished guide on later loads (PFP's `load-guide.ts` does). The component only remembers the close for as long as
 *     it stays mounted. An app opens the guide again from its account menu with `open` / `onOpenChange`: reopened, the
 *     card lists every step with its done mark in words and a link to the page where it lives. Example, for a menu item:
 *
 *         const [guideOpen, setGuideOpen] = React.useState(false);
 *         // in the account menu:   <MenuItem onSelect={() => setGuideOpen(true)}>Setup guide</MenuItem>
 *         <SetupGuide {...props} open={guideOpen} onOpenChange={setGuideOpen} onClose={recordGuideClosed} />
 *
 *     Why a controlled `open`, not a ref with an `open()` method: the guide already takes everything from its app as
 *     props (`steps`, `state`, `onStateChange`), and an account menu usually sits in a different branch of the tree
 *     from the guide, so a prop the app already holds in state needs no ref plumbing and no second source of truth.
 *     `onOpenChange(false)` is how the app learns the reopened guide was dismissed.
 *   - Close before finished (S-32, opt-in `closeEarly`, 2701 + 2703): "Close the guide" reports the saved state with
 *     `closedEarly: true` through `onStateChange`, like any other change, so the app saves it with the rest of the guide's
 *     state. The app contract: at visit start, render the guide (or open it, R5) only when the saved state has no
 *     `closedEarly`; when the account menu reopens it (`open`), the guide reports the state without `closedEarly` once,
 *     and the app saves that, which ends the early close. Read the saved state through `parseSetupGuideState`, which
 *     keeps the field only when it is exactly `true`. A guide handed a state with `closedEarly` stays hidden on its own
 *     too (no card, no corner button) until `open`.
 */

/* ─── Constants ─── */

const PHONE_QUERY = "(max-width: 640px)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
/** The query parameter a home card's "Show me" link carries. Read once, then removed from the URL. */
const STEP_PARAM = "setup-step";
/** Set on the app element the guide is pointing at: "find" (pulsing) or "fill" (the outlined section). */
const ACTIVE_ATTR = "data-setup-guide-active";
/** Marks the guide's own nodes, so its own renders are not mistaken for the app's page changing. */
const OWN_ATTR = "data-setup-guide-own";
const NOTE_SPACE_VAR = "--setup-guide-note-space";
/** 2686: the way-there button's words when the app passes no `wayThereLabel`. */
const DEFAULT_WAY_THERE_LABEL = "Take me there";

/* ─── Types ─── */

/**
 * K-1731: how the guide gets someone to a step's page. "direct" (the default): "Take me there" navigates and nothing in
 * the menu pulses. "menu": the pattern's original Find phase, pulsing `findPath` hop by hop until the section appears.
 */
export type SetupGuideWayThere = "direct" | "menu";

/** D-25: what ends a REOPENED guide that is not finished. "minimize" (the default) is today's button; "close" removes it. */
export type SetupGuideReopenedExit = "minimize" | "close";

/** D-25: what `onClose` is told. `allDone` is true when every step was done (the X on a finished guide, Q317). */
export interface SetupGuideCloseInfo {
  allDone: boolean;
}

/** S-32 (2701): what `closeEarly.onClosed` is told when the person closes a guide that isn't finished. */
export interface SetupGuideCloseEarlyInfo {
  /** The ids of the steps that were not done at the close, in the guide's order. */
  unfinishedStepIds: string[];
}

/**
 * S-32 (2701): lets the person close the guide before every step is done. Pass it and, while any step is unfinished,
 * an X ("Close the setup guide") shows on the open card and on the corner button. The X opens a confirm panel that
 * lists `lines[stepId]` for each unfinished step, then `reopenHint`, then "Close the guide" / "Keep setting up".
 */
export interface SetupGuideCloseEarly {
  /**
   * Per step id: one line saying what won't work until that step is done. Only unfinished steps are listed, in the
   * guide's order; a step with no line (or a blank one) is left out. Written by the app from each step's real effect.
   */
  lines: Readonly<Record<string, string>>;
  /**
   * The person pressed "Close the guide". Called exactly once per close, after the guide is gone (the card and the
   * corner button). The close itself is saved through `onStateChange` (`closedEarly: true`, 2703), so this is for
   * anything else the app does on it. `onClose({ allDone: false })` is also called once, as for every close. Never
   * throws into the guide: an error is logged.
   */
  onClosed: (info: SetupGuideCloseEarlyInfo) => void;
  /** Where to find the guide again. Default "You can get back to it any time at Menu > Setup guide."; empty → default. */
  reopenHint?: string;
}

export interface SetupGuideProps {
  /** The steps this person sees (already filtered by plan and role), each with `done` read from saved data. */
  steps: SetupGuideStep[];
  /** The guide's saved state. Update it in `onStateChange` straight away; save it in the background. */
  state: SetupGuideState;
  onStateChange: (next: SetupGuideState) => void;
  /** "Take me there" (or `wayThereLabel`): go to this step's page. */
  onNavigate: (href: string) => void;
  /** Re-read step progress. Shown as "Retry" on a step the app couldn't check (`done: "unknown"`). */
  onRefresh?: () => void;
  /** Shown above the welcome, as written (e.g. "Rates package"). */
  planLabel?: string;
  /** "Welcome, <firstName>". */
  firstName?: string;
  /** K-1731: "direct" (default) goes straight to the page; "menu" also pulses the way there through the menu. */
  wayThere?: SetupGuideWayThere;
  /**
   * 2686: the words on the way-there button, also used in the card's and the announced "how" line ('"<label>" goes
   * straight to it.'), so a screen reader hears what the button shows. Default "Take me there"; empty or whitespace →
   * the default. Not derived from `wayThere`: PathfinderPro passes "Show me where" (Kelly 2026-12-01).
   */
  wayThereLabel?: string;
  /**
   * D-25: the guide was closed (not minimized): the X on a finished guide (Q317; it was "Close guide" before), the
   * early close's "Close the guide", or a reopened guide whose `reopenedExit` is "close". The guide is already gone when this is called. The app records it so a finished guide
   * stays away on later loads. Never throws into the guide: an error is logged.
   */
  onClose?: (info: SetupGuideCloseInfo) => void;
  /**
   * D-25: set true (from an account-menu item) to open the guide again, whatever its saved state (minimized, finished,
   * closed). Reopened, the card lists every step with its done mark and a link to the page where it lives, and focus
   * moves into it. Leave it out (or false) and the guide behaves exactly as before.
   */
  open?: boolean;
  /** D-25: called with `false` when the reopened guide is dismissed (its button or Escape). Clear `open` here. */
  onOpenChange?: (open: boolean) => void;
  /**
   * D-25: the element to give focus back to when the reopened guide is dismissed, usually the account menu's trigger
   * (the menu item itself is often gone by then). Omitted: the guide remembers what had focus when it was opened,
   * else the most recent focused element that is still on the page.
   */
  openerRef?: React.RefObject<HTMLElement | null>;
  /**
   * D-25: what the button (and Escape) does on a reopened guide that is NOT finished: "minimize" (default, today's
   * behaviour) or "close". A finished guide's button is "Minimize" like any other (Q317); its X closes it.
   */
  reopenedExit?: SetupGuideReopenedExit;
  /**
   * S-32 (2701): opt-in. While any step is unfinished, an X on the card and the corner button closes the guide after a
   * warning (see `SetupGuideCloseEarly`). Leave it out and an unfinished guide has no X: "Minimize", exactly as before.
   * Every step done → "Minimize" and an X that closes at once, no warning, with or without this prop (Q317).
   */
  closeEarly?: SetupGuideCloseEarly;
}


interface TargetView {
  phase: "find" | "fill" | null;
  hopKey: string | null;
  dir: Direction | null;
  hop: Box | null;
  section: Box | null;
  /** The docked card, cut out of the fade so the guide itself never dims. */
  dock: Box | null;
  /** The visible band the target is measured against (window, clipping panels, the phone card's top). */
  bandTop: number;
  bandBottom: number;
  vw: number;
  vh: number;
  /** 7152: where the blue note goes (only while filling in). */
  note: GuideNotePlace | null;
  /** Phone: how far up from the bottom the open card, or the corner button, reaches (and the help button above it). */
  room: number;
}

const EMPTY_VIEW: TargetView = { phase: null, hopKey: null, dir: null, hop: null, section: null, dock: null, bandTop: 0, bandBottom: 0, vw: 0, vh: 0, note: null, room: 0 };

/* ─── The dock (computer layout) ─── */

interface DockContextValue {
  dock: HTMLElement | null;
  setWantsDock: (wants: boolean) => void;
  /** Room below the content, in px, while the phone's card or corner button lies over the bottom of the page. */
  setRoom: (room: number) => void;
}

const DockContext = React.createContext<DockContextValue | null>(null);

export interface SetupGuideLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The `<SetupGuide>`. On a computer it docks in a column beside `children`; on a phone it is the bottom card. */
  guide: React.ReactNode;
  /** The app's page content. It narrows to make room for the column while the guide is open. */
  children?: React.ReactNode;
}

/**
 * Puts the app's content and the Setup guide side by side on a computer, so the guide never covers the page
 * (mockup v6, K-1623). The column is sticky to the top of the scrolling area (`--setup-guide-dock-top`, default
 * 16px) and about 340 px wide (`--setup-guide-dock-width`). It exists only while the guide is open on a computer:
 * minimized, or on a phone, the column goes away and the content takes the full width.
 *
 * Sticky needs no `overflow: hidden/auto` between this wrapper and the element that scrolls.
 */
const SetupGuideLayout = React.forwardRef<HTMLDivElement, SetupGuideLayoutProps>(function SetupGuideLayout(
  { guide, children, className, style, ...rest },
  ref,
) {
  const [dock, setDock] = React.useState<HTMLDivElement | null>(null);
  const [wantsDock, setWantsDock] = React.useState(false);
  const [room, setRoom] = React.useState(0);
  const value = React.useMemo<DockContextValue>(() => ({ dock, setWantsDock, setRoom }), [dock]);
  return (
    <DockContext.Provider value={value}>
      <div
        ref={ref}
        {...rest}
        data-setup-guide-layout=""
        data-docked={wantsDock ? "true" : "false"}
        className={cn(className)}
        style={{ display: "flex", alignItems: "flex-start", minWidth: 0, ...style }}
      >
        <div data-setup-guide-content="" style={{ flex: "1 1 auto", minWidth: 0, paddingBottom: room > 0 ? room : undefined }}>
          {children}
        </div>
        <div
          ref={setDock}
          data-setup-guide-dock=""
          style={{
            display: wantsDock ? "block" : "none",
            flex: "none",
            boxSizing: "border-box",
            width: "var(--setup-guide-dock-width, 340px)",
            position: "sticky",
            top: "var(--setup-guide-dock-top, 16px)",
            alignSelf: "flex-start",
            margin: "var(--setup-guide-dock-top, 16px) 16px var(--setup-guide-dock-top, 16px) 0",
            zIndex: "calc(var(--z-sticky, 20) + 1)",
          }}
        />
      </div>
      {guide}
    </DockContext.Provider>
  );
});
SetupGuideLayout.displayName = "SetupGuideLayout";

/* ─── DOM helpers (browser only; called from effects and handlers) ─── */

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function readMedia(query: string): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  try {
    return window.matchMedia(query).matches;
  } catch (err) {
    console.error("[SetupGuide] matchMedia failed", { query, err });
    return false;
  }
}

function useMedia(query: string): boolean {
  const [matches, setMatches] = React.useState(() => readMedia(query));
  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    let mql: MediaQueryList;
    try {
      mql = window.matchMedia(query);
    } catch (err) {
      console.error("[SetupGuide] matchMedia failed", { query, err });
      return undefined;
    }
    const onChange = () => setMatches(mql.matches);
    onChange();
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }
    mql.addListener?.(onChange);
    return () => mql.removeListener?.(onChange);
  }, [query]);
  return matches;
}

/** True while `el` sits in the dock column and the column is still hidden (it shows on the layout's next render). */
function inHiddenDock(el: HTMLElement): boolean {
  const dock = el.closest<HTMLElement>("[data-setup-guide-dock]");
  return dock !== null && dock.style.display === "none";
}

/** How many frames to keep trying to move focus before giving up (about half a second). */
const FOCUS_ATTEMPTS = 30;

/** The first visible `[data-guide="<key>"]` on the page that is not part of the guide itself. */
/** K-1716: what a "still needed" press may focus, when the item names no field. */
const FOCUSABLE =
  'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, a[href], [tabindex]:not([tabindex="-1"])';

/** What the minimized guide shows: the corner button, or the bar that holds it and its X. */
function cornerButtonOf(pill: HTMLElement | null): Element | null {
  return pill?.closest("[data-setup-guide-pillbar]") ?? pill;
}

/** The guide's own lookup: its own nodes are skipped, its log lines say "[SetupGuide]". */
function findGuideEl(key: unknown): HTMLElement | null {
  return findGuideElIn(key, `[${OWN_ATTR}]`, "[SetupGuide]");
}

/** The widest "Click here" label (12px bold + padding), used only to decide where it fits. */
const LABEL_W = 104;

type LabelPlace = { top: number; left?: number; right?: number; text: string };

/**
 * "Click here" sits beside the pulsing item (left, then right), so it never covers the next menu item. A wide item
 * (a full-width menu row on a phone) gets it inside its empty right end. Anchored by the edge nearest the item, so
 * the label's real width never matters.
 */
function placeLabel(hop: Box, vw: number): LabelPlace {
  const midTop = hop.top + hop.height / 2 - 13;
  if (hop.left - LABEL_W - 10 >= 4) return { top: midTop, right: vw - (hop.left - 10), text: "Click here →" };
  if (hop.left + hop.width + 10 + LABEL_W <= vw - 4) return { top: midTop, left: hop.left + hop.width + 10, text: "← Click here" };
  if (hop.width >= LABEL_W * 2 + 24) return { top: midTop, right: vw - (hop.left + hop.width - 8), text: "Click here" };
  const left = Math.max(8, Math.min(hop.left, vw - LABEL_W - 8));
  if (hop.top >= 34) return { top: hop.top - 30, left, text: "Click here ↓" };
  return { top: hop.top + hop.height + 6, left, text: "Click here ↑" };
}

function round(n: number): number {
  return Math.round(n * 2) / 2;
}

/** The same to the nearest half pixel. */
function sameView(a: TargetView, b: TargetView): boolean {
  const flat = (v: TargetView) => JSON.stringify(v, (_key, x: unknown) => (typeof x === "number" ? round(x) : x));
  return flat(a) === flat(b);
}

function isOwnRecord(r: MutationRecord): boolean {
  const node = r.target instanceof Element ? r.target : r.target.parentElement;
  return !!node && !!node.closest(`[${OWN_ATTR}]`);
}

/* ─── Styles (tokens only, every var() with a fallback) ─── */

/**
 * 7152: the height of the app's own bottom bar, where one shows (without the safe area, which is added here). The app
 * sets it in its CSS, under the media query that shows the bar; unset is 0 px, a guide with no bar to clear.
 */
const BOTTOM_BAR_VAR = "--setup-guide-bottom-bar";

/** 7152: the most room asked for above a section when something lies in the strip where the note would go. */
const TOP_BAR_SPACE = 72;

/** The help button (same package). It moves with the guide's card, so on a phone it is not one of the page's own things. */
const LAUNCHER = ".rhb-launcher";

const CSS = `
[${ACTIVE_ATTR}="find"]{outline:3px solid var(--brand-primary, #3B5998) !important;outline-offset:-3px !important;animation:setup-guide-pulse 1.6s ease-in-out infinite}
[${ACTIVE_ATTR}="fill"]{scroll-margin-top:var(${NOTE_SPACE_VAR}, 160px)}
@keyframes setup-guide-pulse{0%,100%{box-shadow:0 0 0 0 var(--brand-primary-light, rgba(59, 89, 152, 0.15))}50%{box-shadow:0 0 0 8px var(--brand-primary-light, rgba(59, 89, 152, 0.15))}}
.sg-card{box-sizing:border-box;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);border:1px solid var(--card-border, #D1D5DB);border-radius:14px;box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1));font-size:14px;line-height:1.45;overflow:auto;text-align:left}
.sg-card *,.sg-card *::before,.sg-card *::after{box-sizing:border-box}
.sg-card[data-layout="docked"]{position:relative;width:100%;max-height:calc(100vh - 2 * var(--setup-guide-dock-top, 16px) - var(${BOTTOM_BAR_VAR}, 0px))}
.sg-card[data-layout="floating"]{position:fixed;z-index:calc(var(--z-modal, 50) - 1);right:max(16px, calc(env(safe-area-inset-right, 0px) + 16px));bottom:calc(env(safe-area-inset-bottom, 0px) + 16px + var(${BOTTOM_BAR_VAR}, 0px));width:340px;max-width:calc(100vw - 32px);max-height:calc(100vh - 32px - var(${BOTTOM_BAR_VAR}, 0px))}
.sg-card[data-layout="phone"]{position:fixed;z-index:calc(var(--z-modal, 50) - 1);left:max(12px, calc(env(safe-area-inset-left, 0px) + 12px));right:max(12px, calc(env(safe-area-inset-right, 0px) + 12px));bottom:calc(env(safe-area-inset-bottom, 0px) + 12px + var(${BOTTOM_BAR_VAR}, 0px));max-height:calc(70vh - var(${BOTTOM_BAR_VAR}, 0px))}
.sg-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px 8px 16px;border-bottom:1px solid var(--neutral-100, #D1D5DB)}
.sg-hd h2{margin:0;font-size:15px;font-weight:700;color:var(--foreground, #2D3339);outline:none}
.sg-hd-actions{display:flex;gap:6px;flex-wrap:wrap}
.sg-bd{display:flex;flex-direction:column;gap:12px;padding:12px 16px 16px}
.sg-card[data-layout="phone"] .sg-bd{gap:8px;padding:8px 12px 12px}
.sg-progress-line{margin:0 0 6px;font-size:12px;color:var(--secondary-text, var(--neutral-600, #525B62))}
.sg-bar{height:6px;border-radius:999px;background:var(--neutral-100, #D1D5DB);overflow:hidden}
.sg-bar > i{display:block;height:100%;background:var(--brand-primary, #3B5998);transition:width .35s}
.sg-now{background:var(--background, #FAFBFC);border:1px solid var(--card-border, #D1D5DB);border-radius:10px;padding:12px}
.sg-kicker{margin:0;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--brand-primary, #3B5998)}
.sg-now h3{margin:2px 0 6px;font-size:16px;font-weight:700;color:var(--foreground, #2D3339)}
.sg-now p{margin:0 0 10px;color:var(--secondary-text, var(--neutral-600, #525B62))}
.sg-row{display:flex;gap:8px;flex-wrap:wrap}
.sg-why{margin:8px 0 0 !important;font-size:13px}
.sg-tip{background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);border-radius:10px;padding:10px 12px;margin:0 0 8px}
.sg-tip p,.sg-tip ol{margin:0;color:inherit}
.sg-tip ol{padding-left:20px;list-style:decimal}
.sg-need{display:inline-flex;align-items:center;min-height:44px;margin:0;padding:0;border:0;background:none;font:inherit;color:var(--brand-primary, #3B5998);text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.sg-need:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px;border-radius:4px}
.sg-unknown{margin:8px 0 0 !important;font-size:13px;font-weight:600;color:var(--foreground, #2D3339) !important}
.sg-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;min-width:44px;padding:0 16px;border-radius:8px;border:1px solid var(--card-border, #D1D5DB);background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-align:center}
.sg-btn:hover{background:var(--neutral-50, #FAFBFC)}
.sg-btn--primary{background:var(--brand-primary, #3B5998);border-color:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF)}
.sg-btn--primary:hover{background:var(--brand-primary, #3B5998);opacity:.92}
.sg-btn:disabled{opacity:.5;cursor:not-allowed}
.sg-btn--small{padding:0 12px;font-size:13px;color:var(--secondary-text, var(--neutral-600, #525B62))}
.sg-btn:focus-visible,.sg-step:focus-visible,.sg-pill:focus-visible,.sg-where:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px}
${WAY_THERE_CUE_CSS}
.sg-steps{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.sg-step{display:flex;gap:10px;align-items:center;width:100%;min-height:44px;padding:4px 8px;border:0;background:none;border-radius:8px;text-align:left;font:inherit;font-size:13px;color:var(--secondary-text, var(--neutral-600, #525B62));cursor:pointer}
.sg-step:hover{background:var(--neutral-50, #FAFBFC)}
.sg-step[aria-current="step"]{background:var(--neutral-50, #FAFBFC);color:var(--foreground, #2D3339);font-weight:600}
.sg-dot{flex:none;display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;border:2px solid var(--neutral-200, #BCC3CA);font-size:11px;font-weight:700}
.sg-step[data-status="done"] .sg-dot{background:var(--brand-primary, #3B5998);border-color:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF)}
.sg-step[data-status="later"] .sg-dot{border-style:dashed}
.sg-tag{margin-left:auto;flex:none;font-size:11px;font-weight:700}
.sg-tag--req{color:var(--warning-text, #92400E)}
.sg-tag--soft{font-weight:600;color:var(--tertiary-text, var(--neutral-500, #646F77))}
.sg-pill{position:fixed;z-index:calc(var(--z-modal, 50) - 1);right:max(16px, calc(env(safe-area-inset-right, 0px) + 16px));bottom:calc(env(safe-area-inset-bottom, 0px) + 16px + var(${BOTTOM_BAR_VAR}, 0px));min-height:48px;max-width:calc(100vw - 32px);padding:0 18px;border:0;border-radius:999px;background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);font:inherit;font-size:14px;font-weight:700;cursor:pointer;box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1))}
${WAY_THERE_OVERLAY_CSS}
.sg-label{position:fixed;z-index:var(--z-tooltip, 70);padding:4px 10px;border-radius:999px;background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);font-size:12px;font-weight:700;white-space:nowrap;pointer-events:none;box-shadow:var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1))}
.sg-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0, 0, 0, 0);white-space:nowrap;border:0}
@media (prefers-reduced-motion: reduce){[${ACTIVE_ATTR}="find"]{animation:none}.sg-bar > i{transition:none}}
`;

/**
 * D-25: only a REOPENED guide draws its steps as links, so these rules are added to the page only then. A guide that
 * is not reopened renders the same markup and the same styles as before (D-25 ruling 4).
 */
const CSS_REOPENED = `
a.sg-step{text-decoration:none}
a.sg-step .sg-step-title{text-decoration:underline;text-underline-offset:2px}
.sg-tags{margin-left:auto;flex:none;display:inline-flex;gap:8px;align-items:center}
.sg-tags .sg-tag{margin-left:0}
`;

/** On a phone the confirm panel's height leaves out the bar, both margins and the safe areas, so its heading and its
 * buttons can both be scrolled to (GH-7810). `dvh`: the window as it is now, with the browser's own bars. */
const CONFIRM_OFF = `24px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - var(${BOTTOM_BAR_VAR}, 0px)`;

/** S-32 (2701): the confirm panel's sentence when the app passes no `reopenHint`. */
const DEFAULT_REOPEN_HINT = "You can get back to it any time at Menu > Setup guide.";

/**
 * S-32 (2701): the X, the corner button with an X, and the confirm panel. Added to the page only when the app passes
 * `closeEarly`, so a guide without it renders the same markup and the same styles as before.
 */
const CSS_CLOSE_EARLY = `
.sg-x{display:inline-flex;align-items:center;justify-content:center;flex:none;width:44px;height:44px;min-width:44px;min-height:44px;margin:0;padding:0;border:1px solid transparent;border-radius:8px;background:none;color:var(--secondary-text, var(--neutral-600, #525B62));font:inherit;cursor:pointer}
.sg-x:hover{background:var(--neutral-50, #FAFBFC);color:var(--foreground, #2D3339)}
.sg-x:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px}
.sg-x svg{display:block}
.sg-pillbar{position:fixed;z-index:calc(var(--z-modal, 50) - 1);right:max(16px, calc(env(safe-area-inset-right, 0px) + 16px));bottom:calc(env(safe-area-inset-bottom, 0px) + 16px + var(${BOTTOM_BAR_VAR}, 0px));display:flex;align-items:center;max-width:calc(100vw - 32px);border-radius:999px;background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1))}
.sg-pillbar .sg-pill{position:static;min-width:0;max-width:none;padding:0 6px 0 18px;box-shadow:none;background:transparent;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sg-pillbar .sg-pill:focus-visible{outline:2px solid var(--brand-primary-foreground, #FFFFFF);outline-offset:-4px;border-radius:999px}
.sg-pillbar .sg-x{margin:2px 2px 2px 0;border-radius:999px;color:var(--brand-primary-foreground, #FFFFFF)}
.sg-pillbar .sg-x:hover{background:var(--setup-guide-pill-x-hover, rgba(255, 255, 255, 0.18));color:var(--brand-primary-foreground, #FFFFFF)}
.sg-pillbar .sg-x:focus-visible{outline:2px solid var(--brand-primary-foreground, #FFFFFF);outline-offset:-4px}
.sg-confirm-scrim{position:fixed;inset:0;z-index:var(--z-modal, 50);background:var(--setup-guide-scrim, rgba(17, 24, 39, 0.45))}
.sg-confirm{position:fixed;z-index:calc(var(--z-modal, 50) + 1);left:50%;top:50%;transform:translate(-50%, -50%);box-sizing:border-box;width:min(420px, calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;padding:20px;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);border:1px solid var(--card-border, #D1D5DB);border-radius:14px;box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1));font-size:14px;line-height:1.45;text-align:left}
.sg-confirm *,.sg-confirm *::before,.sg-confirm *::after{box-sizing:border-box}
.sg-confirm h2{margin:0 0 10px;font-size:16px;font-weight:700;color:var(--foreground, #2D3339)}
.sg-confirm ul{margin:0 0 12px;padding-left:20px;display:grid;gap:6px;color:var(--foreground, #2D3339)}
.sg-confirm p{margin:0 0 16px;color:var(--secondary-text, var(--neutral-600, #525B62))}
.sg-confirm .sg-row{justify-content:flex-end}
@media (max-width: 640px){.sg-confirm{top:auto;bottom:calc(env(safe-area-inset-bottom, 0px) + 12px + var(${BOTTOM_BAR_VAR}, 0px));transform:translateX(-50%);max-height:calc(100vh - ${CONFIRM_OFF});max-height:calc(100dvh - ${CONFIRM_OFF})}.sg-confirm .sg-btn{flex:1 1 auto}}
`;

/** S-32: the X drawn in the close buttons (hidden from assistive tech; the button carries the label). */
function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const CONFIRM_FOCUSABLE = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

/** How many recently focused elements outside the guide are kept, to give focus back to when a reopened guide ends. */
const FOCUS_HISTORY = 5;

type FocusTarget = "pill" | "card" | "reopen" | "opener";

/* ─── Component ─── */

interface Latest {
  list: SetupGuideStep[];
  st: SetupGuideState;
  current: SetupGuideStep | null;
  showTargets: boolean;
  isPhone: boolean;
  reduced: boolean;
  docked: boolean;
  menuHops: boolean;
  listOpen: boolean;
  emit: (next: SetupGuideState) => void;
}

function SetupGuide({
  steps,
  state,
  onStateChange,
  onNavigate,
  onRefresh,
  planLabel,
  firstName,
  wayThere,
  wayThereLabel,
  onClose,
  open,
  onOpenChange,
  openerRef,
  reopenedExit,
  closeEarly,
}: SetupGuideProps) {
  const dockCtx = React.useContext(DockContext);
  const [mounted, setMounted] = React.useState(false);
  const isPhone = useMedia(PHONE_QUERY);
  const reduced = useMedia(REDUCED_QUERY);
  const [listOpen, setListOpen] = React.useState(false);
  const [view, setView] = React.useState<TargetView>(EMPTY_VIEW);
  /** D-25: the guide was closed (an X, or reopenedExit="close"). Lasts until the app opens it again; the app records it for later loads. */
  const [closed, setClosed] = React.useState(false);
  /** D-25: the reopened guide was dismissed here; stays so even if the app leaves `open` true. Reset when `open` is false. */
  const [dismissed, setDismissed] = React.useState(false);
  /** S-32: the "close before it's finished" confirm panel is open, and which X opened it (focus goes back there). */
  const [confirmFrom, setConfirmFrom] = React.useState<"card" | "pill" | null>(null);
  const cardXRef = React.useRef<HTMLButtonElement | null>(null);
  const pillXRef = React.useRef<HTMLButtonElement | null>(null);
  const confirmRef = React.useRef<HTMLDivElement | null>(null);
  const keepRef = React.useRef<HTMLButtonElement | null>(null);
  /** S-32: an X to give focus back to once the panel is gone ("Keep setting up", Escape). */
  const returnToXRef = React.useRef<"card" | "pill" | null>(null);
  /** S-32: set by the first "Close the guide" press, so a double click (or a re-render) can't close twice. */
  const closingRef = React.useRef(false);

  const cardRef = React.useRef<HTMLElement | null>(null);
  const pillRef = React.useRef<HTMLButtonElement | null>(null);
  const headingRef = React.useRef<HTMLHeadingElement | null>(null);
  const noteRef = React.useRef<HTMLDivElement | null>(null);
  const markedRef = React.useRef<{ el: HTMLElement; kind: "find" | "fill" } | null>(null);
  const scrolledForRef = React.useRef<string | null>(null);
  const frameRef = React.useRef<{ id: number; raf: boolean } | null>(null);
  /** The most room the page has needed below it, under what it was measured for. */
  const roomRef = React.useRef<Record<string, number>>({});
  /** `<body>`'s own bottom padding, in px, while the guide adds to it. */
  const bodyPadRef = React.useRef(0);
  const focusNextRef = React.useRef<FocusTarget | null>(null);
  const prevOpenRef = React.useRef(false);
  /** The last few elements focused outside the guide, oldest first (never the guide's own nodes). */
  const focusHistoryRef = React.useRef<HTMLElement[]>([]);
  /** What had focus when the guide was opened (newest first): where focus goes back to. */
  const openerCandidatesRef = React.useRef<HTMLElement[]>([]);
  const stuckHrefRef = React.useRef<string | null>(null);
  const aliveRef = React.useRef(false);
  const listId = React.useId();
  const headingId = React.useId();
  const whyId = `${headingId}-why`;

  const st = React.useMemo(() => parseSetupGuideState(state), [state]);
  const list = React.useMemo(() => validSetupSteps(steps), [steps]);
  const current = React.useMemo<SetupGuideStep | null>(() => {
    if (!st.started) return null;
    const saved = st.currentStepId === null ? undefined : list.find((s) => s.id === st.currentStepId);
    if (saved) return saved;
    const nextId = nextSetupStep(list, { ...st, currentStepId: null });
    return nextId === null ? null : (list.find((s) => s.id === nextId) ?? null);
  }, [list, st]);

  /** D-25: every step is done (never true for a step the app couldn't check, or one put off). */
  const allDone = list.length > 0 && list.every((s) => s.done === true);
  /** S-32: the app opted in to closing an unfinished guide. */
  const closeEarlyOn = closeEarly !== null && typeof closeEarly === "object";
  /** D-25: the app has asked for the guide to be open again, and it hasn't been dismissed since. */
  const reopened = open === true && !dismissed;
  /**
   * D-25: closed, and not asked for again: nothing of the guide is drawn (only the polite announcement stays).
   * S-32 (2703): a saved early close (`state.closedEarly`) keeps it hidden the same way, until the menu reopens it.
   */
  const hidden = (closed || st.closedEarly === true) && !reopened;
  /** A reopened guide shows its card whatever the saved `minimized` says. */
  const minimized = st.minimized && !reopened;

  const docked = mounted && !isPhone && !minimized && !hidden && dockCtx !== null;
  /** S-32: the X shows only with the prop, while a step is unfinished, and while some of the guide is on screen. */
  const canCloseEarly = closeEarlyOn && list.length > 0 && !allDone && !hidden;
  /**
   * Q317 (Kelly 2026-12-08): the X is the only way to close the guide. It shows whenever the early close is on, and on
   * every finished guide (there it closes at once, so it needs no lines and no opt-in).
   */
  const showX = list.length > 0 && !hidden && (allDone || closeEarlyOn);
  const confirmOpen = canCloseEarly && confirmFrom !== null;
  const showTargets = mounted && current !== null && !minimized && !hidden;
  // K-1731: only an explicit "menu" pulses the way there; anything else (omitted, a typo) goes straight there.
  const menuHops = wayThere === "menu";

  const emit = React.useCallback(
    (next: SetupGuideState) => {
      try {
        onStateChange(next);
      } catch (err) {
        console.error("[SetupGuide] onStateChange threw", { stepId: next.currentStepId, err });
      }
    },
    [onStateChange],
  );

  const latestRef = React.useRef<Latest>({ list, st, current, showTargets, isPhone, reduced, docked, menuHops, listOpen, emit });
  useIsoLayoutEffect(() => {
    latestRef.current = { list, st, current, showTargets, isPhone, reduced, docked, menuHops, listOpen, emit };
  });

  /* Mark the app element the guide points at (and un-mark the last one). */
  const syncMark = React.useCallback((el: HTMLElement | null, kind: "find" | "fill") => {
    const prev = markedRef.current;
    if (prev && (prev.el !== el || prev.kind !== kind)) {
      prev.el.removeAttribute(ACTIVE_ATTR);
      prev.el.style.removeProperty(NOTE_SPACE_VAR);
      markedRef.current = null;
    }
    if (el) {
      if (el.getAttribute(ACTIVE_ATTR) !== kind) el.setAttribute(ACTIVE_ATTR, kind);
      markedRef.current = { el, kind };
    }
  }, []);

  /* A "Show me" link: ?setup-step=<id> opens the guide at that step, then the param is removed. */
  const consumeStepParam = React.useCallback((L: Latest) => {
    let href: string;
    try {
      href = window.location.href;
    } catch {
      return;
    }
    if (stuckHrefRef.current === href) return;
    let url: URL;
    try {
      url = new URL(href);
    } catch (err) {
      stuckHrefRef.current = href;
      console.error("[SetupGuide] could not read the page URL", { err });
      return;
    }
    if (!url.searchParams.has(STEP_PARAM)) return;
    if (L.list.length === 0) return; // steps still loading: keep the param until they arrive
    const id = url.searchParams.get(STEP_PARAM) ?? "";
    url.searchParams.delete(STEP_PARAM);
    try {
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
      stuckHrefRef.current = null;
    } catch (err) {
      // Never act on the same link twice when the URL can't be changed.
      stuckHrefRef.current = href;
      console.error("[SetupGuide] could not remove ?setup-step from the URL", { stepId: id, err });
    }
    const known = L.list.some((s) => s.id === id);
    const s = L.st;
    L.emit({
      ...s,
      started: true,
      minimized: false,
      currentStepId: known ? id : (s.currentStepId ?? nextSetupStep(L.list, { ...s, currentStepId: null })),
    });
  }, []);

  const scrollToTarget = React.useCallback((el: HTMLElement, block: ScrollLogicalPosition) => {
    if (typeof el.scrollIntoView !== "function") return;
    const behavior: ScrollBehavior = latestRef.current.reduced ? "auto" : "smooth";
    try {
      el.scrollIntoView({ block, behavior });
    } catch (err) {
      console.error("[SetupGuide] scrollIntoView failed", { err });
    }
  }, []);

  const schedule = React.useRef<() => void>(() => undefined);

  const measure = React.useCallback(() => {
    if (!aliveRef.current) return;
    const L = latestRef.current;
    consumeStepParam(L);
    const step = L.showTargets ? L.current : null;
    let section: HTMLElement | null = null;
    let hop: HTMLElement | null = null;
    let hopKey: string | null = null;
    if (step) {
      section = findGuideEl(step.section);
      if (!section && L.menuHops) {
        const path = Array.isArray(step.findPath) ? step.findPath : [];
        for (let i = path.length - 1; i >= 0; i--) {
          const el = findGuideEl(path[i]);
          if (el) {
            hop = el;
            hopKey = path[i];
            break;
          }
        }
      }
    }
    syncMark(section ?? hop, section ? "fill" : "find");
    const target = section ?? hop;
    const card = cardRef.current;
    const vw = window.innerWidth || 0;
    const vh = window.innerHeight || 0;
    // The cue is left out: it shows because of this very measure.
    const phoneCardTop = L.isPhone && card ? cardTopWithout(card, ".sg-where") : null;
    const band = target ? visibleBand(target, phoneCardTop) : { top: 0, bottom: vh };
    // The help button sits above a phone's card and follows it a frame late. Read off the screen, it would be where the
    // LAST choice put it, and the note would step aside for that, back and forth. So its place is worked out from the card.
    const launcher = L.isPhone && document.querySelector(LAUNCHER) ? HELP_BUBBLE_CORNER_GAP + HELP_BUBBLE_LAUNCHER_SIZE : 0;
    const skip = L.isPhone ? `[${OWN_ATTR}],${LAUNCHER}` : `[${OWN_ATTR}]`;
    const cardBox = card?.getBoundingClientRect();
    let note: GuideNotePlace | null = null;
    if (section) {
      const s = boxOf(section);
      const width = L.isPhone ? Math.max(0, vw - 24) : Math.max(220, Math.min(440, s.width, vw - 16));
      const left = L.isPhone ? 12 : Math.max(8, Math.min(s.left, vw - width - 8));
      const obstacles = pageTextBoxes(skip, { top: 0, left: 0, width: vw, height: vh });
      // On a computer the guide's card is beside the page: the note must not lie on it either.
      const guideCard = L.isPhone ? undefined : cardBox;
      if (guideCard) obstacles.push(guideCard);
      note = placeGuideNote({
        ring: ringAround(s),
        heightAt: (w) => noteHeightAt(noteRef.current, w),
        left,
        width,
        bandTop: band.top,
        bandBottom: L.isPhone && card ? visibleBand(section, cardTopWithout(card, ".sg-tip,.sg-where") - launcher).bottom : band.bottom,
        vh,
        obstacles,
        rightEdge: guideCard && guideCard.left >= s.left + s.width ? guideCard.left : vw,
        phone: L.isPhone,
      });
    }
    let room = 0;
    // v3.5.0: minimized, the corner button (with its X, if it has one) lies over the page's end as the card does.
    const shownBox = cardBox ?? cornerButtonOf(pillRef.current)?.getBoundingClientRect();
    if (L.isPhone && shownBox?.height) {
      // Room for the help button above it too, or it would lie on the last field.
      room = Math.round(vh - shownBox.top) + launcher;
      // GD-10878: the card gets shorter when the words leave it. Room that followed it down would pull the end of the
      // page back under the reader's finger. So it only grows, until the step, the window, the bar (all that is below
      // the card) or the list changes. The corner button's words change with every step done: its room has no step.
      const key = [card ? L.current?.id : "pill", vw, vh, Math.round(vh - shownBox.bottom), L.listOpen].join();
      room = Math.max(room, roomRef.current[key] ?? 0);
      roomRef.current = { [key]: room };
    }
    const next: TargetView = {
      note,
      room,
      phase: step ? (section ? "fill" : "find") : null,
      hopKey,
      dir: target ? directionFor(target, band) : null,
      hop: hop ? boxOf(hop) : null,
      section: section ? boxOf(section) : null,
      dock: L.docked && card ? boxOf(card) : null,
      bandTop: band.top,
      bandBottom: band.bottom,
      vw,
      vh,
    };
    setView((prev) => (sameView(prev, next) ? prev : next));

    // The step arrives on its page: bring the section into view once (to the top of the screen on a phone).
    if (!step || !section) {
      scrolledForRef.current = null;
    } else if (scrolledForRef.current !== step.id) {
      scrolledForRef.current = step.id;
      const el = section;
      const run = () => {
        if (!aliveRef.current) return;
        const noteEl = noteRef.current;
        if (noteEl) {
          let space = (noteEl.offsetHeight || 140) + NOTE_GAP * 2;
          // Something already lies in the strip above the section, so the note won't go there: ask for no more than
          // TOP_BAR_SPACE, about an app's top bar, so more of the section shows above the guide's card.
          const s = boxOf(el);
          const above = { top: s.top - space, left: s.left, width: s.width, height: space - NOTE_GAP };
          if (pageTextBoxes(skip, above).length > 0) space = Math.min(space, TOP_BAR_SPACE);
          el.style.setProperty(NOTE_SPACE_VAR, px(space));
        }
        scrollToTarget(el, latestRef.current.isPhone ? "start" : "nearest");
        schedule.current();
      };
      if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(run);
      else window.setTimeout(run, 16);
    }
  }, [consumeStepParam, scrollToTarget, syncMark]);

  schedule.current = () => {
    if (!aliveRef.current || frameRef.current) return;
    const run = () => {
      frameRef.current = null;
      measure();
    };
    if (typeof window.requestAnimationFrame === "function") frameRef.current = { id: window.requestAnimationFrame(run), raf: true };
    else frameRef.current = { id: window.setTimeout(run, 16), raf: false };
  };

  React.useEffect(() => {
    setMounted(true);
  }, []);

  /* Watch the page: DOM changes (a menu opening, a client navigation), scrolling (window or any panel), resizing. */
  React.useEffect(() => {
    if (!mounted) return undefined;
    aliveRef.current = true;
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
    window.addEventListener("popstate", onChange);
    onChange();
    return () => {
      aliveRef.current = false;
      observer?.disconnect();
      window.removeEventListener("scroll", onChange);
      document.removeEventListener("scroll", onChange, { capture: true });
      window.removeEventListener("resize", onChange);
      window.removeEventListener("popstate", onChange);
      const f = frameRef.current;
      if (f) {
        if (f.raf) window.cancelAnimationFrame(f.id);
        else window.clearTimeout(f.id);
        frameRef.current = null;
      }
      const marked = markedRef.current;
      if (marked) {
        marked.el.removeAttribute(ACTIVE_ATTR);
        marked.el.style.removeProperty(NOTE_SPACE_VAR);
        markedRef.current = null;
      }
    };
  }, [mounted]);

  /* Re-measure after every render: the step, the phase or the card's size may have changed. */
  useIsoLayoutEffect(() => {
    if (mounted) schedule.current();
  });

  /* Tell <SetupGuideLayout> whether to show the column (before paint, so the card never flashes in a hidden one). */
  useIsoLayoutEffect(() => {
    if (!dockCtx) return undefined;
    dockCtx.setWantsDock(docked);
    return undefined;
  }, [dockCtx, docked]);
  // Same phase as the effect above, so its cleanup (a new context, or unmount) runs before that effect sets the value.
  useIsoLayoutEffect(() => {
    if (!dockCtx) return undefined;
    return () => dockCtx.setWantsDock(false);
  }, [dockCtx]);

  /*
   * 7152: room below the page while the phone's card (v3.5.0: or the corner button) lies over it, so its last field can
   * be scrolled above it. For content that scrolls with the page; a panel that scrolls by itself gets none.
   */
  const room = mounted && isPhone && !hidden && list.length > 0 ? view.room : 0;
  const setLayoutRoom = dockCtx?.setRoom;
  const hasRoom = room > 0;
  // The body's own padding is read once per opening (and window width), not on every change of the room: to read it ours
  // has to come off, and the browser would cut the scroll back to the shorter page in that moment.
  useIsoLayoutEffect(() => {
    if (!hasRoom) {
      roomRef.current = {}; // closed: measured anew next time
      return undefined;
    }
    if (setLayoutRoom) return () => setLayoutRoom(0);
    const body = document.body;
    const before = body.style.paddingBottom;
    bodyPadRef.current = parseFloat(window.getComputedStyle(body).paddingBottom) || 0;
    return () => {
      body.style.paddingBottom = before;
    };
  }, [hasRoom, setLayoutRoom, view.vw]);
  useIsoLayoutEffect(() => {
    if (!hasRoom) return;
    if (setLayoutRoom) setLayoutRoom(room);
    else document.body.style.paddingBottom = px(bodyPadRef.current + room);
  }, [hasRoom, room, setLayoutRoom, view.vw]);

  /* D-25: remember what was focused outside the guide, so a reopened guide can give focus back to its opener. */
  React.useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const onFocusIn = (e: FocusEvent) => {
      const t = e.target;
      if (!(t instanceof HTMLElement) || t === document.body || t.closest(`[${OWN_ATTR}]`)) return;
      const rest = focusHistoryRef.current.filter((x) => x !== t);
      rest.push(t);
      focusHistoryRef.current = rest.slice(-FOCUS_HISTORY);
    };
    document.addEventListener("focusin", onFocusIn, true);
    return () => document.removeEventListener("focusin", onFocusIn, true);
  }, []);

  /*
   * D-25: the app turned `open` on (before paint, so a guide that was closed never flashes). Forget the last close,
   * note what to give focus back to (the focused element if there is one, else the recent ones, newest first), and ask
   * for focus to move into the guide. When `open` is off again, a dismissal made here is forgotten.
   */
  useIsoLayoutEffect(() => {
    const isOpen = open === true;
    if (isOpen && !prevOpenRef.current) {
      setClosed(false);
      setDismissed(false);
      closingRef.current = false; // S-32: a reopened guide can be closed early again
      // S-32 (2703): a menu reopen ends a saved early close. Report the state without it, once, other fields as saved.
      const L = latestRef.current;
      if (L.st.closedEarly === true) {
        const { closedEarly: _ended, ...rest } = L.st;
        void _ended;
        L.emit(rest);
      }
      const active = typeof document !== "undefined" ? document.activeElement : null;
      const candidates: HTMLElement[] = [];
      if (active instanceof HTMLElement && active !== document.body && !active.closest(`[${OWN_ATTR}]`)) candidates.push(active);
      for (const el of [...focusHistoryRef.current].reverse()) if (!candidates.includes(el)) candidates.push(el);
      openerCandidatesRef.current = candidates;
      focusNextRef.current = "reopen";
    }
    if (!isOpen) setDismissed((was) => (was ? false : was));
    prevOpenRef.current = isOpen;
  }, [open]);

  /*
   * Focus follows minimize / restore, and (D-25) reopen / dismiss. A4-1: on a computer the restored card lands in the
   * dock column, which shows only on the layout's next render; focusing it while the column is still `display: none`
   * silently does nothing. So the request stays pending until the target is shown and actually holds focus, retried
   * each frame (cancelled on unmount and on the next render, which retries itself).
   *   "pill" / "card": after Minimize / the corner button (as before).
   *   "reopen": the heading, once the reopened card is on screen.
   *   "opener": the element that opened the guide (the app's `openerRef`, else what was focused then), once the
   *     reopened card is gone.
   */
  React.useEffect(() => {
    const target = focusNextRef.current;
    if (!target) return undefined;
    const waiting =
      target === "pill" ? !st.minimized : target === "card" ? st.minimized : target === "reopen" ? !reopened : reopened;
    if (waiting) return undefined; // the app hasn't applied the change yet
    if (target === "reopen" && list.length === 0) return undefined; // steps still loading: nothing to focus yet
    if (target === "opener" && !openerRef?.current && openerCandidatesRef.current.length === 0) {
      focusNextRef.current = null; // nothing to give focus back to
      return undefined;
    }
    const resolveOpener = (): HTMLElement | null => {
      const passed = openerRef?.current ?? null;
      if (passed && passed.isConnected) return passed;
      return openerCandidatesRef.current.find((el) => el.isConnected) ?? null;
    };
    let frame: { id: number; raf: boolean } | null = null;
    let attempts = 0;
    const attempt = () => {
      frame = null;
      const el = target === "pill" ? pillRef.current : target === "opener" ? resolveOpener() : headingRef.current;
      if (el && (target === "opener" || !inHiddenDock(el))) {
        el.focus();
        if (document.activeElement === el) {
          focusNextRef.current = null;
          return;
        }
      }
      attempts += 1;
      if (attempts >= FOCUS_ATTEMPTS) {
        focusNextRef.current = null;
        console.warn("[SetupGuide] could not move focus after minimize/restore/reopen", { target });
        return;
      }
      if (typeof window.requestAnimationFrame === "function") frame = { id: window.requestAnimationFrame(attempt), raf: true };
      else frame = { id: window.setTimeout(attempt, 16), raf: false };
    };
    attempt();
    return () => {
      if (!frame) return;
      if (frame.raf) window.cancelAnimationFrame(frame.id);
      else window.clearTimeout(frame.id);
    };
  });

  /* S-32: focus moves into the confirm panel when it opens ("Keep setting up", the safe choice). */
  React.useEffect(() => {
    if (!confirmOpen) return;
    const el = keepRef.current;
    if (el) el.focus();
  }, [confirmOpen]);

  /* S-32: once the panel is gone after "Keep setting up" (or Escape), focus goes back to the X that opened it. */
  React.useEffect(() => {
    const from = returnToXRef.current;
    if (!from || confirmOpen) return;
    returnToXRef.current = null;
    const el = from === "pill" ? pillXRef.current : cardXRef.current;
    if (el && el.isConnected) el.focus();
  });

  /* ─── Actions ─── */

  const start = () => emit({ ...st, started: true, minimized: false, currentStepId: nextSetupStep(list, { ...st, currentStepId: null }) });
  const openStep = (id: string) => {
    setListOpen(false);
    // K-1716: the step already on screen. Re-selecting it changed nothing, which looked like a dead link. Now: on its
    // page, bring the section up, focus what's still missing and ask the app to re-read (a save may have just landed);
    // anywhere else, go to its page.
    if (current && id === current.id && st.started) {
      if (focusField(setupMissingItems(current)[0]?.field)) retry();
      else takeMeThere(current);
      return;
    }
    emit({ ...st, started: true, minimized: false, currentStepId: id });
  };
  const takeMeThere = (step: SetupGuideStep) => {
    try {
      onNavigate(step.href);
    } catch (err) {
      console.error("[SetupGuide] onNavigate threw", { stepId: step.id, href: step.href, err });
    }
  };
  const markDone = (step: SetupGuideStep) => {
    if (step.done !== true) return; // R2: only data saved where it lives makes a step done
    const later = st.later.filter((x) => x !== step.id);
    emit({ ...st, later, currentStepId: nextSetupStep(list, { ...st, later, currentStepId: step.id }) });
  };
  const putOff = (step: SetupGuideStep) => {
    if (step.required === true) return; // R3: required steps cannot be put off
    const later = st.later.includes(step.id) ? st.later : [...st.later, step.id];
    emit({ ...st, later, currentStepId: nextSetupStep(list, { ...st, later, currentStepId: step.id }) });
  };
  const minimize = () => {
    focusNextRef.current = "pill";
    setListOpen(false);
    emit({ ...st, minimized: true });
  };
  const restore = () => {
    focusNextRef.current = "card";
    emit({ ...st, minimized: false });
  };
  const notifyOpenChange = (next: boolean) => {
    try {
      onOpenChange?.(next);
    } catch (err) {
      console.error("[SetupGuide] onOpenChange threw", { next, err });
    }
  };
  /**
   * D-25: closes the guide (a finished guide's X, the early close, or reopenedExit="close"). Removes the guide now (the
   * card, the corner button and the page marks), then tells the app once.
   * From a reopened guide it also ends the reopen: focus goes back to the opener and `onOpenChange(false)` is called.
   */
  const closeGuide = () => {
    setListOpen(false);
    setClosed(true);
    if (reopened) {
      setDismissed(true);
      focusNextRef.current = "opener";
      notifyOpenChange(false);
    }
    try {
      onClose?.({ allDone });
    } catch (err) {
      console.error("[SetupGuide] onClose threw", { allDone, err });
    }
  };
  /** D-25: a reopened guide that isn't finished ends by minimizing (the app's choice), and gives focus back to the opener. */
  const minimizeReopened = () => {
    setListOpen(false);
    setDismissed(true);
    focusNextRef.current = "opener";
    notifyOpenChange(false);
    emit({ ...st, minimized: true });
  };
  /** S-32: the X. Opens the confirm panel; nothing is closed yet. */
  const openConfirm = (from: "card" | "pill") => {
    if (!canCloseEarly) return;
    setListOpen(false);
    setConfirmFrom(from);
  };
  /**
   * Q317: the X. Unfinished: the S-32 warning panel. Finished: closes at once, reported as D-25's "Close guide" did
   * (`onClose({ allDone: true })`, no state saved, no `closeEarly.onClosed`): nothing is unfinished, so nothing to warn.
   */
  const pressX = (from: "card" | "pill") => {
    if (allDone) {
      if (closingRef.current) return;
      closingRef.current = true;
      setConfirmFrom(null);
      returnToXRef.current = null;
      closeGuide();
      return;
    }
    openConfirm(from);
  };
  /** S-32: "Keep setting up", Escape or a press outside the panel. The guide stays as it was. */
  const keepSettingUp = () => {
    returnToXRef.current = confirmFrom;
    setConfirmFrom(null);
  };
  /**
   * S-32: "Close the guide". The same close as a finished guide's X (`closeGuide`: gone now, card and corner button,
   * and `onClose`), then `closeEarly.onClosed` once. Steps keep their done or undone state; nothing is saved here.
   */
  const confirmCloseEarly = () => {
    if (closingRef.current || !canCloseEarly) return;
    closingRef.current = true;
    const unfinishedStepIds = list.filter((s) => s.done !== true).map((s) => s.id);
    setConfirmFrom(null);
    returnToXRef.current = null;
    closeGuide();
    // 2703: saved through the same state path as every other change, so the close holds on later visits. Only this
    // close adds it: a finished guide's X and reopenedExit="close" report no state, as before.
    emit({ ...st, closedEarly: true });
    try {
      if (typeof closeEarly?.onClosed === "function") closeEarly.onClosed({ unfinishedStepIds });
      else console.error("[SetupGuide] closeEarly.onClosed is not a function; the close was not recorded", { unfinishedStepIds });
    } catch (err) {
      console.error("[SetupGuide] closeEarly.onClosed threw", { unfinishedStepIds, err });
    }
  };
  /** S-32: the panel keeps focus inside itself (Tab and Shift+Tab wrap); Escape keeps the guide. */
  const onConfirmKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      keepSettingUp();
      return;
    }
    if (e.key !== "Tab") return;
    const panel = confirmRef.current;
    if (!panel) return;
    const items = Array.from(panel.querySelectorAll<HTMLElement>(CONFIRM_FOCUSABLE));
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !panel.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  };

  /**
   * The header button, and Escape: they always do the same thing. Q317: on its own guide it is always "Minimize", finished
   * or not, so it never changes under the person's cursor when the last step turns done; only the X closes. The one
   * case it closes: a reopened guide that is NOT finished, whose app asked for `reopenedExit="close"` (unchanged). Once
   * every step is done that guide reads "Minimize" too (A-8649), and its X closes it.
   */
  const closesGuide = reopened && reopenedExit === "close" && !allDone;
  const exitGuide = () => {
    if (closesGuide) closeGuide();
    else if (reopened) minimizeReopened();
    else minimize();
  };
  /** D-25: a link in the reopened list goes to its page through the app's router; a modified click is the browser's. */
  const onStepLink = (e: React.MouseEvent<HTMLAnchorElement>, step: SetupGuideStep) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    takeMeThere(step);
  };
  const retry = () => {
    try {
      onRefresh?.();
    } catch (err) {
      console.error("[SetupGuide] onRefresh threw", { stepId: current?.id, err });
    }
  };
  /**
   * K-1716: bring the outlined section into view and put focus on a field in it: the one named (a missing item's
   * `field`), else the section's first focusable element (another site's editor frame, when the fields live there).
   * Only while the step is being filled (its section is on this page). True when it ran.
   */
  const focusField = (field?: string): boolean => {
    if (view.phase !== "fill") return false;
    const section = markedRef.current?.el ?? null;
    if (!section) return false;
    scrollToTarget(section, isPhone ? "start" : "center");
    const named = field ? findGuideEl(field) : null;
    const target = named ?? section.querySelector<HTMLElement>(FOCUSABLE);
    if (target) {
      try {
        target.focus({ preventScroll: true });
      } catch (err) {
        console.error("[SetupGuide] could not focus the field", { stepId: current?.id, field, err });
      }
    }
    schedule.current();
    return true;
  };
  const seeIt = () => {
    const el = markedRef.current?.el;
    if (!el) return;
    scrollToTarget(el, isPhone ? "start" : "center");
    schedule.current();
  };

  /*
   * v2.58.0 (PFP GATEWAY 1688): the help bubble (same package) makes room for whatever the guide shows in the
   * bottom-right corner. It prefers the place above the corner button and the phone's card, and the place to the left
   * of a computer's open card. Where that doesn't fit, the ordinary order applies (`helpBubbleCornerPlacement`). One
   * shared offset (lib/corner-stack); nothing is drawn for it.
   */
  const cornerId = React.useId();
  const cornerShown = mounted && list.length > 0 && !hidden;
  /* 7152: an open card on a computer (docked or floating) asks for the place to its left; used where it fits. */
  const cornerBeside = !minimized && !isPhone;
  useIsoLayoutEffect(() => {
    if (!cornerShown || typeof window === "undefined") {
      reportCornerOccupant(cornerId, null);
      return undefined;
    }
    const pick = (): Element | null => {
      return minimized ? cornerButtonOf(pillRef.current) : cardRef.current;
    };
    const measure = () => {
      const box = measureCornerOccupant(pick());
      reportCornerOccupant(cornerId, box && cornerBeside ? { ...box, beside: true } : box);
      schedule.current();
    };
    measure();
    const el = pick();
    let observer: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== "undefined") {
      try {
        observer = new ResizeObserver(measure);
        observer.observe(el);
      } catch (err) {
        console.error("[SetupGuide] could not watch the corner widget's size", { err });
      }
    }
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
      reportCornerOccupant(cornerId, null);
    };
  }, [cornerShown, cornerBeside, minimized, isPhone, docked, showX, cornerId]);

  if (!mounted || list.length === 0 || typeof document === "undefined") return null;

  /* ─── Derived text ─── */

  const total = list.length;
  const doneN = list.filter((s) => s.done === true).length;
  const requiredLeft = list.filter((s) => s.required === true && s.done === false).length;
  const notChecked = list.filter((s) => s.done === "unknown").length;
  const progressText =
    `${doneN} of ${total} done` +
    (requiredLeft > 0 ? ` · ${requiredLeft} required left` : "") +
    (notChecked > 0 ? ` · ${notChecked} not checked` : "");
  const pillText =
    `Setup guide · ${doneN} of ${total}` +
    (requiredLeft > 0 ? ` · ${requiredLeft} required left` : "") +
    (notChecked > 0 ? ` · ${notChecked} not checked` : "");

  const atFill = current !== null && view.phase === "fill";
  const stepIndex = current ? list.findIndex((s) => s.id === current.id) : -1;
  const goLabel = typeof wayThereLabel === "string" && wayThereLabel.trim() !== "" ? wayThereLabel.trim() : DEFAULT_WAY_THERE_LABEL;
  let how = "";
  if (current) {
    const find = typeof current.coach?.find === "string" ? current.coach.find.trim() : "";
    if (atFill) how = "Fill in the highlighted part of this page.";
    else if (!menuHops) how = find !== "" ? find : `"${goLabel}" goes straight to it.`;
    else if (view.hopKey) how = `${current.coach?.find ?? ""} Click the highlighted item.`.trim();
    else how = `${current.coach?.find ?? ""} "${goLabel}" goes straight to it.`.trim();
  }
  const stepAnnouncement = !st.started
    ? ""
    : current
      ? `Step ${stepIndex + 1} of ${total}: ${current.title}. ${how}`
      : "Setup finished.";
  // D-25: the polite line also says when the guide was reopened, and (kept after the card is gone) when it was closed.
  // 2703: a guide hidden by a saved early close says nothing on load; "closed" is only for a close made on this page.
  const announcement = hidden
    ? closed
      ? "Setup guide closed."
      : ""
    : reopened
      ? `Setup guide opened. ${progressText}. ${stepAnnouncement}`.trim()
      : stepAnnouncement;

  /* ─── The card ─── */

  const layout: "docked" | "phone" | "floating" = isPhone ? "phone" : docked ? "docked" : "floating";
  const showList = !isPhone || listOpen || reopened;

  /* The step's words, for the note on the page or for the card. */
  const coach = current?.coach;
  const tip = coach?.tip ? <p>{coach.tip}</p> : null;
  const todo = Array.isArray(coach?.todo) && coach.todo.length > 0 ? (
    <ol>
      {coach.todo.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ol>
  ) : null;

  let now: React.ReactNode;
  if (!st.started) {
    now = (
      <div className="sg-now">
        <p className="sg-kicker">{planLabel && planLabel.trim() !== "" ? planLabel : "Welcome"}</p>
        <h3>{firstName && firstName.trim() !== "" ? `Welcome, ${firstName.trim()}` : "Welcome"}</h3>
        <p>I'll walk you to each page you need and show you what to fill in, so you'll know where everything is.</p>
        <div className="sg-row">
          <button type="button" className="sg-btn sg-btn--primary" onClick={start}>
            Get set up
          </button>
        </div>
      </div>
    );
  } else if (!current) {
    const optionalLeft = list.filter((s) => s.done !== true).length;
    now = (
      <div className="sg-now">
        <p className="sg-kicker">Setup finished</p>
        <h3>{optionalLeft > 0 ? "The required steps are done" : "You're all set"}</h3>
        <p>
          {optionalLeft > 0
            ? `${optionalLeft} optional step${optionalLeft === 1 ? " is" : "s are"} left. Pick one below whenever you're ready.`
            : "Everything is saved where it lives, so you can change it there any time."}
        </p>
      </div>
    );
  } else {
    const isDone = current.done === true;
    const showDone = atFill || isDone;
    const missing = setupMissingItems(current);
    const why = atFill && current.done === false;
    now = (
      <div className="sg-now">
        <p className="sg-kicker">
          Step {stepIndex + 1} of {total} · {current.required ? "Required" : "Optional"}
        </p>
        <h3>{current.title}</h3>
        {atFill && view.note?.where === "card" && (tip || todo) ? (
          <div className="sg-tip" data-setup-guide-tip="">
            {tip}
            {todo}
          </div>
        ) : null}
        <p>{how}</p>
        <div className="sg-row">
          {showDone ? (
            <button
              type="button"
              className="sg-btn sg-btn--primary"
              disabled={!isDone}
              aria-describedby={!isDone && why ? whyId : undefined}
              onClick={() => markDone(current)}
            >
              Done, next step
            </button>
          ) : null}
          {!atFill ? (
            <button
              type="button"
              className={cn("sg-btn", showDone ? "" : "sg-btn--primary")}
              onClick={() => takeMeThere(current)}
            >
              {goLabel}
            </button>
          ) : null}
          {current.required ? null : (
            <button type="button" className="sg-btn" onClick={() => putOff(current)}>
              Do this later
            </button>
          )}
        </div>
        {current.done === "unknown" ? (
          <div>
            <p className="sg-unknown" role="status">
              We couldn't check this step just now.
            </p>
            {onRefresh ? (
              <div className="sg-row" style={{ marginTop: 8 }}>
                <button type="button" className="sg-btn" onClick={retry}>
                  Retry
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
        {why ? (
          <p className="sg-why" id={whyId}>
            {missing.length > 0 ? (
              <>
                Still needed:{" "}
                {missing.map((m, i) => (
                  <React.Fragment key={`${i}-${m.label}`}>
                    {i === 0 ? null : i === missing.length - 1 ? " and " : ", "}
                    <button type="button" className="sg-need" onClick={() => focusField(m.field)}>
                      {m.label}
                    </button>
                  </React.Fragment>
                ))}
                .
              </>
            ) : (
              "Fill in and save this part to continue."
            )}
          </p>
        ) : null}
        {view.dir ? <WayThereCue dir={view.dir} onClick={seeIt} copy={WAY_THERE_DEFAULT_COPY} /> : null}
      </div>
    );
  }

  const card = minimized || hidden ? null : (
    <aside
      ref={cardRef}
      aria-label="Setup guide"
      className="sg-card"
      data-layout={layout}
      {...{ [OWN_ATTR]: "" }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          exitGuide();
        }
      }}
    >
      <div className="sg-hd">
        <h2 ref={headingRef} id={headingId} tabIndex={-1}>
          Setup guide
        </h2>
        <div className="sg-hd-actions">
          {isPhone && !reopened ? (
            <button
              type="button"
              className="sg-btn sg-btn--small"
              aria-expanded={listOpen}
              aria-controls={listId}
              onClick={() => setListOpen((v) => !v)}
            >
              {listOpen ? "Hide steps" : "Steps"}
            </button>
          ) : null}
          <button type="button" className="sg-btn sg-btn--small" onClick={exitGuide}>
            {closesGuide ? "Close guide" : "Minimize"}
          </button>
          {showX ? (
            <button
              ref={cardXRef}
              type="button"
              className="sg-x"
              aria-label="Close the setup guide"
              aria-haspopup={canCloseEarly ? "dialog" : undefined}
              aria-expanded={canCloseEarly ? confirmFrom === "card" : undefined}
              onClick={() => pressX("card")}
            >
              <CloseIcon />
            </button>
          ) : null}
        </div>
      </div>
      <div className="sg-bd">
        <div>
          <p className="sg-progress-line">{progressText}</p>
          <div
            className="sg-bar"
            role="progressbar"
            aria-label="Setup progress"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={doneN}
            aria-valuetext={progressText}
          >
            <i style={{ width: `${total === 0 ? 0 : Math.round((doneN / total) * 100)}%` }} />
          </div>
        </div>
        {now}
        <ol id={listId} className="sg-steps" hidden={!showList} aria-label="Setup steps">
          {list.map((s, n) => {
            const status = s.done === true ? "done" : st.later.includes(s.id) ? "later" : s.done === "unknown" ? "unknown" : "todo";
            if (reopened && typeof s.href === "string" && s.href.trim() !== "") {
              // D-25: reopened, each step is a link to the page where it lives, with its done mark in words.
              return (
                <li key={s.id}>
                  <a
                    className="sg-step"
                    href={s.href}
                    data-status={status}
                    aria-current={current?.id === s.id ? "step" : undefined}
                    onClick={(e) => onStepLink(e, s)}
                  >
                    <span className="sg-dot" aria-hidden="true">
                      {status === "done" ? "✓" : n + 1}
                    </span>
                    <span className="sg-step-title">{s.title}</span>
                    <span className="sg-tags">
                      <span className="sg-tag sg-tag--soft">
                        {status === "done" ? "Done" : status === "unknown" ? "Not checked" : status === "later" ? "Later" : "Not done"}
                      </span>
                      {status === "todo" && s.required ? <span className="sg-tag sg-tag--req">Required</span> : null}
                    </span>
                  </a>
                </li>
              );
            }
            return (
              <li key={s.id}>
                <button
                  type="button"
                  className="sg-step"
                  data-status={status}
                  aria-current={current?.id === s.id ? "step" : undefined}
                  onClick={() => openStep(s.id)}
                >
                  <span className="sg-dot" aria-hidden="true">
                    {status === "done" ? "✓" : n + 1}
                  </span>
                  <span>{s.title}</span>
                  {status === "done" ? (
                    <span className="sg-tag sg-tag--soft">Done</span>
                  ) : status === "unknown" ? (
                    <span className="sg-tag sg-tag--soft">Not checked</span>
                  ) : status === "later" ? (
                    <span className="sg-tag sg-tag--soft">Later</span>
                  ) : s.required ? (
                    <span className="sg-tag sg-tag--req">Required</span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </aside>
  );

  /* ─── Overlays on the page (never block a click) ─── */

  const overlays: React.ReactNode[] = [];
  if (current && !minimized && !hidden) {
    if (view.phase === "find" && view.hop && !view.dir) {
      const place = placeLabel(view.hop, view.vw);
      overlays.push(
        <div key="label" className="sg-label" aria-hidden="true" data-setup-guide-label="" style={{ top: place.top, left: place.left, right: place.right }}>
          {place.text}
        </div>,
      );
    }
    if (view.phase === "fill" && view.section) {
      const s = view.section;
      const ring: Box = ringAround(s);
      const holes = view.dock ? [ring, view.dock] : [ring];
      overlays.push(
        <WayThereFade key="fade" mark="setup-guide" vw={view.vw} vh={view.vh} holes={holes} />,
        <WayThereRing key="ring" mark="setup-guide" ring={ring} />,
      );
      const note = view.note;
      if (note) overlays.push(
        <WayThereNote
          key="note"
          ref={noteRef}
          label={`Setup guide: ${current.title}`}
          arrow={note.arrow}
          top={note.top}
          left={note.left}
          width={note.width}
          veiled={note.where !== "page"}
        >
          <b>{current.title}</b>
          {tip}
          {todo}
        </WayThereNote>,
      );
    }
  }

  /* ─── S-32: the confirm panel (only with `closeEarly`, while a step is unfinished) ─── */

  let confirmPanel: React.ReactNode = null;
  if (confirmOpen && closeEarly) {
    const lines = closeEarly.lines !== null && typeof closeEarly.lines === "object" ? closeEarly.lines : {};
    const items: { id: string; line: string }[] = [];
    for (const s of list) {
      if (s.done === true) continue;
      const raw = Object.prototype.hasOwnProperty.call(lines, s.id) ? (lines as Record<string, unknown>)[s.id] : undefined;
      if (typeof raw === "string" && raw.trim() !== "") items.push({ id: s.id, line: raw.trim() });
    }
    const hint =
      typeof closeEarly.reopenHint === "string" && closeEarly.reopenHint.trim() !== "" ? closeEarly.reopenHint.trim() : DEFAULT_REOPEN_HINT;
    confirmPanel = (
      <>
        <div className="sg-confirm-scrim" aria-hidden="true" data-setup-guide-confirm-scrim="" onClick={keepSettingUp} />
        <div
          ref={confirmRef}
          className="sg-confirm"
          role="dialog"
          aria-modal="true"
          aria-label="Close the setup guide?"
          data-setup-guide-confirm=""
          onKeyDown={onConfirmKey}
        >
          <h2>Close the setup guide?</h2>
          {items.length > 0 ? (
            <ul data-setup-guide-confirm-lines="">
              {items.map((it) => (
                <li key={it.id} data-step-id={it.id}>
                  {it.line}
                </li>
              ))}
            </ul>
          ) : null}
          <p>{hint}</p>
          <div className="sg-row">
            <button type="button" className="sg-btn" onClick={confirmCloseEarly}>
              Close the guide
            </button>
            <button ref={keepRef} type="button" className="sg-btn sg-btn--primary" onClick={keepSettingUp}>
              Keep setting up
            </button>
          </div>
        </div>
      </>
    );
  }

  const bodyLayer = (
    <div data-setup-guide-root="" {...{ [OWN_ATTR]: "" }}>
      <style>{CSS}</style>
      {reopened ? <style>{CSS_REOPENED}</style> : null}
      {showX ? <style>{CSS_CLOSE_EARLY}</style> : null}
      <div className="sg-sr" role="status" aria-live="polite">
        {announcement}
      </div>
      {overlays}
      {layout !== "docked" ? card : null}
      {minimized && !hidden ? (
        showX ? (
          <div className="sg-pillbar" data-setup-guide-pillbar="">
            <button ref={pillRef} type="button" className="sg-pill" onClick={restore}>
              {pillText}
            </button>
            <button
              ref={pillXRef}
              type="button"
              className="sg-x"
              aria-label="Close the setup guide"
              aria-haspopup={canCloseEarly ? "dialog" : undefined}
              aria-expanded={canCloseEarly ? confirmFrom === "pill" : undefined}
              onClick={() => pressX("pill")}
            >
              <CloseIcon />
            </button>
          </div>
        ) : (
          <button ref={pillRef} type="button" className="sg-pill" onClick={restore}>
            {pillText}
          </button>
        )
      ) : null}
      {confirmPanel}
    </div>
  );

  return (
    <>
      {createPortal(bodyLayer, document.body)}
      {layout === "docked" && card && dockCtx?.dock ? createPortal(card, dockCtx.dock) : null}
    </>
  );
}
SetupGuide.displayName = "SetupGuide";

export { SetupGuide, SetupGuideLayout };
