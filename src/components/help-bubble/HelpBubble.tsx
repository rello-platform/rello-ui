/**
 * <HelpBubble> — the shared help bubble (v2.58.0, PFP GATEWAY 1688 · bucket 2 N-10 unit 2).
 *
 * A round button in the bottom-right corner that opens a dialog where a signed-in person writes to support. The app
 * passes how to send (`send`), who the person is (`userId`, `userEmail`) and its app slug; the bubble knows nothing
 * about any app's server. Phase 1: the ticket number shows here and support answers by email (KA ruling, 1688).
 *
 * Moved, not rewritten, from Rello's Help Beacon (src/components/help-beacon @ Rello 57075496):
 *   - the launcher            ← HelpBeaconBubble.tsx  (no softphone / lead-panel context: `bottomOffset` instead;
 *                                                        no Ably count: `unreadCount` instead)
 *   - the dialog shell        ← HelpBeaconPanel.tsx   (focus trap, Esc, focus return; the accessible name now comes
 *                                                        from the visible title: Rello's aria-label="Help Beacon"
 *                                                        overrode it, HelpBeaconPanel.tsx:111)
 *   - the composer            ← ticket/TicketComposer.tsx + ticket/ScreenshotField.tsx (no Prisma category enum,
 *                                                        no app route: `categories` and `send` instead)
 *   - the send-intent store   ← lib/send-intent.ts    (./send-intent.ts, keyed by app as well as user)
 *   - the POST failure words  ← lib/send.ts           (./send.ts + lib/help-bubble.ts `helpBubbleFailure`)
 *   - the screenshot          ← ticket/useScreenshot.ts (./use-screenshot.ts; the upload is the app's function)
 * Not moved: Ably, the softphone, Sentry context, the ticket list/thread, Home/Help/News tabs. An app adds its own
 * tabs with `tabs` (Rallyroo's Messages/News, or a later in-bubble thread).
 *
 * v2.60.0 (PFP GATEWAY 1765, Kelly's yes 2026-12-04): after a confirmed send the panel reads like a conversation —
 * each send leaves its words (labelled "You") and its note under the intro, oldest first, with the composer last.
 * In memory only, never stored; replies inside the bubble are a later unit (bucket 2 N-16).
 *
 * v2.64.0 (HELP PAGES P-5): an optional controlled tab, `activeTab` + `onActiveTabChange`, so a page can open the bubble
 * on a tab with no tab `api` in hand (the Help Center's "Still stuck? Message us"). Omitted: the bubble keeps its own
 * tab, as before.
 *
 * The corner is shared with the Setup Guide (same package): the bubble sits above its pill or floating card, beside a
 * card too tall to clear, never under it (lib/corner-stack + `helpBubbleCornerPlacement`).
 */
import * as React from "react";
import { createPortal } from "react-dom";
import { ChatBubble, SendDiagonal, Xmark } from "iconoir-react";
import {
  HELP_BUBBLE_COMPOSER_TAB_ID,
  HELP_BUBBLE_DEFAULT_COPY,
  HELP_BUBBLE_SCREENSHOT_ACCEPT,
  HELP_BUBBLE_SEND_TIMEOUT_MS,
  helpBubbleCornerPlacement,
  helpBubbleFailure,
  resolveHelpBubbleCopy,
  type HelpBubbleCategory,
  type HelpBubbleComposerTabPosition,
  type HelpBubbleContext,
  type HelpBubbleCopy,
  type HelpBubbleDraft,
  type HelpBubbleInitialDraft,
  type HelpBubbleScreenshotResult,
  type HelpBubbleSendOptions,
  type HelpBubbleSendResult,
  type HelpBubbleSent,
} from "../../lib/help-bubble";
import { cornerSnapshot, serverCornerSnapshot, subscribeCorner } from "../../lib/corner-stack";
import { askPageRoom } from "../../lib/page-room";
import {
  dropSendIntent,
  firstConfirmation,
  readSendDraft,
  saveSendDraft,
  seedSendIntent,
  sendIntentId,
  settleSendIntent,
  type SendDraft,
} from "./send-intent";
import { runHelpBubbleSend } from "./send";
import { useScreenshot } from "./use-screenshot";

export type { HelpBubbleInitialDraft, HelpBubbleSent };

/** What an extra tab's `render` (and `onSent`) gets. */
export interface HelpBubbleTabApi {
  close: () => void;
  /** Switch to the composer, putting `prefill` in it when it is empty. */
  openComposer: (prefill?: string) => void;
  /**
   * v2.59.0: show the tab with this id (an app tab's, or `HELP_BUBBLE_COMPOSER_TAB_ID` for the composer's). With the
   * panel open, focus moves to that tab's button, as when it is clicked or reached with the arrows. An id no tab has:
   * nothing changes, and a console.warn names it.
   */
  selectTab: (id: string) => void;
}

export interface HelpBubbleTab {
  /** Stable, unique; not `"message"` (the composer's own tab). */
  id: string;
  label: string;
  render: (api: HelpBubbleTabApi) => React.ReactNode;
}

