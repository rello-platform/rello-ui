/**
 * The help bubble's contract (v2.58.0, PFP GATEWAY 1688 · bucket 2 N-10 unit 2).
 *
 * Pure types, words and helpers. Server-safe: no React, no DOM, no env. An app's relay route imports
 * `HELP_BUBBLE_CODES` and `HelpBubbleSendResult` from the root entry and answers with the same codes the
 * `<HelpBubble>` component (`@rello-platform/ui/client`) reads.
 *
 * Moved from Rello's Help Beacon (src/components/help-beacon @ Rello 57075496): the failure words of `lib/send.ts`,
 * the screenshot rule of `lib/support/chat-screenshot-rules.ts`. The rest of the moved code is in
 * `src/components/help-bubble/`.
 *
 * Scope: SUPPORT SYSTEM/SCOPE-PFP-HELP-BUBBLE-261202.md §3 unit 2. Phase 1 replies come by email (KA ruling, 1688).
 */
import { PLATFORM_BRAND } from "@rello-platform/slugs";

/** What the bubble collects about where the person is. Each field is left out when it can't be read. */
export interface HelpBubbleContext {
  /** `location.pathname` only: never the query string or hash. */
  pagePath?: string;
  /** `<width>x<height>` in CSS px. */
  viewport?: string;
  userAgent?: string;
}

/** One message, as the bubble hands it to the app's `send`. */
export interface HelpBubbleDraft {
  /**
   * The message's id. The same words (and choices) carry the same id until the app answers, so a double tap, a retry
   * or a re-send after a closed tab is one message: send it as the hub's replay key (`externalMessageId`).
   */
  clientRequestId: string;
  /** Trimmed, 1–10,000 characters. */
  description: string;
  /** Only when the app passed `categories`. */
  category?: string;
  /** Only when the app passed `uploadScreenshot` and a screenshot was attached: the key that function returned. */
  screenshotKey?: string;
  context: HelpBubbleContext;
}

/**
 * The app's answer. `ok: true` once the ticket exists. `ok: false`: `error` is a sentence the person can act on
 * (shown as is), otherwise `code` picks one of the bubble's own sentences (`HELP_BUBBLE_CODES`).
 */
export type HelpBubbleSendResult =
  | { ok: true; ticketNumber: string }
  | { ok: false; error?: string | null; code?: string | null };

export interface HelpBubbleSendOptions {
  /** Aborted when the bubble stops waiting (the timeout, or the bubble unmounting). */
  signal: AbortSignal;
}

export type HelpBubbleScreenshotResult = { ok: true; key: string } | { ok: false; error?: string | null };

export interface HelpBubbleCategory {
  value: string;
  label: string;
}

/** For `copy.sent`: each is `null` when it isn't known, and its part of the sentence is left out. */
export interface HelpBubbleSentWords {
  /** The ticket as the app shows it (its `formatTicketNumber`, or the app's string). */
  ticket: string | null;
  email: string | null;
}

/** Every word the bubble shows. Defaults below; an app overrides any of them with `copy`. */
export interface HelpBubbleCopy {
  launcherLabel: string;
  launcherLabelUnread: (count: number) => string;
  title: string;
  intro: string;
  closeLabel: string;
  tabsLabel: string;
  /** The composer's tab, shown only when the app adds tabs. */
  composerTab: string;
  messageLabel: string;
  /** v2.60.0: the screen-reader label on the person's own sent message in the conversation. */
  youLabel: string;
  categoryLabel: string;
  placeholder: string;
  send: string;
  sending: string;
  sendingStatus: string;
  sent: (words: HelpBubbleSentWords) => string;
  empty: string;
  retry: string;
  /** No answer, or an answer that can't be read: the retry is a replay, never a second message. */
  unconfirmed: string;
  /** The message itself was refused (too long, not allowed). */
  refused: string;
  /** Support didn't answer (down, rate-limited, a key problem). */
  unavailable: string;
  screenshotAdd: string;
  screenshotRemove: string;
  screenshotAlt: string;
  screenshotFileLabel: string;
  screenshotUploading: string;
  screenshotFailed: string;
  sendWithoutScreenshot: string;
  screenshotWrongType: string;
  screenshotEmpty: string;
  screenshotTooLarge: string;
}

