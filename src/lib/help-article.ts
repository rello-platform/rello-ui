/**
 * Help article components: the pure contract (v2.65.0, HELP PAGES P-6; SPEC-HELP-CENTER-PLATFORM-261209 §4.5).
 *
 * Root entry (server-safe): no React, no DOM, no env. The components that use these live in `/client`
 * (QuickAnswer, PlanBadge, StepScreenshot + ScreenshotLightbox, VideoSlot, GlossaryTerm, WasThisHelpful's `onNote`,
 * HelpArticle, HelpUnavailable).
 *
 * The help types themselves (HelpArticle, HelpImage, HelpPlan, …) are never redeclared here: they come from
 * `@rello-platform/help-content` with `import type` (one source of truth, platform CLAUDE.md "Type discipline").
 *
 * Every word a person reads is a copy key with a default below, so each app can set its own words (R-15: no brand
 * word is typed into any component; the support address and app name come in as props).
 */
import type { HelpBlock, HelpGlossaryTerm, HelpGoTo, HelpInline, HelpMarker, HelpPlan, HelpVideo } from "@rello-platform/help-content";

/* ─── Copy ─────────────────────────────────────────────────────────────────────────────────────────────────────── */

export interface QuickAnswerCopy {
  heading: string;
  /** The screen-reader name of the click path list. */
  pathLabel: string;
}

export interface PlanBadgeCopy {
  /** The pill, always shown when the article names a plan (R-20 item 2): "Included in: Rates". */
  includedIn: (planNames: string[]) => string;
  /** R-20 item 2, the reader doesn't have the plan: "Part of the Rates plan." */
  partOf: (planNames: string[]) => string;
  /** R-20 item 2: "You're on Signature." Empty list (the reader has no plan): an empty string leaves it out. */
  youreOn: (readerPlanNames: string[]) => string;
  seePlans: string;
}

export interface StepScreenshotCopy {
  /** The picture's button (M2): "Open the picture for step 1 full screen". */
  openLabel: (stepNumber: number) => string;
  zoomHint: string;
  standIn: string;
  dialogLabel: string;
  close: string;
  /** Below 1280 px, the opened picture's two ways to be seen (v3.3.0): the button that shows it all at once. */
  wholePicture?: string;
  /** The same button while it shows the whole picture: back to the large one. */
  fullSize?: string;
  /** The screen-reader name of the box the large picture moves in. */
  pictureBox?: string;
}

export interface VideoSlotCopy {
  comingSoonTitle: string;
  comingSoonBody: string;
  /** The video's screen-reader name. */
  videoLabel: (title: string) => string;
  captionsLabel: string;
  /** v3.1.0: the strip's button that turns the captions off and on: what it reads while they are on, and while off.
   *  Optional, like the two below, so that a whole copy object from before still fits; each has its default. */
  captionsOn?: string;
  captionsOff?: string;
  /** v3.1.0: the button that puts the film and its captions in full screen, and what it reads there. */
  fullScreen?: string;
  exitFullScreen?: string;
  transcript: string;
  /** v2.69.0 (R-111): the line above a ready video that carries its running time ("Video walk-through · 2:41"). */
  readyTitle: string;
  /** The running time's screen-reader words, from whole seconds: "Running time: 2 minutes 41 seconds". */
  runningTimeLabel: (seconds: number) => string;
  /** The chapter list's heading and its screen-reader name. */
  chapters: string;
  /** A chapter button's screen-reader name, from its title and its start as shown ("0:42"). */
  chapterLabel: (title: string, start: string) => string;
  /** v3.8.0: the line under a guide's title that goes to the video and starts it; its running time follows in brackets.
   *  Optional, so that a whole copy object from before still fits. */
  watchInstead?: string;
}

export interface GlossaryTermCopy {
  /** The popover's screen-reader name. */
  dialogLabel: (term: string) => string;
}

/** WasThisHelpful's words when the app passes `onNote` (and HelpArticle's "Was this helpful?"). */
export interface WasThisHelpfulNoteCopy {
  yes: string;
  no: string;
  thanksYes: string;
  /** After "No" when there is no note box (HelpArticle without `onNote`). */
  thanksNo: string;
  noteLabel: string;
  notePlaceholder: string;
  send: string;
  sending: string;
  thanksNote: string;
  /** Shown when the app's `onNote` failed and gave no words of its own. */
  sendFailed: string;
  retry: string;
}