export interface HelpBubbleProps {
  /** The app's slug (`APP_SLUGS` from `@rello-platform/slugs`): namespaces the unsent draft in localStorage. */
  appSlug: string;
  /** The signed-in user. `null` (not known yet): the draft is held in memory only, never stored. */
  userId: string | null;
  /** Shown in the sent line ("…will answer you at {email}."); left out when absent. */
  userEmail?: string | null;
  /** Sends one message. Use `draft.clientRequestId` as the replay key. Answer with `HELP_BUBBLE_CODES` on failure. */
  send: (draft: HelpBubbleDraft, options: HelpBubbleSendOptions) => Promise<HelpBubbleSendResult>;
  /** Turns the app's ticket number into what follows "#" (e.g. support-types `ticketSequence`). Omitted: shown as is. */
  formatTicketNumber?: (ticketNumber: string) => string | null;
  /** Extra tabs after the composer's. None: no tab bar. */
  tabs?: ReadonlyArray<HelpBubbleTab>;
  /** A badge on the launcher. Not a positive whole number: no badge. */
  unreadCount?: number;
  /** Any of the bubble's words. */
  copy?: Partial<HelpBubbleCopy>;
  /** Supplied: the composer offers a screenshot, uploaded with this before the send. Omitted: no screenshot field. */
  uploadScreenshot?: (file: File, options: HelpBubbleSendOptions) => Promise<HelpBubbleScreenshotResult>;
  /** Supplied: a category select (first one chosen by default), sent as `draft.category`. */
  categories?: ReadonlyArray<HelpBubbleCategory>;
  /** The app's own lift for the resting launcher, in px (a softphone, a bottom tab bar). */
  bottomOffset?: number;
  /** Controlled open state. Omitted: the bubble keeps its own. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * v2.59.0: the tab shown the first time the panel opens for this person (an app tab's id, or
   * `HELP_BUBBLE_COMPOSER_TAB_ID`). After that the panel keeps the last tab shown, as before. Omitted, or an id no tab
   * has: the composer's tab.
   */
  initialTab?: string;
  /**
   * v2.64.0: controlled tab (an app tab's id, or `HELP_BUBBLE_COMPOSER_TAB_ID`). Given (a string): the bubble shows this
   * tab and `initialTab` is not used. A tab click, an arrow press, the tab API's `selectTab` and `openComposer` each call
   * `onActiveTabChange(id)` and switch nothing on their own (`openComposer` still fills an empty composer). An id no tab
   * has (an empty one included) shows the composer's tab, and a console.warn names it once per mounted bubble (v2.65.0:
   * an id coming back after a known one, or StrictMode's replay, doesn't warn again). Omitted (or not a string):
   * the bubble keeps its own tab, as before.
   */
  activeTab?: string;
  /**
   * v2.64.0: called with the id of the tab asked for (a click, an arrow, `selectTab`, `openComposer`), whether or not
   * `activeTab` is given, as `onOpenChange` is. A throw inside it is caught and logged.
   */
  onActiveTabChange?: (id: string) => void;
  /** v2.59.0: `"last"` puts the composer's tab after the app's tabs. Omitted (or anything else): first, as before. */
  composerTabPosition?: HelpBubbleComposerTabPosition;
  /**
   * v2.59.0: called once for each send the bubble confirms, just after the confirmation shows, with the app's ticket
   * number and the message's clientRequestId, and the tab API (e.g. to open the new ticket in an app tab). Never on a
   * failure, never twice for one id on a page (a retry the app answers `ok: true` after an unconfirmed try is that
   * message's first confirmation, so it is called then), and not when the bubble is gone before the answer (nothing
   * was shown). A throw inside it is caught and logged; the confirmation stays.
   */
  onSent?: (sent: HelpBubbleSent, api: HelpBubbleTabApi) => void;
  /**
   * v2.59.0: a draft to show, with its replay key, used only when the bubble's own store holds nothing for this app
   * and person (read once, when the bubble first renders for them). It is held in this page's memory even when
   * localStorage refuses writes, so the same words send with the same `clientRequestId`. Omitted, or without words:
   * nothing changes.
   */
  initialDraft?: HelpBubbleInitialDraft;
}

/** v2.60.0: a confirmed send as the panel shows it — the words sent and the note shown for it. */
interface SentPair {
  key: number;
  words: string;
  note: string;
}

const COMPOSER_TAB = HELP_BUBBLE_COMPOSER_TAB_ID;
/** How long after the last keystroke the composer's words are saved (AUDIT 111 A-7876: ≤ 500 ms). */
const DRAFT_SAVE_DELAY_MS = 300;
const PHONE_MAX = "639.98px";
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]';

function focusableIn(node: HTMLElement): HTMLElement[] {
  return Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.tabIndex >= 0 && !(el as HTMLButtonElement).disabled && !el.closest("[hidden]"),
  );
}

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function readViewport(): { w: number; h: number } {
  if (typeof window === "undefined") return { w: 0, h: 0 };
  return { w: window.innerWidth || 0, h: window.innerHeight || 0 };
}

function collectContext(): HelpBubbleContext {
  const out: HelpBubbleContext = {};
  try {
    const path = window.location.pathname;
    if (typeof path === "string" && path !== "") out.pagePath = path;
  } catch (err) {
    console.warn("[rello-ui.help-bubble] the page path couldn't be read", err);
  }
  const { w, h } = readViewport();
  if (w > 0 && h > 0) out.viewport = `${w}x${h}`;
  try {
    if (typeof navigator !== "undefined" && navigator.userAgent) out.userAgent = navigator.userAgent;
  } catch (err) {
    console.warn("[rello-ui.help-bubble] the user agent couldn't be read", err);
  }
  return out;
}

