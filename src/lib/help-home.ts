/**
 * Help Center home, search, the bubble's Help tab and the way there: the pure contract (v2.66.0, HELP PAGES P-7;
 * SPEC-HELP-CENTER-PLATFORM-261209 §4.5, KA rulings R-13, R-14 D-6/D-10, R-15, R-19, R-34).
 *
 * Root entry (server-safe): no React, no DOM, no env. The components that use these live in `/client` (HelpSearch,
 * HelpCenterHome, HelpTab, WayThere). The help types come from `@rello-platform/help-content` with `import type`
 * (never redeclared).
 *
 * Every word a person reads is a copy key with a default below, so each app can set its own words. No brand word is
 * typed here (R-15): the app name and the support name and address come in through the bundle's `names`.
 */
import type { HelpArticle, HelpSearchHit } from "@rello-platform/help-content";

/* ─── Event ids (R-34) ─────────────────────────────────────────────────────────────────────────────────────────── */

/**
 * What every help callback that reports something to the app carries (a "Was this helpful?" answer, a note, a search
 * that found nothing): an id this package minted for that one tap. The app sends it as the event's `clientEventId`, so
 * a re-send of the same tap is written once (PFP U-6: one row per id; a replay writes nothing new).
 */
export interface HelpEventMeta {
  clientEventId: string;
}

/** The shape every app's help event store accepts (R-34; PFP `HELP_EVENT_CLIENT_ID`). */
export const HELP_CLIENT_EVENT_ID_PATTERN = /^[A-Za-z0-9_-]{8,100}$/;

function hex(bytes: Uint8Array): string {
  let out = "";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out;
}

/**
 * A new event id: `crypto.randomUUID()` (36 characters, dashes kept) where the browser has it, else 32 hex characters
 * from `crypto.getRandomValues`, else (no Web Crypto at all) the time and `Math.random` in base 36. Every branch
 * matches `HELP_CLIENT_EVENT_ID_PATTERN`. It is a once-only key for one tap, not a secret.
 */
export function mintHelpClientEventId(): string {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  try {
    if (c && typeof c.randomUUID === "function") {
      const id = c.randomUUID();
      if (HELP_CLIENT_EVENT_ID_PATTERN.test(id)) return id;
    }
  } catch (err) {
    console.warn("[rello-ui.help] crypto.randomUUID failed; using getRandomValues", { err });
  }
  try {
    if (c && typeof c.getRandomValues === "function") return hex(c.getRandomValues(new Uint8Array(16)));
  } catch (err) {
    console.warn("[rello-ui.help] crypto.getRandomValues failed; using the time and Math.random", { err });
  }
  let id = Date.now().toString(36);
  while (id.length < 24) id += Math.random().toString(36).slice(2);
  return id.replace(/[^A-Za-z0-9]/g, "").slice(0, 40);
}

/* ─── "Take me there" (R-19) ───────────────────────────────────────────────────────────────────────────────────── */

/** The step a "Take me there" press came from (HelpArticle `onGoTo`'s second argument, v2.66.0): for the way-there note. */
export interface HelpGoToStep {
  title: string;
  stepNumber: number;
}

/* ─── Copy ─────────────────────────────────────────────────────────────────────────────────────────────────────── */

export interface HelpSearchCopy {
  /** The search box's label (read by screen readers). */
  label: string;
  placeholder: string;
  /** Before the suggestion chips (M1 "Try:"). */
  tryLabel: string;
  /** Above the results when they show in place (the bubble, M3 "Results"). */
  resultsHeading: string;
  /** How many results, for the live region. */
  resultsCount: (n: number) => string;
  /** A search that found nothing (M3). */
  zeroResults: (query: string) => string;
  /** The search index couldn't be read: not the same as finding nothing (R-4). */
  unavailable: string;
}

export interface HelpCenterHomeCopy {
  title: string;
  subtitle: (appName: string) => string;
  startHereTitle: string;
  yourPlan: (planName: string) => string;
  /** Before "N of M steps done." The approved M1 sentence is PathfinderPro's own; the default is any app's. */
  startHereIntro: string;
  stepsDone: (done: number, total: number) => string;
  /** Read after a finished step's words (screen readers). */
  stepDone: string;
  readFullGuide: string;
  popularTitle: string;
  topicsTitle: string;
  allArticles: string;
  fewerArticles: string;
  recentTitle: string;
  updated: (date: string) => string;
  wordsTitle: string;
  stuckTitle: string;
  stuckText: (supportName: string) => string;
  writeTo: string;
  messageUs: string;
  /** R-3: "Help content <sha7> · updated <age>". */
  footer: (sha7: string, age: string | null) => string;
  /** R-3: added when the last refresh failed and an older copy is showing. */
  footerStale: string;
  /** "updated <age>": the age words. */
  age: (minutes: number) => string;
}