export interface HelpArticleCopy {
  /** "4-minute read · Updated Dec 9, 2026"; `updated` is null when the date can't be read (that part is left out). */
  meta: (readMinutes: number | null, updated: string | null) => string;
  breadcrumbLabel: string;
  toolsLabel: string;
  onThisPage: string;
  copyLink: string;
  linkCopied: string;
  /** Followed by the link itself, so the person can copy it by hand. */
  copyFailed: string;
  messageUs: string;
  back: string;
  openFullPage: string;
  seeFullArticle: string;
  opensInNewTab: string;
  takeMeThere: string;
  related: string;
  feedbackHeading: string;
  calloutBeforeYouStart: string;
  calloutGoodToKnow: string;
  calloutTip: string;
  calloutTroubleshooting: string;
}

export interface HelpUnavailableCopy {
  message: string;
  retry: string;
  retrying: string;
  messageUs: string;
}

/** "A", "A or B", "A, B or C". */
export function helpOrList(names: readonly string[]): string {
  return joinList(names, "or");
}

/** "A", "A and B", "A, B and C". */
export function helpAndList(names: readonly string[]): string {
  return joinList(names, "and");
}

function joinList(names: readonly string[], word: string): string {
  const list = names.filter((n) => typeof n === "string" && n.trim() !== "");
  if (list.length <= 1) return list[0] ?? "";
  return `${list.slice(0, -1).join(", ")} ${word} ${list[list.length - 1]}`;
}

export const QUICK_ANSWER_DEFAULT_COPY: QuickAnswerCopy = {
  heading: "Quick answer",
  pathLabel: "Path",
};

export const PLAN_BADGE_DEFAULT_COPY: PlanBadgeCopy = {
  includedIn: (names) => `Included in: ${names.join(" · ")}`,
  partOf: (names) => `Part of the ${helpOrList(names)} plan.`,
  youreOn: (names) => (names.length === 0 ? "" : `You're on ${helpAndList(names)}.`),
  seePlans: "See plans",
};

const STEP_SCREENSHOT_WORDS: Required<StepScreenshotCopy> = {
  openLabel: (n) => `Open the picture for step ${n} full screen`,
  zoomHint: "Tap to enlarge",
  standIn: "Stand-in",
  dialogLabel: "Picture, full screen",
  close: "Close picture",
  wholePicture: "Whole picture",
  fullSize: "Full size",
  pictureBox: "The picture. Scroll to move around it.",
};

/** Typed as v3.1.0 typed it, so that a translation of its five words still compiles. */
export const STEP_SCREENSHOT_DEFAULT_COPY: StepScreenshotCopy = STEP_SCREENSHOT_WORDS;

export const VIDEO_SLOT_DEFAULT_COPY: Required<VideoSlotCopy> = {
  comingSoonTitle: "Video coming soon",
  comingSoonBody: "A short walk-through of these steps, with captions and a written transcript.",
  videoLabel: (title) => `Video: ${title}`,
  captionsLabel: "Captions",
  captionsOn: "Captions on",
  captionsOff: "Captions off",
  fullScreen: "Full screen",
  exitFullScreen: "Exit full screen",
  transcript: "Read the transcript",
  readyTitle: "Video walk-through",
  runningTimeLabel: (seconds) => `Running time: ${helpSpokenDuration(seconds)}`,
  chapters: "Chapters",
  chapterLabel: (title, start) => `Go to ${title}, at ${start} in the video`,
  watchInstead: "Watch the video instead",
};

export const GLOSSARY_TERM_DEFAULT_COPY: GlossaryTermCopy = {
  dialogLabel: (term) => term,
};

export const WAS_THIS_HELPFUL_NOTE_DEFAULT_COPY: WasThisHelpfulNoteCopy = {
  yes: "Yes",
  no: "No",
  thanksYes: "Thanks. Glad it helped.",
  thanksNo: "Thanks for telling us.",
  noteLabel: "What were you looking for?",
  notePlaceholder: "",
  send: "Send",
  sending: "Sending…",
  thanksNote: "Thanks. Your note goes to the team that writes these guides.",
  sendFailed: "Your note didn't send.",
  retry: "Retry",
};