/** Codes a `send` may answer with. Unknown codes read as `UNCONFIRMED`. */
export const HELP_BUBBLE_CODES = {
  /** The hub refused the message itself (400/413/422): change it and try again. */
  REFUSED: "REFUSED",
  /** The app can't reach support right now (a key problem, or the hub refusing the app's key): the words stay, try later. */
  UNAVAILABLE: "UNAVAILABLE",
  /** The outcome isn't known (5xx, 429, network or timeout): the safe retry, a replay that is never a second message. */
  UNCONFIRMED: "UNCONFIRMED",
  /** The server refused this id for these words: the next try is a new message. */
  REQUEST_ID_REUSED: "REQUEST_ID_REUSED",
  /** The screenshot was refused: sending without it is the way through. */
  SCREENSHOT_REFUSED: "SCREENSHOT_REFUSED",
} as const;

export type HelpBubbleCode = (typeof HELP_BUBBLE_CODES)[keyof typeof HELP_BUBBLE_CODES];

/** How long the bubble waits for `send` (as Rello's `SEND_TIMEOUT_MS`). */
export const HELP_BUBBLE_SEND_TIMEOUT_MS = 60_000;

/**
 * The composer's own tab id (v2.59.0; the id v2.58.0 already reserved). An app passes it to `initialTab` or the tab
 * API's `selectTab` to name the composer's tab. No app tab may use it.
 */
export const HELP_BUBBLE_COMPOSER_TAB_ID = "message";

/** Where the composer's tab sits among the app's tabs (v2.59.0 `composerTabPosition`). */
export type HelpBubbleComposerTabPosition = "first" | "last";

/**
 * v2.59.0 `initialDraft`: a draft the app hands the bubble, used only when the bubble's own store holds nothing for this
 * app and person (e.g. an unsent message kept by the app's older composer, which it couldn't move into the bubble's
 * store). `clientRequestId` is that message's replay key: a send of the same words reuses it.
 */
export interface HelpBubbleInitialDraft {
  text: string;
  category?: string;
  clientRequestId?: string;
  /** The screenshot signature the older composer kept with the id, if any (only the id's match rule uses it). */
  screenshot?: string;
}

/** What `onSent` gets (v2.59.0): the send the bubble just confirmed. */
export interface HelpBubbleSent {
  /** The ticket number as the app's `send` answered it (before `formatTicketNumber`); `null` when it gave none. */
  ticketNumber: string | null;
  /** The confirmed message's replay key (`draft.clientRequestId`): an app can match it to its own record. */
  clientRequestId: string;
}

const SCREENSHOT_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
export const HELP_BUBBLE_SCREENSHOT_ACCEPT = SCREENSHOT_TYPES.join(",");
export const HELP_BUBBLE_SCREENSHOT_MAX_BYTES = 5 * 1024 * 1024;

const SUPPORT = `${PLATFORM_BRAND.name} Support`;

const filled = (v: string | null | undefined): v is string => typeof v === "string" && v.trim() !== "";

/**
 * Defaults. The scope's §5 words are proposals for the Rallyroo KA; the rest are Rello's Help Beacon words as they
 * are today. "Rallyroo" only ever comes from `PLATFORM_BRAND.name`.
 */
