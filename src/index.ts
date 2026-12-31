/**
 * @rello-platform/ui (root entry)
 *
 * Server-safe surface. Pure utilities, types, and data constants only.
 * Safe to import from RSC server components, Next API route handlers,
 * Node scripts, and build-time code paths. NO React components.
 *
 * For components (Button, Card, Dialog, SVG icon renderers, etc.), use
 * the client entry:
 *
 *   import { Button } from "@rello-platform/ui/client";
 *
 * The split exists because this entry has no `"use client"` banner — so
 * pure function imports like `agentRoleToTeamRole(role)` resolve to the
 * real callable in server contexts instead of a client-reference proxy.
 * See DISCOVERED-RELLO-UI-RUNTIME-IMPORT-FAILURE-ON-RAILWAY-041726.
 */

/* ─── Pure utilities ─── */

export { cn } from "./lib/cn";

/**
 * Alpha tinting. `alphaTint(color, percent)` is the ONE mechanism this package
 * uses to express a translucent shade of a caller-supplied color, and the reason
 * `accent` props accept a CSS custom property as well as a literal hex. Exported
 * so consumers can tint the same way in their own surfaces instead of
 * reintroducing hex-alpha concatenation. See src/lib/alpha-tint.ts.
 */
export { alphaTint, hexAlphaToPercent } from "./lib/alpha-tint";

/* ─── CVA class-name builders (pure functions) ─── */

export { buttonVariants, type ButtonVariantProps } from "./components/button/variants";
export {
  badgeVariants,
  type BadgeVariant,
  type BadgeVariantProps,
} from "./components/badge/variants";

/* ─── Lead-team composition (pure functions + types) ─── */

export {
  DEFAULT_TEAM_COPY,
  agentRoleToTeamRole,
  formatCopy,
  getTeamCopy,
} from "./components/lead-team/catalog";

export type {
  AgentRole,
  TeamCopy,
  TeamCopyOverride,
  TeamMember,
  TeamRole,
  TeamRosterVariant,
} from "./components/lead-team/types";

/* ─── Rello upsell (pure helpers + types; components live in /client) ─── */

/**
 * RELLO UPSELL Phase 3 (v2.38.0). `renderUpsellCopy` applies the token-omit
 * rule `<RelloUpsellNudge>` uses, so a spoke renders identical copy on the
 * server. `getTrialTimeRemaining` is the banner's clock, for deciding on the
 * server whether to mount it. `TrialStartResult` is what a spoke's
 * `onConfirm` maps Rello's trial-start response to.
 */
export { renderUpsellCopy, type UpsellCopyValues } from "./components/rello-upsell-nudge/copy";
export { UPSELL_EVENTS, UPSELL_ENGAGED_DWELL_MS, type UpsellEvent } from "./components/rello-upsell-nudge/events";
export {
  TRIAL_URGENT_WINDOW_MS,
  formatTrialTimeRemaining,
  getTrialTimeRemaining,
  parseTrialEndsAt,
  type TrialEndsAtInput,
  type TrialTimeRemaining,
  type TrialTimeUnit,
} from "./components/trial-countdown-banner/remaining";
export type {
  TrialStartAlreadyUsed,
  TrialStartEndsAt,
  TrialStartError,
  TrialStartResult,
  TrialStartStarted,
  TrialStartUnknown,
} from "./components/trial-start-modal/types";

/* ─── Pipeline stage constants (pure data) ─── */

export {
  STAGES,
  STAGE_COLORS,
  STAGE_LABELS,
  type PipelineData,
} from "./components/pipeline-thermometer/stages";

/* ─── Address slug helpers (pure functions + types) ─── */

export {
  buildLocationTagSlug,
  type StructuredAddress,
} from "./components/address-autocomplete/slug";

/* ─── App illustration key types (pure type exports) ─── */

export type {
  PlatformIllustrationKey,
  FeatureIllustrationKey,
  IllustrationKey,
} from "./components/card-illustration/app-illustrations";

/* ─── As-you-type input rules (pure functions; HI-05) ─── */

export {
  digitsOnly,
  formatUsPhone,
  usPhoneToE164,
  formatDateDigits,
  parseUsDate,
  isoDateToUs,
  normalizeEmail,
  normalizeUrl,
  sanitizeDecimal,
  formatCurrencyDisplay,
  parseDecimal,
  caretAfterFormat,
} from "./lib/formatted-input";

/* ─── Setup Guide data contract (pure types + helpers; v2.48.0, K-1622). <SetupGuide> lives in /client ─── */

export {
  SETUP_GUIDE_STATE_INITIAL,
  parseSetupGuideState,
  nextSetupStep,
  setupMissingItems,
  type SetupDone,
  type SetupGuideMissing,
  type SetupGuideStep,
  type SetupGuideState,
} from "./lib/setup-guide";