export const HELP_ARTICLE_DEFAULT_COPY: HelpArticleCopy = {
  meta: (minutes, updated) => {
    const read = minutes === null ? "" : `${minutes}-minute read`;
    const upd = updated === null ? "" : `Updated ${updated}`;
    return [read, upd].filter(Boolean).join(" · ");
  },
  breadcrumbLabel: "Breadcrumb",
  toolsLabel: "Article tools",
  onThisPage: "On this page",
  copyLink: "Copy link",
  linkCopied: "Link copied.",
  copyFailed: "Couldn't copy the link. Here it is:",
  messageUs: "Still need help? Message us",
  back: "Back",
  openFullPage: "Open full page",
  seeFullArticle: "See the full article, with large pictures",
  opensInNewTab: "(opens in a new tab)",
  takeMeThere: "Take me there",
  related: "Related",
  feedbackHeading: "Was this helpful?",
  calloutBeforeYouStart: "Before you start",
  calloutGoodToKnow: "Good to know",
  calloutTip: "Pro tips",
  calloutTroubleshooting: "Troubleshooting",
};

export const HELP_UNAVAILABLE_DEFAULT_COPY: HelpUnavailableCopy = {
  message: "Help couldn't load right now.",
  retry: "Try again",
  retrying: "Trying again…",
  messageUs: "Message us",
};

/**
 * Merges an app's words over the defaults, key by key. A string override counts only when it has visible text; a
 * function override only when it is a function. Anything else keeps the default, so a bad override never blanks a
 * label. The same rule as `resolveHelpBubbleCopy`.
 */
export function resolveHelpCopy<T extends object>(defaults: T, overrides?: Partial<T> | null): T {
  if (!overrides || typeof overrides !== "object") return defaults;
  const out: Record<string, unknown> = { ...(defaults as Record<string, unknown>) };
  for (const key of Object.keys(defaults)) {
    const value: unknown = (overrides as Record<string, unknown>)[key];
    const fallback: unknown = (defaults as Record<string, unknown>)[key];
    if (typeof fallback === "function") {
      if (typeof value === "function") out[key] = value;
    } else if (typeof fallback === "string") {
      // An empty default (a placeholder) may be set to any string; a non-empty one only to visible text.
      if (typeof value === "string" && (fallback === "" || value.trim() !== "")) out[key] = value;
    }
  }
  return out as T;
}

/* ─── "Was this helpful?" note ──────────────────────────────────────────────────────────────────────────────────── */

/** The longest "What were you looking for?" note (HelpFeedbackEvent.note, ≤ 1000 characters). */
export const HELP_NOTE_MAX_CHARS = 1000;

/** What the app's `onNote` resolves: saved, or not saved with words the person can read. */
export type HelpNoteResult = { ok: true } | { ok: false; error: string };

/* ─── Plans (R-10, R-20 item 2) ────────────────────────────────────────────────────────────────────────────────── */

/**
 * "included": the reader has one of the article's plans. "not-included": the reader's plans are known and none is
 * the article's. "unknown": the app doesn't know the reader's plan (`null`), so nothing about it is said.
 */
export type HelpPlanStatus = "included" | "not-included" | "unknown";

export interface HelpPlanReading {
  status: HelpPlanStatus;
  /** The article's plan names, in the order given; entries without a key and a name are left out. */
  articlePlanNames: string[];
  /**
   * The reader's plan names, only when every one of the reader's keys has a name in the plan list; otherwise null
   * (a plan we can't name is never guessed: R-20 item 2 leaves the line out). `[]` = the reader has no plan.
   */
  readerPlanNames: string[] | null;
  /** Whether the "Part of the Rates plan. You're on Signature. See plans" line shows. */
  showPlanLine: boolean;
}

function isPlan(p: unknown): p is HelpPlan {
  return (
    typeof p === "object" &&
    p !== null &&
    typeof (p as HelpPlan).key === "string" &&
    (p as HelpPlan).key.trim() !== "" &&
    typeof (p as HelpPlan).name === "string" &&
    (p as HelpPlan).name.trim() !== ""
  );
}