/** An app's word function, called safely: if it throws or returns no text, the default's words are used. */
function wordsOf<A>(fn: (a: A) => string, fallback: (a: A) => string, arg: A, name: string): string {
  try {
    const out = fn(arg);
    if (typeof out === "string" && out.trim() !== "") return out;
  } catch (err) {
    console.error("[rello-ui.help-bubble] a copy function threw", { name, err });
  }
  return fallback(arg);
}

function validTabs(tabs: ReadonlyArray<HelpBubbleTab> | undefined): HelpBubbleTab[] {
  if (!Array.isArray(tabs)) return [];
  const seen = new Set<string>([COMPOSER_TAB]);
  const out: HelpBubbleTab[] = [];
  for (const t of tabs as ReadonlyArray<HelpBubbleTab>) {
    if (!t || typeof t.id !== "string" || t.id.trim() === "" || typeof t.label !== "string" || t.label.trim() === "") continue;
    if (typeof t.render !== "function" || seen.has(t.id)) continue;
    seen.add(t.id);
    out.push(t);
  }
  return out;
}

function validCategories(categories: ReadonlyArray<HelpBubbleCategory> | undefined): HelpBubbleCategory[] {
  if (!Array.isArray(categories)) return [];
  return (categories as ReadonlyArray<HelpBubbleCategory>).filter(
    (c) => c && typeof c.value === "string" && c.value !== "" && typeof c.label === "string" && c.label.trim() !== "",
  );
}

/* ─── Styles (tokens only, every var() with a fallback; z-index from tokens, never a literal) ─── */

const SHADOW_LG = "var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1))";
const SHADOW_XL = "var(--shadow-xl, 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1))";
const RING = "outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px";

const CSS = `
.rhb-root,.rhb-root *,.rhb-root *::before,.rhb-root *::after{box-sizing:border-box}
.rhb-launcher{position:fixed;z-index:calc(var(--z-modal, 50) - 1);bottom:var(--rhb-bottom, calc(env(safe-area-inset-bottom, 0px) + 16px));right:var(--rhb-right, max(16px, calc(env(safe-area-inset-right, 0px) + 16px)));display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;padding:0;border:0;border-radius:999px;background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);box-shadow:${SHADOW_LG};cursor:pointer;transition:transform 200ms ease-out, box-shadow 200ms ease-out}
.rhb-launcher:hover{transform:scale(1.05);box-shadow:${SHADOW_XL}}
.rhb-launcher:focus-visible{${RING}}
.rhb-launcher[data-corner="overlap"]{z-index:var(--z-modal, 50)}
.rhb-badge{position:absolute;top:-2px;right:-2px;display:flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 4px;border-radius:999px;background:var(--error, #C9605D);color:var(--brand-primary-foreground, #FFFFFF);font-size:10px;font-weight:700;line-height:1}
.rhb-panel{position:fixed;z-index:var(--z-modal, 50);right:max(16px, calc(env(safe-area-inset-right, 0px) + 16px));bottom:calc(env(safe-area-inset-bottom, 0px) + 16px);display:flex;flex-direction:column;width:380px;max-width:calc(100vw - 32px);height:min(70vh, 560px);max-height:calc(100vh - 32px);overflow-x:hidden;overflow-y:hidden;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);border:1px solid var(--card-border, #D1D5DB);border-radius:14px;box-shadow:${SHADOW_XL};font-size:14px;line-height:1.45;text-align:left}
.rhb-hd{display:flex;flex:0 0 auto;align-items:center;justify-content:space-between;gap:8px;padding:6px 6px 6px 16px;border-bottom:1px solid var(--neutral-100, #D1D5DB)}
.rhb-title{margin:0;font-size:15px;font-weight:600;color:var(--foreground, #2D3339)}
.rhb-close{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--neutral-500, #646F77);cursor:pointer}
.rhb-close:hover{background:var(--neutral-50, #FAFBFC);color:var(--neutral-700, #434B52)}
.rhb-tabs{display:flex;flex:0 0 auto;border-bottom:1px solid var(--neutral-100, #D1D5DB)}
.rhb-tab{flex:1 1 0;min-width:0;min-height:44px;padding:8px 12px;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--neutral-600, #525B62);font:inherit;font-size:13px;font-weight:500;cursor:pointer}
.rhb-tab[aria-selected="true"]{color:var(--brand-primary, #3B5998);border-bottom-color:var(--brand-primary, #3B5998);font-weight:600}
.rhb-body{flex:1 1 auto;min-height:0;overflow-x:hidden;overflow-y:auto}
.rhb-intro{margin:0;padding:14px 16px 0;color:var(--neutral-600, #525B62)}
.rhb-form{display:flex;flex-direction:column;gap:10px;padding:12px 16px 16px}
.rhb-select{width:100%;min-height:44px;padding:6px 10px;border:1px solid var(--neutral-200, #BCC3CA);border-radius:8px;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);font:inherit}
.rhb-text{display:block;width:100%;min-height:112px;padding:10px 12px;border:1px solid var(--neutral-200, #BCC3CA);border-radius:8px;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);font:inherit;resize:vertical}
.rhb-text::placeholder{color:var(--neutral-500, #646F77)}
.rhb-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 14px;border:1px solid var(--neutral-200, #BCC3CA);border-radius:8px;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);font:inherit;font-weight:600;cursor:pointer}
.rhb-btn:disabled{opacity:.5;cursor:not-allowed}
.rhb-btn[data-primary]{width:100%;border-color:var(--brand-primary, #3B5998);background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF)}
.rhb-text:focus-visible,.rhb-select:focus-visible,.rhb-btn:focus-visible,.rhb-tab:focus-visible,.rhb-close:focus-visible{${RING}}
.rhb-row{display:flex;flex-wrap:wrap;gap:8px}
.rhb-status{margin:0;font-size:13px;color:var(--neutral-700, #434B52)}
.rhb-convo{display:flex;flex-direction:column;gap:10px;min-width:0;padding:0 16px}
.rhb-convo:not(:empty){padding-top:12px}
.rhb-pair{display:flex;flex-direction:column;gap:6px;min-width:0}
.rhb-you{position:relative;align-self:flex-end;max-width:85%;min-width:0;padding:8px 12px;border-radius:12px 12px 4px 12px;background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF)}
.rhb-you-text{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}
.rhb-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0, 0, 0, 0);white-space:nowrap;border:0}
.rhb-status[data-sent]{padding:10px 12px;border:1px solid var(--card-border, #D1D5DB);border-left:3px solid var(--brand-primary, #3B5998);border-radius:8px;background:var(--neutral-50, #FAFBFC);color:var(--foreground, #2D3339)}
.rhb-alert{margin:0;padding:8px 10px;border-left:3px solid var(--error, #C9605D);border-radius:6px;background:var(--error-light, rgba(201, 96, 93, 0.15));color:var(--foreground, #2D3339);font-size:13px}
.rhb-shot{display:flex;align-items:center;gap:8px;min-width:0}
.rhb-shot img{flex:0 0 auto;width:64px;height:64px;object-fit:cover;border:1px solid var(--neutral-200, #BCC3CA);border-radius:6px}
.rhb-shot span{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--neutral-600, #525B62)}
@media (max-width: ${PHONE_MAX}){.rhb-panel{inset:0;width:auto;max-width:none;height:auto;max-height:none;border:0;border-radius:0;box-shadow:none;padding:env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px)}}
@media (prefers-reduced-motion: reduce){.rhb-launcher{transition:none}.rhb-launcher:hover{transform:none}}
@media print{.rhb-launcher{display:none!important}}
`;