export const HELP_BUBBLE_DEFAULT_COPY: HelpBubbleCopy = Object.freeze({
  launcherLabel: "Open help and support",
  launcherLabelUnread: (count: number) => `Open help and support, ${count} unread`,
  title: "Help",
  intro: `Send us a message. ${SUPPORT} will answer you by email.`,
  closeLabel: "Close help",
  tabsLabel: "Help sections",
  composerTab: "Messages",
  messageLabel: "Your message",
  youLabel: "You",
  categoryLabel: "Ticket category",
  placeholder: "What's on your mind?",
  send: "Send",
  sending: "Sending…",
  sendingStatus: "Sending your message…",
  sent: ({ ticket, email }: HelpBubbleSentWords) =>
    [
      "We got your message.",
      filled(ticket) ? `Your ticket number is #${ticket.trim()}.` : null,
      filled(email) ? `${SUPPORT} will answer you at ${email.trim()}.` : `${SUPPORT} will answer you by email.`,
    ]
      .filter(Boolean)
      .join(" "),
  empty: "Type a message first.",
  retry: "Try again",
  unconfirmed: "We couldn't confirm your message was sent. Check your connection, then try again. It won't be sent twice.",
  refused: "This message couldn't be sent. Shorten or change it, then try again.",
  unavailable: "Support can't be reached right now. Your message is saved here; try again in a minute.",
  screenshotAdd: "Add a screenshot (optional)",
  screenshotRemove: "Remove screenshot",
  screenshotAlt: "Screenshot to attach",
  screenshotFileLabel: "Screenshot file",
  screenshotUploading: "Uploading the screenshot…",
  screenshotFailed: "The screenshot didn't upload. Try again, or send your message without it.",
  sendWithoutScreenshot: "Send without the screenshot",
  screenshotWrongType: "The screenshot must be a PNG, JPEG or WebP image.",
  screenshotEmpty: "The screenshot file is empty.",
  screenshotTooLarge: "The screenshot must be 5 MB or smaller.",
});

/** The defaults with the app's overrides on top. A blank or wrong-typed override is ignored, never shown. */
export function resolveHelpBubbleCopy(overrides?: Partial<HelpBubbleCopy> | null): HelpBubbleCopy {
  if (!overrides || typeof overrides !== "object") return HELP_BUBBLE_DEFAULT_COPY;
  const out: Record<string, unknown> = { ...HELP_BUBBLE_DEFAULT_COPY };
  for (const key of Object.keys(HELP_BUBBLE_DEFAULT_COPY) as Array<keyof HelpBubbleCopy>) {
    const value: unknown = overrides[key];
    const fallback: unknown = HELP_BUBBLE_DEFAULT_COPY[key];
    if (typeof fallback === "function" ? typeof value === "function" : filled(value as string)) out[key] = value;
  }
  return out as unknown as HelpBubbleCopy;
}

/** Why this file can't be the screenshot, in words the person can act on; `null` when it can. */
export function helpBubbleScreenshotProblem(
  contentType: unknown,
  sizeBytes: unknown,
  copy: HelpBubbleCopy = HELP_BUBBLE_DEFAULT_COPY,
): string | null {
  if (typeof contentType !== "string" || !(SCREENSHOT_TYPES as readonly string[]).includes(contentType)) return copy.screenshotWrongType;
  if (typeof sizeBytes !== "number" || !Number.isInteger(sizeBytes) || sizeBytes <= 0) return copy.screenshotEmpty;
  if (sizeBytes > HELP_BUBBLE_SCREENSHOT_MAX_BYTES) return copy.screenshotTooLarge;
  return null;
}

export interface HelpBubbleFailure {
  message: string;
  /** The id must not be used again: the next try is a new message. */
  clearIntent: boolean;
  /** The screenshot was the problem: offer sending without it. */
  screenshotFailed: boolean;
}

/**
 * What to tell the person about a send that didn't come back `ok: true`: anything thrown, an abort, an answer of the
 * wrong shape, or `ok: false`. Never "Something went wrong": each sentence says whether trying again is safe.
 */