/**
 * Reads the article's plans against the reader's. Decides nothing about access (R-5, R-10): the article always shows
 * in full; this only picks the words. `allPlans` names the reader's plans (the bundle's `plans`); it defaults to the
 * article's own plans.
 */
export function readHelpPlans(
  articlePlans: readonly HelpPlan[] | null | undefined,
  userPlanKeys: readonly string[] | null | undefined,
  allPlans?: readonly HelpPlan[] | null,
): HelpPlanReading {
  const mine = Array.isArray(articlePlans) ? articlePlans.filter(isPlan) : [];
  const articlePlanNames = mine.map((p) => p.name.trim());
  if (!Array.isArray(userPlanKeys)) {
    return { status: "unknown", articlePlanNames, readerPlanNames: null, showPlanLine: false };
  }
  const keys = userPlanKeys.filter((k): k is string => typeof k === "string" && k.trim() !== "");
  if (keys.length !== userPlanKeys.length) {
    // Something in the list we can't read: we don't know the reader's plan.
    return { status: "unknown", articlePlanNames, readerPlanNames: null, showPlanLine: false };
  }
  const articleKeys = new Set(mine.map((p) => p.key));
  if (keys.some((k) => articleKeys.has(k))) {
    return { status: "included", articlePlanNames, readerPlanNames: namesFor(keys, allPlans, mine), showPlanLine: false };
  }
  const readerPlanNames = namesFor(keys, allPlans, mine);
  return {
    status: "not-included",
    articlePlanNames,
    readerPlanNames,
    showPlanLine: articlePlanNames.length > 0 && readerPlanNames !== null,
  };
}

function namesFor(keys: string[], allPlans: readonly HelpPlan[] | null | undefined, fallback: HelpPlan[]): string[] | null {
  const list = (Array.isArray(allPlans) ? allPlans : fallback).filter(isPlan);
  const byKey = new Map(list.map((p) => [p.key, p.name.trim()]));
  const names: string[] = [];
  for (const k of keys) {
    const n = byKey.get(k);
    if (n === undefined) return null;
    if (!names.includes(n)) names.push(n);
  }
  return names;
}

/** The article's plan keys as plan entries, in the article's order; keys the plan list doesn't have are dropped. */
export function helpArticlePlans(articlePlanKeys: readonly string[] | null | undefined, allPlans: readonly HelpPlan[] | null | undefined): HelpPlan[] {
  if (!Array.isArray(articlePlanKeys) || !Array.isArray(allPlans)) return [];
  const byKey = new Map(allPlans.filter(isPlan).map((p) => [p.key, p]));
  const out: HelpPlan[] = [];
  for (const k of articlePlanKeys) {
    const p = typeof k === "string" ? byKey.get(k) : undefined;
    if (p && !out.includes(p)) out.push(p);
  }
  return out;
}

/* ─── Steps, links, terms, markers ─────────────────────────────────────────────────────────────────────────────── */

/** The anchor of step N on the full page ("On this page" links to it). */
export function helpStepAnchorId(stepNumber: number): string {
  return `help-step-${stepNumber}`;
}

export interface HelpStepEntry {
  n: number;
  title: string;
  goTo: HelpGoTo | null;
}

/** Every step of the article's body, numbered in reading order (steps inside callouts and Q&A answers included). */
export function collectHelpSteps(body: readonly HelpBlock[] | null | undefined): HelpStepEntry[] {
  const out: HelpStepEntry[] = [];
  const walk = (blocks: readonly HelpBlock[]) => {
    for (const b of blocks) {
      if (!b || typeof b !== "object") continue;
      if (b.t === "steps" && Array.isArray(b.items)) {
        for (const s of b.items) {
          if (!s || typeof s.title !== "string") continue;
          out.push({ n: out.length + 1, title: s.title, goTo: readHelpGoTo(s.goTo) });
        }
      } else if (b.t === "callout" && Array.isArray(b.c)) {
        walk(b.c);
      } else if (b.t === "qa" && Array.isArray(b.a)) {
        walk(b.a);
      }
    }
  };
  if (Array.isArray(body)) walk(body);
  return out;
}