/* ─── The component ─── */

function HelpBubble(props: HelpBubbleProps): React.ReactElement | null {
  // A different person (or app) reads their own unsent draft: everything below starts again for them.
  const key = `${typeof props.appSlug === "string" ? props.appSlug : ""}\u0000${props.userId ?? ""}`;
  return <HelpBubbleSession key={key} {...props} />;
}
HelpBubble.displayName = "HelpBubble";

function HelpBubbleSession({
  appSlug,
  userId,
  userEmail,
  send,
  formatTicketNumber,
  tabs,
  unreadCount,
  copy: copyOverrides,
  uploadScreenshot,
  categories,
  bottomOffset,
  open: openProp,
  onOpenChange,
  initialTab,
  activeTab: activeTabProp,
  onActiveTabChange,
  composerTabPosition,
  onSent,
  initialDraft,
}: HelpBubbleProps): React.ReactElement | null {
  const copy = React.useMemo(() => resolveHelpBubbleCopy(copyOverrides), [copyOverrides]);
  const extraTabs = React.useMemo(() => validTabs(tabs), [tabs]);
  const cats = React.useMemo(() => validCategories(categories), [categories]);

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  /* open state: controlled when `open` is given */
  const [openSelf, setOpenSelf] = React.useState(false);
  const isOpen = typeof openProp === "boolean" ? openProp : openSelf;
  const onOpenChangeRef = React.useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const controlled = typeof openProp === "boolean";
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!controlled) setOpenSelf(next);
      try {
        onOpenChangeRef.current?.(next);
      } catch (err) {
        console.error("[rello-ui.help-bubble] onOpenChange threw", { open: next, err });
      }
    },
    [controlled],
  );
  const close = React.useCallback(() => setOpen(false), [setOpen]);

  // An id no tab has falls back to the composer's below (`shownTab`), as an app tab that goes away always did.
  const [activeTabSelf, setActiveTabSelf] = React.useState<string>(() =>
    typeof initialTab === "string" && initialTab.trim() !== "" ? initialTab : COMPOSER_TAB,
  );
  /* v2.64.0: the tab is controlled when `activeTab` is a string. This line is the only place that decides which tab
     shows: a change request (`changeTab`) records the request and tells the app, and never reads `activeTab`. */
  const tabControlled = typeof activeTabProp === "string";
  const requestedTab = tabControlled ? activeTabProp : activeTabSelf;
  const requestedKnown = requestedTab === COMPOSER_TAB || extraTabs.some((t) => t.id === requestedTab);
  const shownTab = requestedKnown ? requestedTab : COMPOSER_TAB;
  /* v2.65.0 (HA-01): each unknown id is named once per mounted bubble. The ids already named live in a ref, so the id
     coming back after a known one, or StrictMode replaying the effect, doesn't name it again. */
  const warnedTabIds = React.useRef<Set<string>>(new Set());
  React.useEffect(() => {
    if (tabControlled && !requestedKnown && !warnedTabIds.current.has(activeTabProp)) {
      warnedTabIds.current.add(activeTabProp);
      console.warn("[rello-ui.help-bubble] activeTab: no tab has this id; showing the composer's tab", { id: activeTabProp });
    }
  }, [tabControlled, requestedKnown, activeTabProp]);
  const onActiveTabChangeRef = React.useRef(onActiveTabChange);
  onActiveTabChangeRef.current = onActiveTabChange;
  /** Every tab change asked for inside the bubble goes through here. Uncontrolled, the own state is what shows. */
  const changeTab = React.useCallback((id: string) => {
    setActiveTabSelf(id);
    try {
      onActiveTabChangeRef.current?.(id);
    } catch (err) {
      console.error("[rello-ui.help-bubble] onActiveTabChange threw", { id, err });
    }
  }, []);

  /* ─── composer state: kept here, so the words and an in-flight send survive the panel closing ─── */

  // The words last typed (saved as they are typed) or a send the app never answered (a closed tab, an unmount): they
  // come back. Sending unchanged words again is the same message and not a second one.
  const [saved] = React.useState(() => {
    try {
      seedSendIntent(appSlug, userId, initialDraft);
    } catch (err) {
      console.error("[rello-ui.help-bubble] the app's initial draft couldn't be used", { appSlug, err });
    }
    return readSendDraft(appSlug, userId);
  });
  const [body, setBody] = React.useState(saved?.text ?? "");
  const defaultCategory = cats[0]?.value;
  const [category, setCategory] = React.useState<string | undefined>(
    () => cats.find((c) => c.value === saved?.category)?.value ?? defaultCategory,
  );
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  /** The failure was the screenshot's: sending without it is the way through. */
  const [screenshotFailed, setScreenshotFailed] = React.useState(false);
  const [progress, setProgress] = React.useState("");
  /**
   * v2.60.0: one pair per confirmed send, oldest first — the words that were sent (never the box's words at confirm
   * time) and the note the bubble showed for it. Session state only (this page's memory); added in the success path
   * itself, so it doesn't depend on `onSent` (which may repeat after 200 confirmations, SA-501, or throw).
   */
  const [pairs, setPairs] = React.useState<ReadonlyArray<SentPair>>([]);
  const pairSeqRef = React.useRef(0);
  const submitGuardRef = React.useRef(false);
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const screenshot = useScreenshot(uploadScreenshot, copy, HELP_BUBBLE_SEND_TIMEOUT_MS);
  const sendRef = React.useRef(send);
  sendRef.current = send;
  const onSentRef = React.useRef(onSent);
  onSentRef.current = onSent;
  /** The tab API, for `onSent` (set below, once the tab ids exist). */
  const tabApiRef = React.useRef<HelpBubbleTabApi | null>(null);

  /* ─── the draft, saved as it is typed (AUDIT 111 A-7876): debounced, and at once on close, pagehide and unmount ─── */
  const hasCategories = cats.length > 0;
  const wordsRef = React.useRef<SendDraft>({ text: body });
  wordsRef.current = hasCategories && category !== undefined ? { text: body, category } : { text: body };
  const signature = (d: SendDraft) => `${d.text}\u0000${d.category ?? ""}`;
  /** What the store holds now, as far as a flush is concerned: a flush whose words match it writes nothing. */
  const lastSavedRef = React.useRef(signature(wordsRef.current));
  /**
   * AUDIT 111 A-7946: set the marker from what the store holds after a write, read back rather than assumed, so a flush
   * skips only when the words in the box are the stored ones. Called after every write that isn't the autosave's own
   * (which sets the marker to exactly what it writes): Send (`sendIntentId` stores the sent words), a success
   * (`settleSendIntent`) and REQUEST_ID_REUSED (`dropSendIntent`). Without it, words edited back to an earlier autosave
   * after a failed send matched a stale marker, and pagehide, close, unmount and the debounce all skipped them.
   */
  const markStored = React.useCallback(() => {
    lastSavedRef.current = signature(readSendDraft(appSlug, userId) ?? { text: "" });
  }, [appSlug, userId]);
  const saveTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const flushDraft = React.useCallback(() => {
    if (saveTimerRef.current !== null) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const words = wordsRef.current;
    const sig = signature(words);
    if (sig === lastSavedRef.current) return;
    lastSavedRef.current = sig;
    try {
      saveSendDraft(appSlug, userId, words);
    } catch (err) {
      console.error("[rello-ui.help-bubble] the draft couldn't be saved", { appSlug, err });
    }
  }, [appSlug, userId]);
  React.useEffect(() => {
    if (saveTimerRef.current !== null) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveTimerRef.current = null;
      flushDraft();
    }, DRAFT_SAVE_DELAY_MS);
    return () => {
      if (saveTimerRef.current !== null) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [body, category, flushDraft]);
  React.useEffect(() => {
    window.addEventListener("pagehide", flushDraft);
    return () => {
      window.removeEventListener("pagehide", flushDraft);
      flushDraft();
    };
  }, [flushDraft]);
  const wasOpenRef = React.useRef(isOpen);
  React.useEffect(() => {
    if (wasOpenRef.current && !isOpen) flushDraft();
    wasOpenRef.current = isOpen;
  }, [isOpen, flushDraft]);
  const formatRef = React.useRef(formatTicketNumber);
  formatRef.current = formatTicketNumber;

  /** Aborted on unmount: a send still waiting stops waiting, and its words stay saved for the next visit. */
  const lifetimeRef = React.useRef<AbortController | null>(null);
  React.useEffect(() => {
    const controller = new AbortController();
    lifetimeRef.current = controller;
    return () => {
      controller.abort();
      lifetimeRef.current = null;
    };
  }, []);

  const displayTicket = (raw: string | null): string | null => {
    if (raw === null) return null;
    const fmt = formatRef.current;
    if (!fmt) return raw;
    try {
      const out = fmt(raw);
      return typeof out === "string" && out.trim() !== "" ? out.trim() : null;
    } catch (err) {
      console.error("[rello-ui.help-bubble] formatTicketNumber threw", { ticketNumber: raw, err });
      return null;
    }
  };

  const doSend = async (withScreenshot: boolean) => {
    if (submitGuardRef.current) return;
    const description = body.trim();
    if (!description) {
      setError(copy.empty);
      return;
    }
    const lifetime = lifetimeRef.current;
    if (!lifetime) return;
    submitGuardRef.current = true;
    setSubmitting(true);
    setError(null);
    setScreenshotFailed(false);
    const alive = () => !lifetime.signal.aborted;
    try {
      const attach = withScreenshot && typeof uploadScreenshot === "function" && screenshot.file !== null;
      const chosen = cats.length > 0 ? category : undefined;
      const clientRequestId = sendIntentId(appSlug, userId, {
        text: description,
        category: chosen,
        screenshot: attach ? screenshot.signature : undefined,
      });
      markStored();
      let screenshotKey: string | null = null;
      if (attach) {
        setProgress(copy.screenshotUploading);
        const uploaded = await screenshot.upload();
        if (!alive()) return;
        if (!uploaded.ok) {
          setError(uploaded.error);
          setScreenshotFailed(true);
          return;
        }
        screenshotKey = uploaded.key;
      }
      setProgress(copy.sendingStatus);
      const draft: HelpBubbleDraft = {
        clientRequestId,
        description,
        ...(chosen ? { category: chosen } : {}),
        ...(screenshotKey ? { screenshotKey } : {}),
        context: collectContext(),
      };
      const result = await runHelpBubbleSend(sendRef.current, draft, HELP_BUBBLE_SEND_TIMEOUT_MS, lifetime.signal);
      if (result.ok) {
        // Clear only the words that were sent (A-7877): newer words typed while it waited stay, saved, with no id.
        const sent: SendDraft = chosen !== undefined ? { text: description, category: chosen } : { text: description };
        const current = wordsRef.current;
        const cleared = settleSendIntent(appSlug, userId, sent, current);
        markStored();
        if (!alive()) return;
        if (cleared) {
          setBody("");
          setCategory(defaultCategory);
        }
        screenshot.clear();
        const words = { ticket: displayTicket(result.ticketNumber), email: typeof userEmail === "string" ? userEmail : null };
        const sentNote = wordsOf(copy.sent, HELP_BUBBLE_DEFAULT_COPY.sent, words, "sent");
        pairSeqRef.current += 1;
        const pair: SentPair = { key: pairSeqRef.current, words: description, note: sentNote };
        setPairs((prev) => [...prev, pair]);
        const notify = onSentRef.current;
        const api = tabApiRef.current;
        if (typeof notify === "function" && api && firstConfirmation(appSlug, userId, clientRequestId)) {
          try {
            notify({ ticketNumber: result.ticketNumber, clientRequestId }, api);
          } catch (err) {
            console.error("[rello-ui.help-bubble] onSent threw", { clientRequestId, err });
          }
        }
        return;
      }
      const failure = helpBubbleFailure(result.failure, copy);
      if (failure.clearIntent) {
        dropSendIntent(appSlug, userId);
        markStored();
      }
      if (!alive()) return;
      setError(failure.message);
      setScreenshotFailed(failure.screenshotFailed);
    } catch (err) {
      // Nothing above is expected to throw (the send and upload are wrapped); if it does, the words stay and the
      // retry is a replay of the same id.
      console.error("[rello-ui.help-bubble] the send couldn't run", { appSlug, err });
      if (alive()) setError(copy.unconfirmed);
    } finally {
      submitGuardRef.current = false;
      if (alive()) {
        setProgress("");
        setSubmitting(false);
      }
    }
  };

  // A new pair pushes the composer down: keep it in view (scroll only; focus is not moved).
  React.useEffect(() => {
    if (pairs.length === 0) return;
    const el = textareaRef.current;
    try {
      if (el && typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "nearest" });
    } catch (err) {
      console.warn("[rello-ui.help-bubble] couldn't keep the composer in view", err);
    }
  }, [pairs.length]);

  const openComposer = React.useCallback((prefill?: string) => {
    changeTab(COMPOSER_TAB);
    if (typeof prefill === "string" && prefill.trim() !== "") {
      setBody((current) => (current.trim() === "" ? prefill : current));
      requestAnimationFrame(() => textareaRef.current?.focus());
    }
  }, [changeTab]);

  /* ─── the corner ─── */

  const occupant = React.useSyncExternalStore(subscribeCorner, cornerSnapshot, serverCornerSnapshot);
  const [viewport, setViewport] = React.useState(readViewport);
  React.useEffect(() => {
    const onResize = () => setViewport(readViewport());
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const placement = helpBubbleCornerPlacement({ occupant, viewportWidth: viewport.w, viewportHeight: viewport.h, bottomOffset });

  /* ─── v3.6.0: the page gets room for the round button (lib/page-room); v3.7.0: at every width ─── */

  const launcherRef = React.useRef<HTMLButtonElement | null>(null);
  const roomId = React.useId();
  /** How far up the button reached when it was last drawn, and at each window width it was drawn at. */
  const reachRef = React.useRef<Record<number | "last", number>>({ last: 0 });
  useIsoLayoutEffect(() => {
    const button = launcherRef.current;
    const ask = () => {
      const reach = reachRef.current, width = window.innerWidth;
      // With the panel open there is no button, and the room stays: the button comes back to the same place.
      // `bottom` as computed has the app's lift, the safe area and the guide below it in px; a hover's scale is not in it.
      if (button) reach[width] = reach.last = button.offsetHeight > 0 ? parseFloat(window.getComputedStyle(button).bottom) + button.offsetHeight : 0;
      askPageRoom(roomId, Math.round(reach[width] ?? reach.last));
    };
    ask();
    if (!button || typeof ResizeObserver === "undefined") return undefined;
    // An app's CSS that hides the button, or shows it again. Asked in the next frame: the answer changes the page's length.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(ask);
    });
    observer.observe(button);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [roomId, mounted, isOpen, placement.bottom, viewport.w]);
  useIsoLayoutEffect(() => () => askPageRoom(roomId, 0), [roomId]);

  /* ─── the dialog: focus in, trap, Esc, focus back ─── */

  const titleId = React.useId();
  const tabBase = React.useId();
  const tabDomId = React.useCallback((id: string) => `${tabBase}-tab-${id}`, [tabBase]);
  const panelDomId = (id: string) => `${tabBase}-panel-${id}`;
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const previouslyFocusedRef = React.useRef<HTMLElement | null>(null);

  const extraTabsRef = React.useRef(extraTabs);
  extraTabsRef.current = extraTabs;
  const selectTab = React.useCallback(
    (id: string) => {
      const known = id === COMPOSER_TAB || extraTabsRef.current.some((t) => t.id === id);
      if (typeof id !== "string" || !known) {
        console.warn("[rello-ui.help-bubble] selectTab: no tab has this id", { id });
        return;
      }
      changeTab(id);
      // The tab buttons are already in the page while the panel is open: focus moves as a click or an arrow moves it.
      document.getElementById(tabDomId(id))?.focus();
    },
    [tabDomId, changeTab],
  );
  const tabApi = React.useMemo<HelpBubbleTabApi>(() => ({ close, openComposer, selectTab }), [close, openComposer, selectTab]);
  tabApiRef.current = tabApi;

  React.useEffect(() => {
    if (!isOpen || !mounted) return undefined;
    previouslyFocusedRef.current = (document.activeElement as HTMLElement | null) ?? null;
    const node = panelRef.current;
    if (node) focusableIn(node)[0]?.focus();
    return () => {
      // The launcher unmounts while the panel is open, so the element that had focus may be gone: its replacement is
      // already in the page by the time this runs.
      const before = previouslyFocusedRef.current;
      const target = before && before.isConnected && before !== document.body ? before : launcherRef.current;
      try {
        target?.focus?.();
      } catch (err) {
        console.error("[rello-ui.help-bubble] couldn't give focus back", err);
      }
    };
  }, [isOpen, mounted]);

  const trapTab = React.useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !panelRef.current) return;
    const items = focusableIn(panelRef.current);
    if (items.length === 0) return;
    const first = items[0]!;
    const last = items[items.length - 1]!;
    const at = document.activeElement;
    const outside = !panelRef.current.contains(at);
    if (e.shiftKey && (at === first || outside)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (at === last || outside)) {
      e.preventDefault();
      first.focus();
    }
  }, []);

  React.useEffect(() => {
    if (!isOpen) return undefined;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, close]);

  const appTabIds = extraTabs.map((t) => t.id);
  const allTabIds = composerTabPosition === "last" ? [...appTabIds, COMPOSER_TAB] : [COMPOSER_TAB, ...appTabIds];
  const handleTabKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const idx = Math.max(0, allTabIds.indexOf(shownTab));
    const next = e.key === "ArrowRight" ? (idx + 1) % allTabIds.length : (idx - 1 + allTabIds.length) % allTabIds.length;
    const id = allTabIds[next]!;
    changeTab(id);
    document.getElementById(tabDomId(id))?.focus();
  };

  if (!mounted || typeof document === "undefined") return null;

  const count = typeof unreadCount === "number" && Number.isFinite(unreadCount) && unreadCount >= 1 ? Math.floor(unreadCount) : 0;

  const composer = (
    <>
      <p className="rhb-intro">{copy.intro}</p>
      {/* One polite region for the conversation: a new pair (or the progress line) is announced as it is added. */}
      <div className="rhb-convo" role="status" aria-live="polite" aria-atomic="false" data-help-bubble-conversation="">
        {pairs.map((p) => (
          <div key={p.key} className="rhb-pair">
            <div className="rhb-you" data-help-bubble-you="">
              <span className="rhb-sr">{copy.youLabel}</span>
              <p className="rhb-you-text">{p.words}</p>
            </div>
            <p className="rhb-status" data-sent="">
              {p.note}
            </p>
          </div>
        ))}
        {progress ? <p className="rhb-status">{progress}</p> : null}
      </div>
      <form
        className="rhb-form"
        onSubmit={(e) => {
          e.preventDefault();
          void doSend(true);
        }}
      >
        {cats.length > 0 ? (
          <select
            className="rhb-select"
            aria-label={copy.categoryLabel}
            value={category ?? ""}
            onChange={(e) => setCategory(e.target.value)}
            disabled={submitting}
          >
            {cats.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        ) : null}
        <textarea
          ref={textareaRef}
          className="rhb-text"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
          maxLength={10000}
          placeholder={copy.placeholder}
          aria-label={copy.messageLabel}
          required
        />
        {typeof uploadScreenshot === "function" ? <ScreenshotField screenshot={screenshot} copy={copy} disabled={submitting} /> : null}
        {error ? (
          <>
            <p className="rhb-alert" role="alert">
              {error}
            </p>
            <div className="rhb-row">
              {body.trim() ? (
                <button type="button" className="rhb-btn" disabled={submitting} onClick={() => void doSend(true)}>
                  {copy.retry}
                </button>
              ) : null}
              {screenshotFailed ? (
                <button
                  type="button"
                  className="rhb-btn"
                  disabled={submitting}
                  onClick={() => {
                    screenshot.clear();
                    void doSend(false);
                  }}
                >
                  {copy.sendWithoutScreenshot}
                </button>
              ) : null}
            </div>
          </>
        ) : null}
        <button type="submit" className="rhb-btn" data-primary="" disabled={submitting || !body.trim()}>
          <SendDiagonal width={16} height={16} strokeWidth={1.5} aria-hidden />
          {submitting ? copy.sending : copy.send}
        </button>
      </form>
    </>
  );

  const extra = extraTabs.find((t) => t.id === shownTab) ?? null;
  let extraContent: React.ReactNode = null;
  if (extra) {
    try {
      extraContent = extra.render(tabApi);
    } catch (err) {
      console.error("[rello-ui.help-bubble] a tab's render threw", { tab: extra.id, err });
      extraContent = null;
    }
  }

  const panel = isOpen ? (
    <div ref={panelRef} className="rhb-panel" role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={trapTab} data-help-bubble-panel="">
      <header className="rhb-hd">
        <h2 id={titleId} className="rhb-title">
          {copy.title}
        </h2>
        <button type="button" className="rhb-close" onClick={close} aria-label={copy.closeLabel}>
          <Xmark width={18} height={18} strokeWidth={1.5} aria-hidden />
        </button>
      </header>
      {extraTabs.length > 0 ? (
        <>
          <div className="rhb-tabs" role="tablist" aria-label={copy.tabsLabel}>
            {allTabIds.map((id) => {
              const selected = id === shownTab;
              const label = id === COMPOSER_TAB ? copy.composerTab : (extraTabs.find((t) => t.id === id)?.label ?? id);
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  className="rhb-tab"
                  id={tabDomId(id)}
                  aria-controls={panelDomId(id)}
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onKeyDown={handleTabKey}
                  onClick={() => changeTab(id)}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div className="rhb-body" role="tabpanel" id={panelDomId(shownTab)} aria-labelledby={tabDomId(shownTab)}>
            {shownTab === COMPOSER_TAB ? composer : extraContent}
          </div>
        </>
      ) : (
        <div className="rhb-body">{composer}</div>
      )}
    </div>
  ) : null;

  return createPortal(
    <div className="rhb-root" data-help-bubble-root="">
      <style data-help-bubble-css="">{CSS}</style>
      {!isOpen ? (
        <button
          ref={launcherRef}
          type="button"
          className="rhb-launcher"
          onClick={() => setOpen(true)}
          aria-label={count > 0 ? wordsOf(copy.launcherLabelUnread, HELP_BUBBLE_DEFAULT_COPY.launcherLabelUnread, count, "launcherLabelUnread") : copy.launcherLabel}
          aria-expanded={false}
          aria-haspopup="dialog"
          data-help-bubble-launcher=""
          data-corner={placement.stack}
          style={{ "--rhb-bottom": placement.bottom, "--rhb-right": placement.right } as React.CSSProperties}
        >
          <ChatBubble width={24} height={24} strokeWidth={1.5} aria-hidden />
          {count > 0 ? (
            <span className="rhb-badge" aria-hidden>
              {count > 99 ? "99+" : count}
            </span>
          ) : null}
        </button>
      ) : null}
      {panel}
    </div>,
    document.body,
  );
}

interface ScreenshotFieldProps {
  screenshot: ReturnType<typeof useScreenshot>;
  copy: HelpBubbleCopy;
  disabled: boolean;
}

/** Add, preview and remove the new message's optional screenshot (moved from Rello ticket/ScreenshotField.tsx). */
function ScreenshotField({ screenshot, copy, disabled }: ScreenshotFieldProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const problemId = React.useId();
  const { file, previewUrl, problem, choose, clear } = screenshot;
  return (
    <div className="rhb-row" style={{ flexDirection: "column", gap: 6 }}>
      <input
        ref={inputRef}
        type="file"
        accept={HELP_BUBBLE_SCREENSHOT_ACCEPT}
        hidden
        aria-label={copy.screenshotFileLabel}
        onChange={(e) => {
          const next = e.target.files?.[0];
          if (next) choose(next);
          // The same file can be picked again after it is removed.
          e.target.value = "";
        }}
      />
      {file ? (
        <div className="rhb-shot">
          {previewUrl ? <img src={previewUrl} alt={copy.screenshotAlt} /> : null}
          <span>{file.name}</span>
          <button type="button" className="rhb-btn" disabled={disabled} onClick={clear}>
            {copy.screenshotRemove}
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="rhb-btn"
          style={{ alignSelf: "flex-start" }}
          disabled={disabled}
          aria-describedby={problem ? problemId : undefined}
          onClick={() => inputRef.current?.click()}
        >
          {copy.screenshotAdd}
        </button>
      )}
      {problem ? (
        <p id={problemId} className="rhb-alert" role="alert">
          {problem}
        </p>
      ) : null}
    </div>
  );
}

export { HelpBubble };