export interface HelpTabCopy {
  listHeading: string;
  browse: string;
  opensInNewTab: string;
  messageUs: string;
  /** The line put in the composer on a hand-off (M3). */
  handoff: (title: string) => string;
  searchLabel: string;
  searchPlaceholder: string;
}

export interface WayThereCopy {
  scrollUp: string;
  scrollDown: string;
  /** The note's name for screen readers. */
  noteLabel: (title: string) => string;
  /** The name of the note's close button (an X; v2.67.0). */
  closeLabel: string;
}

export const HELP_SEARCH_DEFAULT_COPY: HelpSearchCopy = {
  label: "Search the Help Center",
  placeholder: "What do you need help with?",
  tryLabel: "Try:",
  resultsHeading: "Results",
  resultsCount: (n) => (n === 1 ? "1 result" : `${n} results`),
  zeroResults: (q) => `Nothing matches "${q}" yet. Try other words, or message us and we'll answer.`,
  unavailable: "Search isn't working right now. Browse the topics, or message us and we'll answer.",
};

function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

export const HELP_CENTER_HOME_DEFAULT_COPY: HelpCenterHomeCopy = {
  title: "Help Center",
  subtitle: (app) => `Step-by-step guides and quick answers for ${app}.`,
  startHereTitle: "Start here: Get set up",
  yourPlan: (plan) => `Your plan: ${plan}`,
  startHereIntro: "A few steps to get set up. You can do them in any order.",
  stepsDone: (done, total) => `${done} of ${total} steps done.`,
  stepDone: "(done)",
  readFullGuide: "Read the full guide",
  popularTitle: "Popular this week",
  topicsTitle: "Browse by topic",
  allArticles: "All articles",
  fewerArticles: "Show fewer",
  recentTitle: "Recently updated",
  updated: (date) => `Updated ${date}`,
  wordsTitle: "Words to know",
  stuckTitle: "Still stuck?",
  stuckText: (name) => `Send us a message and ${name} will answer by email.`,
  writeTo: "Or write to",
  messageUs: "Message us",
  footer: (sha7, age) => (age === null ? `Help content ${sha7}` : `Help content ${sha7} · updated ${age}`),
  footerStale: "· couldn't refresh",
  age: (m) =>
    m < 1 ? "just now" : m < 60 ? `${plural(m, "minute", "minutes")} ago` : m < 48 * 60 ? `${plural(Math.floor(m / 60), "hour", "hours")} ago` : `${plural(Math.floor(m / 1440), "day", "days")} ago`,
};

export const HELP_TAB_DEFAULT_COPY: HelpTabCopy = {
  listHeading: "Help for this page",
  browse: "Browse the Help Center",
  opensInNewTab: "(opens in a new tab)",
  messageUs: "Message us",
  handoff: (title) => `I read '${title}' and still need help: `,
  searchLabel: "Search help",
  searchPlaceholder: "Search help",
};

/** The Setup Guide's own cue (R-19 amended: reused, never a second copy). SetupGuide and WayThere both read it here. */
export const WAY_THERE_DEFAULT_COPY: WayThereCopy = {
  scrollUp: "↑ Scroll up to see it",
  scrollDown: "↓ Scroll down to see it",
  noteLabel: (title) => `Help: ${title}`,
  closeLabel: "Close highlight",
};

/* ─── Search ───────────────────────────────────────────────────────────────────────────────────────────────────── */

/** The shortest query help-content searches (counted in characters, so one emoji is one). */
export const HELP_SEARCH_MIN_CHARS = 2;
const QUERY_MAX_CHARS = 100;

/** Whether a query is long enough to be searched at all (help-content's "too-short" rule). */
export function helpSearchCanRun(query: unknown): boolean {
  return typeof query === "string" && [...query.trim()].length >= HELP_SEARCH_MIN_CHARS;
}

/**
 * The query as a zero-result event records it (HelpSearchMissEvent.query): trimmed, lowercased, at most 100
 * characters. Also what makes two queries "the same" for the once-per-distinct-query rule.
 */