/** A step's "Take me there" target, or null when it isn't a `{ path, guide }` of non-empty strings. */
export function readHelpGoTo(goTo: unknown): HelpGoTo | null {
  if (typeof goTo !== "object" || goTo === null) return null;
  const { path, guide } = goTo as Partial<HelpGoTo>;
  if (typeof path !== "string" || path.trim() === "" || typeof guide !== "string" || guide.trim() === "") return null;
  return { path, guide };
}

/** The glossary entry for a term (its name or an alias), ignoring case and outer spaces; null when there is none. */
export function findHelpGlossaryTerm(glossary: readonly HelpGlossaryTerm[] | null | undefined, name: string): HelpGlossaryTerm | null {
  if (!Array.isArray(glossary) || typeof name !== "string") return null;
  const want = name.trim().toLowerCase();
  if (want === "") return null;
  for (const g of glossary) {
    if (!g || typeof g.term !== "string" || typeof g.meaning !== "string") continue;
    if (g.term.trim().toLowerCase() === want) return g;
  }
  for (const g of glossary) {
    if (!g || typeof g.term !== "string" || typeof g.meaning !== "string" || !Array.isArray(g.aliases)) continue;
    if ((g.aliases as unknown[]).some((a) => typeof a === "string" && a.trim().toLowerCase() === want)) return g;
  }
  return null;
}

/** The plain words of inline content (for labels and hand-off lines). */
export function helpInlineText(inlines: readonly HelpInline[] | null | undefined): string {
  if (!Array.isArray(inlines)) return "";
  return inlines
    .map((n) => {
      if (!n || typeof n !== "object") return "";
      if (n.t === "text" || n.t === "code" || n.t === "ui") return typeof n.v === "string" ? n.v : "";
      return "c" in n ? helpInlineText(n.c) : "";
    })
    .join("");
}

/**
 * A link we will render: http(s), mailto, an in-app path ("/…", never "//…") or an in-page anchor ("#…"). Anything
 * else (javascript:, data:, a protocol-relative URL, a non-string) → null, and the words show without a link.
 */
export function safeHelpHref(href: unknown): string | null {
  if (typeof href !== "string") return null;
  const h = href.trim();
  if (h === "") return null;
  if (h.startsWith("#")) return h;
  if (h.startsWith("/")) return h.startsWith("//") || h.startsWith("/\\") ? null : h;
  if (/[\u0000-\u001f]/.test(h)) return null;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(h);
  if (!scheme) return null;
  return ["http", "https", "mailto"].includes(scheme[1]!.toLowerCase()) ? h : null;
}

/** "Dec 9, 2026" from an ISO time (read in UTC, so every reader sees the same day); null when it isn't a time. */
export function formatHelpUpdated(iso: unknown): string | null {
  if (typeof iso !== "string" || iso.trim() === "") return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(t));
}

/** A whole number of minutes ≥ 1, or null. */
export function helpReadMinutes(n: unknown): number | null {
  return typeof n === "number" && Number.isInteger(n) && n >= 1 ? n : null;
}

/** A plain email address (one @, a dot after it, no spaces), or null. */
export function helpSupportEmail(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(s) ? s : null;
}

export interface HelpMarkerBox {
  kind: "circle" | "box";
  n: number | null;
  /** Percent of the picture's width/height. A circle's left/top is its centre; a box's is its top-left corner. */
  left: number;
  top: number;
  width: number | null;
  height: number | null;
}

const isFraction = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1;

/**
 * Where a marker sits on its picture, in percent (R-7: markings sit on top of the picture, never inside it). A marker
 * the content checks would refuse (outside 0–1, a box with no size or past the edge) → null, and it is not drawn.
 */