/* ─── Help bubble contract (pure; v2.58.0, PFP GATEWAY 1688). <HelpBubble> lives in /client ─── */

export {
  HELP_BUBBLE_CODES,
  HELP_BUBBLE_COMPOSER_TAB_ID,
  HELP_BUBBLE_DEFAULT_COPY,
  HELP_BUBBLE_SEND_TIMEOUT_MS,
  HELP_BUBBLE_SCREENSHOT_ACCEPT,
  HELP_BUBBLE_SCREENSHOT_MAX_BYTES,
  helpBubbleScreenshotProblem,
  helpBubbleFailure,
  helpBubbleCornerPlacement,
  resolveHelpBubbleCopy,
  type HelpBubbleCategory,
  type HelpBubbleCode,
  type HelpBubbleComposerTabPosition,
  type HelpBubbleContext,
  type HelpBubbleCopy,
  type HelpBubbleCornerInput,
  type HelpBubbleCornerOccupant,
  type HelpBubbleCornerPlacement,
  type HelpBubbleDraft,
  type HelpBubbleFailure,
  type HelpBubbleInitialDraft,
  type HelpBubbleScreenshotResult,
  type HelpBubbleSendOptions,
  type HelpBubbleSendResult,
  type HelpBubbleSent,
  type HelpBubbleSentWords,
} from "./lib/help-bubble";

/* ─── Help article contract (pure; v2.65.0, HELP PAGES P-6). The components live in /client; the help types come from
   @rello-platform/help-content (import type, never redeclared) ─── */

export {
  QUICK_ANSWER_DEFAULT_COPY,
  PLAN_BADGE_DEFAULT_COPY,
  STEP_SCREENSHOT_DEFAULT_COPY,
  VIDEO_SLOT_DEFAULT_COPY,
  GLOSSARY_TERM_DEFAULT_COPY,
  WAS_THIS_HELPFUL_NOTE_DEFAULT_COPY,
  HELP_ARTICLE_DEFAULT_COPY,
  HELP_UNAVAILABLE_DEFAULT_COPY,
  HELP_NOTE_MAX_CHARS,
  resolveHelpCopy,
  readHelpPlans,
  helpArticlePlans,
  helpStepAnchorId,
  collectHelpSteps,
  readHelpGoTo,
  findHelpGlossaryTerm,
  helpInlineText,
  safeHelpHref,
  formatHelpUpdated,
  helpReadMinutes,
  helpSupportEmail,
  helpMarkerBox,
  helpOrList,
  helpAndList,
  HELP_VIDEO_ANCHOR_ID,
  helpVideoChapterAnchorId,
  formatHelpVideoTime,
  helpSpokenDuration,
  readHelpVideoDuration,
  readHelpVideoChapters,
  readHelpVideoPhone,
  type HelpVideoChapter,
  type HelpReadyVideo,
  type HelpSlotVideo,
  type HelpVideoDuration,
  type HelpVideoChapters,
  type HelpVideoPhone,
  type HelpVideoPhoneFilm,
  type QuickAnswerCopy,
  type PlanBadgeCopy,
  type StepScreenshotCopy,
  type VideoSlotCopy,
  type GlossaryTermCopy,
  type WasThisHelpfulNoteCopy,
  type HelpArticleCopy,
  type HelpUnavailableCopy,
  type HelpPlanStatus,
  type HelpPlanReading,
  type HelpStepEntry,
  type HelpMarkerBox,
  type HelpNoteResult,
} from "./lib/help-article";

/* ─── Help Center home, search, Help tab, way there (pure; v2.66.0, HELP PAGES P-7). The components live in /client ─── */

export {
  HELP_SEARCH_DEFAULT_COPY,
  HELP_CENTER_HOME_DEFAULT_COPY,
  HELP_TAB_DEFAULT_COPY,
  WAY_THERE_DEFAULT_COPY,
  HELP_CLIENT_EVENT_ID_PATTERN,
  HELP_SEARCH_MIN_CHARS,
  mintHelpClientEventId,
  helpSearchCanRun,
  helpSearchQueryKey,
  helpSearchReason,
  helpHighlight,
  readHelpHits,
  helpSha7,
  helpAgeMinutes,
  formatHelpShortDate,
  helpRecentArticles,
  helpPopularArticles,
  type HelpEventMeta,
  type HelpGoToStep,
  type HelpSearchCopy,
  type HelpCenterHomeCopy,
  type HelpTabCopy,
  type WayThereCopy,
} from "./lib/help-home";

/* ─── Split handle bounds (pure; S-33, 2701). <SplitHandle> lives in /client ─── */

export {
  SPLIT_HANDLE_DEFAULTS,
  resolveSplitBounds,
  clampSplitValue,
  type SplitBounds,
  type SplitBoundsInput,
} from "./lib/split-handle";