export function helpSearchQueryKey(query: unknown): string {
  if (typeof query !== "string") return "";
  return [...query.trim().toLowerCase()].slice(0, QUERY_MAX_CHARS).join("").trim();
}

/** Why a search returned what it did, read from help-content's result. A plain array (no reason) is "unknown". */
export function helpSearchReason(result: unknown): "ok" | "no-match" | "too-short" | "unavailable" | "unknown" {
  const r = (result as { reason?: unknown } | null)?.reason;
  return r === "ok" || r === "no-match" || r === "too-short" || r === "unavailable" ? r : "unknown";
}

/** A title split into plain and matched pieces, for wrapping the matched words in `<mark>`. */
export function helpHighlight(text: unknown, terms: readonly unknown[] | null | undefined): { text: string; mark: boolean }[] {
  if (typeof text !== "string" || text === "") return [];
  const wanted = new Set((Array.isArray(terms) ? terms : []).filter((t): t is string => typeof t === "string" && t.trim() !== "").map((t) => t.toLowerCase()));
  if (wanted.size === 0) return [{ text, mark: false }];
  const out: { text: string; mark: boolean }[] = [];
  const push = (piece: string, mark: boolean) => {
    if (piece === "") return;
    const last = out[out.length - 1];
    if (last && last.mark === mark) last.text += piece;
    else out.push({ text: piece, mark });
  };
  let at = 0;
  for (const m of text.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)) {
    const i = m.index ?? 0;
    push(text.slice(at, i), false);
    push(m[0], wanted.has(m[0].toLowerCase()));
    at = i + m[0].length;
  }
  push(text.slice(at), false);
  return out;
}

/** Keeps only well-formed hits (a slug and a title), at most 8. */
export function readHelpHits(result: unknown): HelpSearchHit[] {
  if (!Array.isArray(result)) return [];
  return result
    .filter((h): h is HelpSearchHit => !!h && typeof h === "object" && typeof (h as HelpSearchHit).slug === "string" && typeof (h as HelpSearchHit).title === "string")
    .slice(0, 8);
}

/* ─── Home ─────────────────────────────────────────────────────────────────────────────────────────────────────── */

/** The first 7 characters of a commit, or null when it isn't one. */
export function helpSha7(commit: unknown): string | null {
  return typeof commit === "string" && /^[0-9a-f]{7,64}$/i.test(commit.trim()) ? commit.trim().slice(0, 7).toLowerCase() : null;
}

/** Whole minutes from `iso` to `now` (never negative), or null when `iso` isn't a date. */
export function helpAgeMinutes(iso: unknown, now: number): number | null {
  if (typeof iso !== "string" || iso.trim() === "" || !Number.isFinite(now)) return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return Math.max(0, Math.floor((now - t) / 60000));
}

/** "Dec 9" (UTC), as M1's "Updated Dec 9"; null when not a date. */
export function formatHelpShortDate(iso: unknown): string | null {
  if (typeof iso !== "string" || iso.trim() === "") return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(t));
}

function isArticle(a: unknown): a is HelpArticle {
  return !!a && typeof a === "object" && typeof (a as HelpArticle).slug === "string" && typeof (a as HelpArticle).title === "string";
}

/** The `n` most recently updated articles, newest first (an unreadable date sorts last). */
export function helpRecentArticles(articles: readonly unknown[] | null | undefined, n = 5): HelpArticle[] {
  const list = (Array.isArray(articles) ? articles : []).filter(isArticle);
  const time = (a: HelpArticle) => {
    const t = Date.parse(typeof a.updatedAt === "string" ? a.updatedAt : "");
    return Number.isFinite(t) ? t : -Infinity;
  };
  return [...list].sort((a, b) => time(b) - time(a) || a.title.localeCompare(b.title)).slice(0, Math.max(0, n));
}

/**
 * "Popular this week" (R-13): the stats' slugs that are in the bundle, in their order, at most `n`. `null`, absent or
 * not a list → null (the section is left out). Never filled with anything the stats didn't name.
 */
export function helpPopularArticles(popular: unknown, articles: readonly unknown[] | null | undefined, n = 5): HelpArticle[] | null {
  if (!Array.isArray(popular)) return null;
  const bySlug = new Map((Array.isArray(articles) ? articles : []).filter(isArticle).map((a) => [a.slug, a]));
  const out: HelpArticle[] = [];
  for (const slug of popular) {
    const a = typeof slug === "string" ? bySlug.get(slug) : undefined;
    if (a && !out.includes(a)) out.push(a);
    if (out.length >= n) break;
  }
  return out;
}