export function helpMarkerBox(m: HelpMarker | null | undefined): HelpMarkerBox | null {
  if (!m || typeof m !== "object" || !isFraction(m.x) || !isFraction(m.y)) return null;
  const n = typeof m.n === "number" && Number.isInteger(m.n) && m.n >= 1 ? m.n : null;
  const pct = (v: number) => Math.round(v * 100000) / 1000;
  if (m.kind === "circle") return { kind: "circle", n, left: pct(m.x), top: pct(m.y), width: null, height: null };
  if (m.kind === "box") {
    if (!isFraction(m.w) || !isFraction(m.h) || m.w === 0 || m.h === 0) return null;
    if (m.x + m.w > 1 + 1e-9 || m.y + m.h > 1 + 1e-9) return null;
    return { kind: "box", n, left: pct(m.x), top: pct(m.y), width: pct(m.w), height: pct(m.h) };
  }
  return null;
}

/* ─── Help video: running time and chapters (v2.69.0, HELP PAGES R-111 points 3 and 4) ───────────────────────────── */

/**
 * One chapter of a ready video (R-111 point 3): id lowercase-hyphen and unique in the article, title plain text,
 * startSeconds a whole number, the first 0, each later one larger, all before the end.
 */
export interface HelpVideoChapter {
  id: string;
  title: string;
  startSeconds: number;
}

/** The film made for a phone (v3.4.0): the same recording, sound, length and captions in an upright picture. */
export interface HelpVideoPhone {
  src: string;
  poster: string;
  /** The film's measured size in pixels; the still has the same shape. */
  width: number;
  height: number;
}

/**
 * A ready video as the help bundle carries it from R-111 on. `durationSeconds` (measured from the file by the build) and
 * `chapters` are optional here: bundles built before R-111 have neither. The fields help-content already types come from
 * its HelpVideo (one source); only the new ones are added, until rello-ui's help-content pin carries them. `phone` came
 * with help-content 0.8.0; a video may have none.
 */
export type HelpReadyVideo = Extract<HelpVideo, { status: "ready" }> & {
  durationSeconds?: number;
  chapters?: HelpVideoChapter[];
  phone?: HelpVideoPhone;
};

/** What VideoSlot takes: help-content's HelpVideo, with a ready video's running time and chapters. */
export type HelpSlotVideo = Exclude<HelpVideo, { status: "ready" }> | HelpReadyVideo;

/** A ready video whose film and captions have addresses we will load: the only one that is drawn. Anything else: null. */
export function readHelpReadyVideo(video: unknown): { ready: HelpReadyVideo; src: string; captions: string } | null {
  if (!video || typeof video !== "object" || (video as HelpSlotVideo).status !== "ready") return null;
  const ready = video as HelpReadyVideo;
  const src = safeHelpHref(ready.src);
  const captions = safeHelpHref(ready.captions);
  return src && captions ? { ready, src, captions } : null;
}

/** The video's own anchor: `/dashboard/help/<slug>#video` lands on it (Growth's Watch button and still, R-111 point 4). */
export const HELP_VIDEO_ANCHOR_ID = "video";

/** A chapter's anchor: `#video-<chapter id>`. */
export function helpVideoChapterAnchorId(chapterId: string): string {
  return `${HELP_VIDEO_ANCHOR_ID}-${chapterId}`;
}

const wholeSeconds = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0;

