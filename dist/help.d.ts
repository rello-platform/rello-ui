import * as react_jsx_runtime from 'react/jsx-runtime';
import { HelpVideo, HelpArticle as HelpArticle$1, HelpBundle, HelpGlossaryTerm, HelpPlan, HelpGoTo, HelpSearchHit, HelpStartHere, HelpFooterInfo, HelpTopic, HelpArticleRef, HelpImage } from '@rello-platform/help-content';
import * as React from 'react';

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

interface QuickAnswerCopy {
    heading: string;
    /** The screen-reader name of the click path list. */
    pathLabel: string;
}
interface PlanBadgeCopy {
    /** The pill, always shown when the article names a plan (R-20 item 2): "Included in: Rates". */
    includedIn: (planNames: string[]) => string;
    /** R-20 item 2, the reader doesn't have the plan: "Part of the Rates plan." */
    partOf: (planNames: string[]) => string;
    /** R-20 item 2: "You're on Signature." Empty list (the reader has no plan): an empty string leaves it out. */
    youreOn: (readerPlanNames: string[]) => string;
    seePlans: string;
}
interface StepScreenshotCopy {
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
interface VideoSlotCopy {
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
interface GlossaryTermCopy {
    /** The popover's screen-reader name. */
    dialogLabel: (term: string) => string;
}
/** WasThisHelpful's words when the app passes `onNote` (and HelpArticle's "Was this helpful?"). */
interface WasThisHelpfulNoteCopy {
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
interface HelpArticleCopy {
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
interface HelpUnavailableCopy {
    message: string;
    retry: string;
    retrying: string;
    messageUs: string;
}
/** What the app's `onNote` resolves: saved, or not saved with words the person can read. */
type HelpNoteResult = {
    ok: true;
} | {
    ok: false;
    error: string;
};
/**
 * One chapter of a ready video (R-111 point 3): id lowercase-hyphen and unique in the article, title plain text,
 * startSeconds a whole number, the first 0, each later one larger, all before the end.
 */
interface HelpVideoChapter {
    id: string;
    title: string;
    startSeconds: number;
}
/** The film made for a phone (v3.4.0): the same recording, sound, length and captions in an upright picture. */
interface HelpVideoPhone {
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
type HelpReadyVideo = Extract<HelpVideo, {
    status: "ready";
}> & {
    durationSeconds?: number;
    chapters?: HelpVideoChapter[];
    phone?: HelpVideoPhone;
};
/** What VideoSlot takes: help-content's HelpVideo, with a ready video's running time and chapters. */
type HelpSlotVideo = Exclude<HelpVideo, {
    status: "ready";
}> | HelpReadyVideo;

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

/**
 * What every help callback that reports something to the app carries (a "Was this helpful?" answer, a note, a search
 * that found nothing): an id this package minted for that one tap. The app sends it as the event's `clientEventId`, so
 * a re-send of the same tap is written once (PFP U-6: one row per id; a replay writes nothing new).
 */
interface HelpEventMeta {
    clientEventId: string;
}
/** The step a "Take me there" press came from (HelpArticle `onGoTo`'s second argument, v2.66.0): for the way-there note. */
interface HelpGoToStep {
    title: string;
    stepNumber: number;
}
interface HelpSearchCopy {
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
interface HelpCenterHomeCopy {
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
interface HelpTabCopy {
    listHeading: string;
    browse: string;
    opensInNewTab: string;
    messageUs: string;
    /** The line put in the composer on a hand-off (M3). */
    handoff: (title: string) => string;
    searchLabel: string;
    searchPlaceholder: string;
}

interface HelpArticleProps {
    article: HelpArticle$1;
    images: HelpBundle["images"];
    glossary: HelpGlossaryTerm[];
    /** Every plan (the bundle's `plans`): names the article's plans and the reader's. */
    plans: HelpPlan[];
    /** The reader's plan keys, decided by the app; null when it doesn't know (no plan line, never a guess). */
    userPlanKeys: string[] | null;
    seePlansHref: string;
    /** The app's link for an article (the full page). Also the target of the panel's two new-tab links. */
    articleHref: (slug: string) => string;
    /** v2.66.0 (R-34): the second argument carries the answer's `clientEventId`, minted here. */
    onFeedback: (helpful: boolean, meta: HelpEventMeta) => void;
    /** After "No": send "What were you looking for?". Omitted: "No" just thanks the person. v2.66.0: `meta` as above. */
    onNote?: (note: string, meta: HelpEventMeta) => Promise<HelpNoteResult>;
    /**
     * v3.0.0. Page: `false` leaves "Was this helpful?" out (the heading, the buttons, the note box and the status line are
     * not rendered), for an app that records no answers; `onFeedback` and `onNote` are then never called. Default: shown.
     * The panel never shows it.
     */
    showFeedback?: boolean;
    onMessageUs: () => void;
    variant: "page" | "panel";
    /**
     * R-19: "Take me there" on a step with `goTo`. Omitted: no such button anywhere. v2.66.0: the second argument is the
     * step (`{ title, stepNumber }`). After navigating, the app hands `goTo.guide` and the step's title to `<WayThere>`,
     * which outlines `[data-guide="<key>"]` as the Setup Guide does.
     */
    onGoTo?: (goTo: HelpGoTo, step: HelpGoToStep) => void;
    /** Panel: "‹ Back" (to the list). Omitted: no Back button. */
    onBack?: () => void;
    /** Page: titles for `article.related` (slug → title). A related article with no title is left out. */
    articleTitle?: (slug: string) => string | null | undefined;
    /** Page: the breadcrumb above the title (M2: "Help Center › Rates"). */
    crumbs?: {
        label: string;
        href?: string;
    }[];
    /** Page: what "Copy link" copies. Default: the article's own link, made absolute against this page. */
    shareUrl?: string;
    copy?: Partial<HelpArticleCopy>;
    quickAnswerCopy?: Partial<QuickAnswerCopy>;
    planBadgeCopy?: Partial<PlanBadgeCopy>;
    stepCopy?: Partial<StepScreenshotCopy>;
    videoCopy?: Partial<VideoSlotCopy>;
    glossaryCopy?: Partial<GlossaryTermCopy>;
    noteCopy?: Partial<WasThisHelpfulNoteCopy>;
    className?: string;
}
declare function HelpArticle(props: HelpArticleProps): react_jsx_runtime.JSX.Element | null;

interface HelpCenterHomeProps {
    bundle: Pick<HelpBundle, "names" | "topics" | "articles" | "glossary">;
    /** help-content's `createHelpSearch(bundle)`. */
    search: (query: string) => HelpSearchHit[];
    /** The app's Setup Guide steps for the reader's plan (R-14 D-10). Absent: no "Start here". */
    startHere?: HelpStartHere;
    /** Slugs from the help Worker's stats (R-13), most viewed first. null/absent (or unreadable): no "Popular this week". */
    popular?: string[] | null;
    articleHref: (slug: string) => string;
    /** "Message us" under "Still stuck?": the app opens its bubble's composer. */
    onMessageUs: () => void;
    footer: HelpFooterInfo;
    /** A search result was chosen. Omitted: the browser goes to `articleHref(slug)`. */
    onOpenArticle?: (slug: string) => void;
    /** The zero-result event (HelpSearch). */
    onZeroResults?: (query: string, meta: HelpEventMeta) => void;
    /** "Try:" chips under the search (M1: "website rates", "signature", "change my plan"). */
    suggestions?: string[];
    /** A topic's own page, for "All articles". Omitted: "All articles" opens the full list in the card. */
    topicHref?: (topicKey: string) => string;
    /** For the footer's age; default `Date.now`. */
    now?: () => number;
    copy?: Partial<HelpCenterHomeCopy>;
    searchCopy?: Partial<HelpSearchCopy>;
    className?: string;
}
declare function HelpCenterHome(props: HelpCenterHomeProps): react_jsx_runtime.JSX.Element;
declare namespace HelpCenterHome {
    var displayName: string;
}

interface HelpSearchProps {
    /** help-content's `createHelpSearch(bundle)`. Its result carries why it is empty (`reason`). */
    search: (query: string) => HelpSearchHit[];
    /** The person chose a result. */
    onPick: (slug: string) => void;
    /** The topic's name under each result. Unknown → no topic line. */
    topicTitle: (key: string) => string | null | undefined;
    /** A search that found nothing (see above). */
    onZeroResults?: (query: string, meta: HelpEventMeta) => void;
    /** "Try:" chips under the box (M1). */
    suggestions?: string[];
    /** "popup" (default, M1) or "inline" (M3). */
    layout?: "popup" | "inline";
    /** Called as the words in the box change (HelpTab hides its list while a search shows). */
    onQueryChange?: (query: string) => void;
    /** Where the results heading/listbox are labelled (inline layout). */
    copy?: Partial<HelpSearchCopy>;
    className?: string;
    /** The search box, for an app (or HelpTab) that moves focus to it. */
    inputRef?: React.Ref<HTMLInputElement>;
}
declare function HelpSearch({ search, onPick, topicTitle, onZeroResults, suggestions, layout, onQueryChange, copy: copyIn, className, inputRef, }: HelpSearchProps): react_jsx_runtime.JSX.Element;
declare namespace HelpSearch {
    var displayName: string;
}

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

/** What an extra tab's `render` (and `onSent`) gets. */
interface HelpBubbleTabApi {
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

interface HelpTabProps {
    api: HelpBubbleTabApi;
    /** "Help for this page": `articlesForPath(bundle, pathname)`. */
    articles: HelpArticle$1[];
    /** Every article (search results and `openSlug` open from here). */
    allArticles: HelpArticle$1[];
    images: HelpBundle["images"];
    glossary: HelpGlossaryTerm[];
    plans: HelpPlan[];
    userPlanKeys: string[] | null;
    /** HelpArticle's plan line link. */
    seePlansHref: string;
    search: (query: string) => HelpSearchHit[];
    /** The full article page (the panel's two ↗ links). */
    fullPageHref: (slug: string) => string;
    /** "Browse the Help Center ↗". */
    centerHref: string;
    /** Topic names under the list items and results. */
    topics?: HelpTopic[];
    /** The person opened an article here (a list item or a search result). */
    onArticleOpen?: (slug: string) => void;
    /** "Still need help? Message us" on an open article: called before the composer opens (R-6). */
    onHandoff: (article: HelpArticleRef) => void;
    /** Controlled open article (R-14 D-6). Omitted: uncontrolled. */
    openSlug?: string | null;
    onOpenSlugChange?: (slug: string | null) => void;
    /** R-19: "Take me there" on a step with `goTo`. */
    onGoTo?: (goTo: HelpGoTo, step: HelpGoToStep) => void;
    /** The zero-result event (HelpSearch, surface "bubble"). */
    onZeroResults?: (query: string, meta: HelpEventMeta) => void;
    copy?: Partial<HelpTabCopy>;
    searchCopy?: Partial<HelpSearchCopy>;
    articleCopy?: Partial<HelpArticleCopy>;
    quickAnswerCopy?: Partial<QuickAnswerCopy>;
    planBadgeCopy?: Partial<PlanBadgeCopy>;
    stepCopy?: Partial<StepScreenshotCopy>;
    videoCopy?: Partial<VideoSlotCopy>;
    glossaryCopy?: Partial<GlossaryTermCopy>;
    className?: string;
}
declare function HelpTab(props: HelpTabProps): react_jsx_runtime.JSX.Element;
declare namespace HelpTab {
    var displayName: string;
}

interface HelpUnavailableProps {
    onRetry: () => void | Promise<unknown>;
    onMessageUs?: () => void;
    /** Shown in place of "Message us" when there is no `onMessageUs` (the app's support address, from PLATFORM_BRAND). */
    supportEmail?: string;
    copy?: Partial<HelpUnavailableCopy>;
    className?: string;
}
declare function HelpUnavailable({ onRetry, onMessageUs, supportEmail, copy: copyIn, className }: HelpUnavailableProps): react_jsx_runtime.JSX.Element;

interface WasThisHelpfulProps extends React.HTMLAttributes<HTMLDivElement> {
    /**
     * The answer. v2.66.0 (R-34): with `onNote` (the help version) the second argument carries the answer's
     * `clientEventId`, minted here; without `onNote` it is never passed (that version is unchanged).
     */
    onFeedback: (helpful: boolean, meta?: HelpEventMeta) => void;
    label?: string;
    variant?: "default" | "compact" | "inline";
    /**
     * v2.65.0: after "No", ask "What were you looking for?" and send the note with this. v2.66.0: `meta.clientEventId` is
     * the note's own event id (a Retry of the same words keeps it). Resolve `{ ok: true }` when it
     * is saved, `{ ok: false, error }` (words the person can read) when it isn't. Omitted: behaves exactly as v2.64.0.
     */
    onNote?: (note: string, meta: HelpEventMeta) => Promise<HelpNoteResult>;
    /** v2.65.0: the words of the `onNote` version. */
    noteCopy?: Partial<WasThisHelpfulNoteCopy>;
}
declare function WasThisHelpful({ onNote, noteCopy, ...rest }: WasThisHelpfulProps): react_jsx_runtime.JSX.Element;

interface GlossaryTermProps {
    term: HelpGlossaryTerm;
    children?: React.ReactNode;
    copy?: Partial<GlossaryTermCopy>;
    className?: string;
}
declare function GlossaryTerm({ term, children, copy: copyIn, className }: GlossaryTermProps): react_jsx_runtime.JSX.Element;

interface PlanBadgeProps {
    /** The article's plans. */
    plans: HelpPlan[];
    /** The reader's plan keys, decided by the app; null when it doesn't know. */
    userPlanKeys: string[] | null;
    /** The app's plans page ("See plans"). */
    seePlansHref: string;
    /** Every plan (the bundle's `plans`), to name the reader's plan. Default: `plans`. */
    allPlans?: HelpPlan[];
    copy?: Partial<PlanBadgeCopy>;
    className?: string;
}
declare function PlanBadge({ plans, userPlanKeys, seePlansHref, allPlans, copy: copyIn, className }: PlanBadgeProps): react_jsx_runtime.JSX.Element | null;

interface QuickAnswerProps {
    article: Pick<HelpArticle$1, "quickAnswer" | "path">;
    copy?: Partial<QuickAnswerCopy>;
    /** The heading's level: 2 on the article page (default), 5 inside the bubble's panel. */
    headingLevel?: number;
    className?: string;
}
declare function QuickAnswer({ article, copy: copyIn, headingLevel, className }: QuickAnswerProps): react_jsx_runtime.JSX.Element | null;

interface StepScreenshotProps {
    image: HelpImage | null | undefined;
    stepNumber: number;
    /** Told when the picture opens full screen. */
    onOpen?: () => void;
    /** The step's title, shown under the full-screen picture. */
    title?: string;
    /** The shot id, named in the log when `image` is missing. */
    imageId?: string;
    copy?: Partial<StepScreenshotCopy>;
    className?: string;
}
declare function StepScreenshot({ image, stepNumber, onOpen, title, imageId, copy: copyIn, className }: StepScreenshotProps): react_jsx_runtime.JSX.Element | null;

interface ScreenshotLightboxProps {
    image: HelpImage;
    open: boolean;
    onClose: () => void;
    /** Shown under the picture (the step's title). */
    caption?: string;
    /** Where focus goes back to on close (the picture's button). Default: whatever had focus when it opened. */
    returnFocusRef?: React.RefObject<HTMLElement | null>;
    copy?: Partial<StepScreenshotCopy>;
}
declare function ScreenshotLightbox({ image, open, onClose, caption, returnFocusRef, copy: copyIn }: ScreenshotLightboxProps): React.ReactPortal | null;

interface VideoSlotProps {
    video: HelpSlotVideo | null;
    /** The article's title: the video's screen-reader name. */
    title: string;
    copy?: Partial<VideoSlotCopy>;
    className?: string;
    /** v3.8.0: while a film is shown, holds what brings it into view and plays it. Call it inside the press itself: a browser
     *  refuses a start that comes later. */
    startRef?: React.RefObject<(() => void) | null>;
}
declare function VideoSlot({ video, title, copy: copyIn, className, startRef }: VideoSlotProps): react_jsx_runtime.JSX.Element | null;

export { GlossaryTerm, type GlossaryTermProps, HelpArticle, type HelpArticleProps, HelpCenterHome, type HelpCenterHomeProps, HelpSearch, type HelpSearchProps, HelpTab, type HelpTabProps, HelpUnavailable, type HelpUnavailableProps, PlanBadge, type PlanBadgeProps, QuickAnswer, type QuickAnswerProps, ScreenshotLightbox, type ScreenshotLightboxProps, StepScreenshot, type StepScreenshotProps, VideoSlot, type VideoSlotProps, WasThisHelpful, type WasThisHelpfulProps };