export function helpBubbleFailure(result: unknown, copy: HelpBubbleCopy): HelpBubbleFailure {
  const unconfirmed = { message: copy.unconfirmed, clearIntent: false, screenshotFailed: false };
  if (!result || typeof result !== "object" || (result as { ok?: unknown }).ok !== false) return unconfirmed;
  const { error, code } = result as { error?: unknown; code?: unknown };
  const byCode =
    code === HELP_BUBBLE_CODES.REFUSED ? copy.refused : code === HELP_BUBBLE_CODES.UNAVAILABLE ? copy.unavailable : copy.unconfirmed;
  return {
    message: filled(error as string) ? (error as string).trim() : byCode,
    clearIntent: code === HELP_BUBBLE_CODES.REQUEST_ID_REUSED,
    screenshotFailed: code === HELP_BUBBLE_CODES.SCREENSHOT_REFUSED,
  };
}

/* ─── The corner, shared with the Setup Guide ─── */

/**
 * Something in the bottom-right corner (the Setup Guide's pill or floating card, or its phone card), measured in CSS
 * px: `fromBottom` = viewport bottom edge to its top edge; `fromRight` = viewport right edge to its left edge.
 */
export interface HelpBubbleCornerOccupant {
  fromBottom: number;
  fromRight: number;
  /** Pass it on its left, not above it: the Setup Guide's open card on a computer, whose words reach the corner. */
  beside?: boolean;
}

export interface HelpBubbleCornerInput {
  occupant: HelpBubbleCornerOccupant | null;
  viewportWidth: number;
  viewportHeight: number;
  /** The app's own lift (a softphone, a bottom tab bar), in px, added to the resting height. */
  bottomOffset?: number;
}

export interface HelpBubbleCornerPlacement {
  /** CSS `bottom` / `right` for the launcher. */
  bottom: string;
  right: string;
  stack: "rest" | "above" | "beside" | "overlap";
}

/** The guide's own corner margin (`.sg-pill` / `.sg-card[data-layout=floating]`), so the two line up. */
export const HELP_BUBBLE_CORNER_MARGIN = 16;
export const HELP_BUBBLE_CORNER_GAP = 12;
export const HELP_BUBBLE_LAUNCHER_SIZE = 56;

const finitePositive = (n: unknown): number => (typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0);

/**
 * Where the launcher goes. An occupant that asks for it (`beside`: the guide's open card on a computer) is passed on
 * its left if that fits. Otherwise: at rest when the corner is clear, above whatever is in it (12 px clear), beside it
 * when it is too tall to clear, and only if neither fits, as high as the screen allows (`overlap`). Bad numbers count
 * as nothing there.
 */
export function helpBubbleCornerPlacement(input: HelpBubbleCornerInput): HelpBubbleCornerPlacement {
  const M = HELP_BUBBLE_CORNER_MARGIN;
  const G = HELP_BUBBLE_CORNER_GAP;
  const S = HELP_BUBBLE_LAUNCHER_SIZE;
  const lift = M + finitePositive(input.bottomOffset);
  const rest = {
    bottom: `calc(env(safe-area-inset-bottom, 0px) + ${lift}px)`,
    right: `max(${M}px, calc(env(safe-area-inset-right, 0px) + ${M}px))`,
  };
  const o = input.occupant;
  const fromBottom = finitePositive(o?.fromBottom);
  const fromRight = finitePositive(o?.fromRight);
  if (!o || fromBottom === 0) return { ...rest, stack: "rest" };
  const vh = finitePositive(input.viewportHeight);
  const vw = finitePositive(input.viewportWidth);
  const beside = fromRight + G;
  const fitsBeside = fromRight > 0 && beside + S + M <= vw;
  if (o.beside && fitsBeside) return { bottom: rest.bottom, right: `${beside}px`, stack: "beside" };
  const above = fromBottom + G;
  if (lift >= above) return { ...rest, stack: "rest" };
  if (vh === 0 || above + S + M <= vh) return { bottom: `${above}px`, right: rest.right, stack: "above" };
  if (fitsBeside) return { bottom: rest.bottom, right: `${beside}px`, stack: "beside" };
  return { bottom: `${Math.max(lift, vh - S - M)}px`, right: rest.right, stack: "overlap" };
}