/** A whole number of seconds ≥ 0 as a clock: "0:42", "2:41", "1:02:05" (an hour or more). Anything else → null. */
export function formatHelpVideoTime(seconds: unknown): string | null {
  if (!wholeSeconds(seconds) || !Number.isSafeInteger(seconds)) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** "2 minutes 41 seconds", "1 hour 5 seconds", "1 minute": the running time read aloud. */
export function helpSpokenDuration(seconds: number): string {
  const n = wholeSeconds(seconds) ? seconds : 0;
  const unit = (v: number, one: string) => (v === 0 ? null : `${v} ${one}${v === 1 ? "" : "s"}`);
  const parts = [unit(Math.floor(n / 3600), "hour"), unit(Math.floor((n % 3600) / 60), "minute"), unit(n % 60, "second")].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : "0 seconds";
}

/**
 * The running time, read from the bundle. Three outcomes, never one value for two of them (unknown is not absent):
 *   - `ok`: a whole number of seconds above 0, with its clock text;
 *   - `absent`: the bundle has no durationSeconds (a bundle from before R-111);
 *   - `invalid`: present but not a whole number above 0 (0, negative, NaN, a fraction, a string, …).
 * Only `ok` shows a time; the player never shows "0:00" for a running time.
 */
export type HelpVideoDuration =
  | { status: "ok"; seconds: number; text: string }
  | { status: "absent" }
  | { status: "invalid"; value: unknown };

export function readHelpVideoDuration(value: unknown): HelpVideoDuration {
  if (value === undefined) return { status: "absent" };
  const text = typeof value === "number" && value > 0 ? formatHelpVideoTime(value) : null;
  return text !== null ? { status: "ok", seconds: value as number, text } : { status: "invalid", value };
}

/**
 * The phone film, read from the bundle. Absent is normal; a value that is there but not usable is told apart from it.
 * Its addresses must be whole ones: an older loader leaves them relative, and a page would ask its own host for them.
 */
export type HelpVideoPhoneFilm = { status: "ok"; film: HelpVideoPhone } | { status: "absent" } | { status: "invalid" };

export function readHelpVideoPhone(value: unknown): HelpVideoPhoneFilm {
  if (value === undefined) return { status: "absent" };
  const { src, poster, width, height } = (value ?? {}) as Record<string, unknown>;
  const whole = (v: unknown) => {
    const href = safeHelpHref(v);
    if (href === null || !/^https?:\/\/[^/]/i.test(href)) return null;
    try {
      new URL(href); // which needs a host
      return href;
    } catch {
      return null; // the caller says so in the log
    }
  };
  const size = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;
  const film = whole(src);
  const still = whole(poster);
  if (!film || !still || !size(width) || !size(height)) return { status: "invalid" };
  return { status: "ok", film: { src: film, poster: still, width, height } };
}

/**
 * The chapter list, read from the bundle against R-111's contract. Four outcomes, each its own value:
 *   - `ok`: one or more chapters, all keeping the contract;
 *   - `empty`: an empty list (allowed: the video has no chapters);
 *   - `absent`: no chapters field (a bundle from before R-111);
 *   - `invalid`: the list breaks the contract (not an array, a bad field, a duplicate id, a first start other than 0,
 *     a start not after the one before, a start at or past the end); the whole list is dropped, the video stays.
 * The end is checked only when the running time is known (`durationSeconds`); with no usable running time it is not.
 */
export type HelpVideoChapters =
  | { status: "ok"; chapters: HelpVideoChapter[] }
  | { status: "empty" }
  | { status: "absent" }
  | { status: "invalid"; reason: string };

const CHAPTER_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function readHelpVideoChapters(value: unknown, durationSeconds: number | null): HelpVideoChapters {
  if (value === undefined) return { status: "absent" };
  if (!Array.isArray(value)) return { status: "invalid", reason: "not a list" };
  if (value.length === 0) return { status: "empty" };
  const seen = new Set<string>();
  const out: HelpVideoChapter[] = [];
  for (let i = 0; i < value.length; i++) {
    const c: unknown = value[i];
    if (!c || typeof c !== "object") return { status: "invalid", reason: `chapter ${i + 1} is not an object` };
    const { id, title, startSeconds } = c as Record<string, unknown>;
    if (typeof id !== "string" || !CHAPTER_ID.test(id)) return { status: "invalid", reason: `chapter ${i + 1} id is not lowercase-hyphen` };
    if (seen.has(id)) return { status: "invalid", reason: `chapter id "${id}" is used twice` };
    if (typeof title !== "string" || title.trim() === "") return { status: "invalid", reason: `chapter "${id}" has no title` };
    if (!wholeSeconds(startSeconds)) return { status: "invalid", reason: `chapter "${id}" start is not a whole number of seconds` };
    if (i === 0 && startSeconds !== 0) return { status: "invalid", reason: "the first chapter does not start at 0" };
    if (i > 0 && startSeconds <= out[i - 1]!.startSeconds) return { status: "invalid", reason: `chapter "${id}" does not start after the one before` };
    if (durationSeconds !== null && startSeconds >= durationSeconds) return { status: "invalid", reason: `chapter "${id}" starts at or past the end` };
    seen.add(id);
    out.push({ id, title: title.trim(), startSeconds });
  }
  return { status: "ok", chapters: out };
}
