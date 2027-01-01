import { ClassValue } from 'clsx';
import * as class_variance_authority_types from 'class-variance-authority/types';
import { VariantProps } from 'class-variance-authority';
import { AppSlug } from '@rello-platform/slugs';
import { HelpVideo, HelpGoTo, HelpBlock, HelpGlossaryTerm, HelpPlan, HelpInline, HelpMarker, HelpArticle, HelpSearchHit } from '@rello-platform/help-content';

declare function cn(...inputs: ClassValue[]): string;

/**
 * alphaTint — express a translucent shade of a color that a CSS custom property
 * can survive.
 *
 * ## Why this exists
 *
 * Components used to tint an accent by concatenating a hex alpha suffix onto the
 * prop: `` `${accent}14` ``. That is string arithmetic on a color, and it only
 * works when the caller hands us a literal hex. The moment a caller passes a CSS
 * custom property — `var(--brand-accent, #2A6F97)`, the natural way to bind a
 * component to per-tenant branding — the suffix lands on the end of the whole
 * expression and produces `var(--brand-accent, #2A6F97)14`, which is not a
 * color. The declaration is dropped and the surface renders untinted.
 *
 * That forced every consumer to resolve the hex itself and thread the resolved
 * value down, which is the situation this helper exists to escape. Home Scout
 * hit it at its SurveyGate surface, where resolving would have meant threading
 * values through ToolContext across four provider sites
 * (DISCOVERED-HS-BRAND-ACCENT-COMPLETION-SURVEYGATE-CHROME-260616 item 1).
 *
 * `color-mix(in srgb, <color> N%, transparent)` expresses the same translucent
 * shade while accepting ANY CSS color value — a literal hex, `var(...)`,
 * `rgb(...)`, a named color, or a nested `color-mix`. Mixing against
 * `transparent` uses premultiplied alpha, and `transparent` has zero alpha, so
 * it contributes no channel value: the result is exactly the input color at N%
 * alpha. `alphaTint("#2A6F97", 40)` and `"#2A6F9766"` compute to the same
 * `rgba(42, 111, 151, 0.4)`.
 *
 * ## One mechanism
 *
 * This is the ONLY way this package tints a caller-supplied color. There is no
 * hex fast-path and no branch on the shape of the input — a second mechanism
 * would mean two behaviours to reason about and one of them would silently be
 * the hex-only one again. `color-mix` was already the package's idiom before
 * this helper existed (ErrorBanner, HeroActionCard, MiniKanban, NewsRow,
 * SessionRetryBanner), and it is the same shape Home Scout's `brandChrome()`
 * chose for the surfaces it could reach.
 *
 * Baseline: `color-mix()` is Chrome 111 / Safari 16.2 / Firefox 113 (all 2023).
 *
 * ## Converting an existing hex-alpha suffix
 *
 * The suffix is a byte, so the percentage is `0xNN / 255`, NOT the decimal
 * reading of the digits — `14` is 7.84%, not 14%. Use {@link hexAlphaToPercent}
 * rather than converting by eye.
 */
/**
 * Convert a two-digit hex alpha suffix (`0x00`–`0xFF`) to the percentage
 * `alphaTint` expects.
 *
 * `hexAlphaToPercent(0x14) === 7.843137254901961` — the exact value `#RRGGBB14`
 * already renders at, so a conversion from suffix to `color-mix` is pixel-identical
 * rather than approximately right.
 */
declare function hexAlphaToPercent(byte: number): number;
/**
 * Return `color` at `percent` alpha, as a CSS color value.
 *
 * @param color   Any CSS color value. A literal hex (`#2A6F97`) and a custom
 *                property (`var(--brand-accent, #2A6F97)`) are equally valid —
 *                that is the point of this helper. Not parsed or validated: an
 *                unresolvable value fails the same way it would anywhere else in
 *                CSS, by dropping the declaration.
 * @param percent Alpha as 0–100. Values outside the range are clamped; a
 *                non-finite value is treated as 0 (fully transparent) rather
 *                than being interpolated into the string as `NaN%`, which would
 *                invalidate the whole declaration.
 */
declare function alphaTint(color: string, percent: number): string;

declare const buttonVariants: (props?: ({
    variant?: "primary" | "secondary" | "accent" | "ghost" | "danger" | "outline" | "link" | null | undefined;
    size?: "xs" | "sm" | "md" | "lg" | "xl" | "icon" | "icon-sm" | "icon-lg" | null | undefined;
} & class_variance_authority_types.ClassProp) | undefined) => string;
type ButtonVariantProps = VariantProps<typeof buttonVariants>;

declare const badgeVariants: (props?: ({
    variant?: "primary" | "accent" | "default" | "success" | "warning" | "error" | "info" | "hot" | "qualified" | "engaged" | "warming" | "cold" | "LEAD" | "NURTURING" | "APPLICATION" | "PROCESSING" | "CLOSED_WON" | "CLOSED_LOST" | null | undefined;
    size?: "xs" | "sm" | "md" | "lg" | null | undefined;
} & class_variance_authority_types.ClassProp) | undefined) => string;
type BadgeVariantProps = VariantProps<typeof badgeVariants>;
type BadgeVariant = NonNullable<BadgeVariantProps["variant"]>;

/**
 * Shared lead-team composition model — see audit
 * DISCOVERED-HR-TEAM-COMPOSITION-MODEL-041626.md
 *
 * Display vocabulary (TeamRole) is intentionally semantic and decoupled from
 * the apps' Prisma `Agent.role` enum (AgentRole). Use `agentRoleToTeamRole`
 * to map between them in each app's `getLeadTeam(leadId)` resolver.
 */
type TeamRole = "LOAN_OFFICER" | "REAL_ESTATE_AGENT" | "MANAGING_BROKER" | "SMART_ASSISTANT";
/** Mirror of the Prisma `AgentRole` enum used across consumer-facing apps. */
type AgentRole = "AGENT" | "MLO" | "BROKER";
interface TeamMember {
    role: TeamRole;
    firstName: string;
    lastName: string;
    photoUrl: string | null;
    /** Override avatar initials. When null, derived from first/last name. */
    avatarInitials?: string | null;
    phone: string | null;
    email: string | null;
    brokerage: string | null;
    brokerageLogoUrl: string | null;
    /** Per-member bio override. Falls back to catalog bio when null. */
    bio: string | null;
    nmlsNumber: string | null;
    licenseNumber: string | null;
    /** Whether to render the phone/email contact row (full + compact variants). */
    showContactRow: boolean;
}
interface TeamCopy {
    /** Long title with {firstName} / {lastName} tokens. */
    title: string;
    /** Short title for header/compact rows. No tokens. */
    shortTitle: string;
    /** Long bio with {firstName} / {lastName} tokens. */
    bio: string;
}
/** Tenant-scoped per-role copy overrides. Caller resolves for the active tenant. */
type TeamCopyOverride = Partial<Record<TeamRole, Partial<TeamCopy>>>;
type TeamRosterVariant = "full" | "compact" | "header";

/**
 * Default lead-facing copy per display role.
 * Tenant overrides merge over these via `getTeamCopy(role, override)`.
 */
declare const DEFAULT_TEAM_COPY: Record<TeamRole, TeamCopy>;
/**
 * Resolve display copy for a role, merging tenant override over defaults.
 * Pure function — no I/O. Caller passes a tenant-scoped override map.
 */
declare function getTeamCopy(role: TeamRole, override?: TeamCopyOverride): TeamCopy;
/** Map a Prisma `Agent.role` enum value to the shared `TeamRole` catalog key. */
declare function agentRoleToTeamRole(role: AgentRole): TeamRole;
/** Replace {firstName} / {lastName} tokens in a copy template. */
declare function formatCopy(template: string, firstName: string, lastName: string): string;

/**
 * Upsell copy templating: `{{monthlyPrice}}` and `{{roiCopy}}`.
 *
 * Pure and server-safe (no React, no "use client"), exported from the root
 * entry so a spoke can render the same copy in a server component, a
 * notification or a test, and used by `<RelloUpsellNudge>` for its headline,
 * body and CTA label.
 *
 * THE TOKEN-OMIT RULE (RELLO UPSELL Phase 3; ANSWERS Q-CS-8 + the platform
 * no-gates rule): prices are never typed in this package. The spoke passes
 * the values it read from Rello's pricing/ROI config. When a value is missing
 * the SENTENCE that uses it is omitted and the rest of the copy, and the
 * nudge, still render. The output never contains:
 *   - "$0" or a price with no non-zero digit (a missing price is not free),
 *   - an empty "/mo" left behind by a blank price,
 *   - a raw `{{token}}`, including tokens this package does not fill
 *     (e.g. `{{leadName}}`, which the spoke must substitute first).
 * Copy with no `{{` is never touched: the rule applies only to copy that
 * asked for a substitution.
 */
interface UpsellCopyValues {
    /**
     * Display-ready monthly price from Rello's config, e.g. "$199". Treated as
     * missing when absent, blank, not a string, or carrying no non-zero digit
     * ("$0", "0.00", "TBD").
     */
    monthlyPrice?: string | null;
    /** Per-seam ROI line from Rello's config. Missing when absent, blank or not a string. */
    roiCopy?: string | null;
}
/**
 * Render an upsell copy template. Copy with no `{{` is the caller's text and
 * is returned unchanged, byte for byte, literal or unbalanced braces included
 * ("Literal }} text" stays as written). Only copy that contains `{{` is
 * templated, and only there does a sentence with a leftover brace pair get
 * omitted.
 */
declare function renderUpsellCopy(template: string, values?: UpsellCopyValues): string;

/**
 * Upsell telemetry vocabulary. Pure data, server-safe (root entry).
 *
 * ANSWERS Q-CS-5: five events per seam. The component reports `engaged`
 * (`onEngaged`), `dismissed` (`onDismiss`) and `clicked` (`onClick`); the
 * spoke's wrapper reports `shown` when it mounts the nudge; Rello's
 * trial-start / upgrade handler emits `converted`. Signal types are
 * `<spoke>.upsell.<seam>.<event>`, typed with `UpsellEvent` so the event half
 * cannot be misspelled.
 */
declare const UPSELL_EVENTS: readonly ["shown", "engaged", "dismissed", "clicked", "converted"];
type UpsellEvent = (typeof UPSELL_EVENTS)[number];
/**
 * How long the pointer (or keyboard focus) must stay on a nudge before it
 * counts as `engaged` ("hover >= 3s OR detail-panel-expand").
 */
declare const UPSELL_ENGAGED_DWELL_MS = 3000;

/**
 * Trial countdown arithmetic. Pure and server-safe (root entry), so a spoke
 * can decide in a server component whether to mount the banner at all, and
 * so the banner's thresholds are tested without a DOM.
 *
 * ANSWERS Q-CS-12: days, then hours inside the last 24 hours, then minutes
 * inside the last hour; the last 48 hours are urgent.
 */
type TrialEndsAtInput = Date | string | number | null | undefined;
type TrialTimeUnit = "days" | "hours" | "minutes";
interface TrialTimeRemaining {
    unit: TrialTimeUnit;
    /** Whole units left, rounded up (a trial with 13.2 days left shows 14). */
    value: number;
    msRemaining: number;
    /** True inside the last 48 hours. */
    isUrgent: boolean;
}
declare const TRIAL_URGENT_WINDOW_MS: number;
/** Epoch ms of the trial end, or null when the input is not a readable instant. */
declare function parseTrialEndsAt(trialEndsAt: TrialEndsAtInput): number | null;
/**
 * Time left on a trial, or null when there is no trial, the date is
 * unreadable, or the trial has ended.
 */
declare function getTrialTimeRemaining(trialEndsAt: TrialEndsAtInput, now?: number): TrialTimeRemaining | null;
/** "5 days", "1 hour", "12 minutes". */
declare function formatTrialTimeRemaining(remaining: TrialTimeRemaining): string;

/**
 * Trial-start outcome contract for `<TrialStartModal>`. Pure types,
 * server-safe (root entry).
 *
 * The modal is transport-agnostic: it never calls Rello. The spoke's
 * `onConfirm` calls Rello's `POST /api/v1/billing/trial-start` and maps the
 * response to one of these:
 *
 *   2xx                     → { status: "started", trialEndsAt }
 *   409 (one trial per tenant lifetime) → { status: "already-used", trialEndsAt: <existing end> }
 *   a known refusal         → { status: "error", message? }   (or reject / throw)
 *   an outcome nobody knows → { status: "unknown", message? }  (v2.39.0)
 *
 * "unknown" is for a request that may or may not have started the trial: the
 * response was lost or timed out, a gateway 5xx, or Rello said it could not
 * tell. The modal says "We couldn't confirm whether your trial started." and
 * offers "Check my plan", which calls `onConfirm` again: the spoke should read
 * the tenant's plan FIRST on that call and post a new start only when the plan
 * says the tenant is definitely not entitled (the platform's send rule: after
 * an unknown outcome, read the provider's record before any retry).
 *
 * A rejected or thrown `onConfirm`, or a value that is none of the four, is
 * shown as the error state with a retry. It is never shown as a success.
 */
type TrialStartEndsAt = Date | string | number | null | undefined;
interface TrialStartStarted {
    status: "started";
    /** New trial end, when Rello returns it. Missing/unreadable → the date sentence is omitted. */
    trialEndsAt?: TrialStartEndsAt;
}
interface TrialStartAlreadyUsed {
    status: "already-used";
    /** The EXISTING trial's end date from the 409 body. Missing/unreadable → the date sentence is omitted. */
    trialEndsAt?: TrialStartEndsAt;
}
interface TrialStartError {
    status: "error";
    /** Shown after "We couldn't start your trial." Defaults to a connection hint. */
    message?: string;
}
interface TrialStartUnknown {
    status: "unknown";
    /** Shown after "We couldn't confirm whether your trial started." Defaults to a check-your-plan hint. */
    message?: string;
}
type TrialStartResult = TrialStartStarted | TrialStartAlreadyUsed | TrialStartError | TrialStartUnknown;

/**
 * Pure pipeline stage constants.
 *
 * Kept in a dedicated file (no `"use client"` directive) so the constants
 * can be imported from RSC server components via the server-safe root
 * entry `@rello-platform/ui`. See the Option-D runtime-import fix in
 * DISCOVERED-RELLO-UI-RUNTIME-IMPORT-FAILURE-ON-RAILWAY-041726.
 */
interface PipelineData {
    cold: number;
    warming: number;
    engaged: number;
    qualified: number;
    hot: number;
}
declare const STAGES: readonly ["cold", "warming", "engaged", "qualified", "hot"];
declare const STAGE_LABELS: Record<keyof PipelineData, string>;
declare const STAGE_COLORS: Record<keyof PipelineData, string>;

/**
 * Pure slug helpers for structured addresses.
 *
 * Kept in a dedicated file (no `"use client"` directive) so the helpers
 * can be imported from RSC server components — e.g. server-side signal
 * writers that need to produce `location:` tag slugs. See the Option-D
 * runtime-import fix in DISCOVERED-RELLO-UI-RUNTIME-IMPORT-FAILURE-ON-RAILWAY-041726.
 */
/** Structured address shape returned by AddressAutocomplete on selection. */
interface StructuredAddress {
    street: string;
    city: string;
    state: string;
    zip: string;
    county?: string;
    country: string;
    formattedAddress: string;
    placeId: string;
    lat?: number;
    lng?: number;
}
/**
 * Build a `location:` tag slug from structured address parts.
 *
 * Priority:
 *   1. city + state  -> `location:salt-lake-city-ut`
 *   2. zip           -> `location:84092`
 *   3. fallback      -> slugified formattedAddress
 */
declare function buildLocationTagSlug(address: StructuredAddress): string;

/**
 * illustrationKey namespace — platform apps use canonical `AppSlug` values;
 * feature-keys are conceptual / "Coming Soon" cards with no corresponding
 * App table row (per A-030 Option D). Compile-time union keeps new drift
 * out while the registry object retains legacy aliases for runtime
 * deploy-skew tolerance.
 */
type PlatformIllustrationKey = AppSlug;
type FeatureIllustrationKey = "accountability-tracker" | "lead-capture-forms";
type IllustrationKey = PlatformIllustrationKey | FeatureIllustrationKey;

/**
 * Pure formatting and parsing rules behind the as-you-type inputs
 * (PhoneInput, DateInput, EmailInput, UrlInput, CurrencyInput, PercentInput —
 * HI-05, Home Insight spec §9).
 *
 * Root entry (server-safe): no React, no DOM. A spoke's API route can re-check
 * what a browser sent with the same rules the field used, so the two never
 * drift. Every parser answers a value or `null`; none answers NaN, and none
 * invents a default.
 */
/** Every non-digit removed. */
declare function digitsOnly(raw: string): string;
/** `(801) 555-0123`, built progressively so it can be shown while typing. */
declare function formatUsPhone(raw: string): string;
/** `+18015550123` for a complete US number; `null` for anything incomplete. */
declare function usPhoneToE164(raw: string): string | null;
/** `MM/DD/YYYY`, built progressively from up to 8 digits. */
declare function formatDateDigits(raw: string): string;
/**
 * `MM/DD/YYYY` → `YYYY-MM-DD` when it is a real calendar date (leap years
 * included); `null` when partial or impossible (13/40/2026).
 */
declare function parseUsDate(raw: string): string | null;
/** `YYYY-MM-DD` → `MM/DD/YYYY`; anything else → "" (shown as an empty field). */
declare function isoDateToUs(iso: string | null | undefined): string;
/** Lowercased and trimmed. */
declare function normalizeEmail(raw: string): string;
/**
 * Trimmed; `https://` added when the text has no scheme. An empty field stays
 * empty (never `https://` on its own).
 */
declare function normalizeUrl(raw: string): string;
/**
 * Digits and at most one decimal point, with at most `maxDecimals` digits after
 * it. A minus sign is dropped (these fields hold non-negative amounts). With
 * `maxDecimals` 0 the point itself is dropped.
 */
declare function sanitizeDecimal(raw: string, maxDecimals: number): string;
/** `$1,234.5` from a sanitized decimal string; a typed trailing point is kept. */
declare function formatCurrencyDisplay(sanitized: string): string;
/** A finite number from a sanitized decimal string, or `null` (never NaN). */
declare function parseDecimal(sanitized: string): number | null;
/**
 * Where the caret belongs after re-formatting: just after the same count of
 * significant characters (by default digits) that preceded it before. Keeps the
 * caret in place when a separator is inserted or a character is dropped.
 */
declare function caretAfterFormat(rawBefore: string, caret: number, formatted: string, isSignificant?: (c: string) => boolean): number;

/**
 * The Setup Guide's data contract (v2.48.0, PFP GATEWAY K-1622).
 *
 * Pure types and helpers. Server-safe: no React, no DOM, no env, so a spoke's API route can parse the saved
 * guide state and pick the next step with the same rules the `<SetupGuide>` component uses
 * (`@rello-platform/ui/client`).
 *
 * The pattern (all apps): PLATFORM-SETUP-GUIDE/PATTERN-SETUP-GUIDE-ALL-APPS-261130.md. The rules this file carries:
 *   R2  a step is done only when its data is saved where it lives. `done` comes from the app; nothing here sets it.
 *   R3  required steps cannot be put off: `nextSetupStep` always comes back to a required step that isn't done.
 *   unknown-is-not-absent: `done: "unknown"` (the app couldn't read it) is never counted as done.
 */
/** Read by the app from its own saved data. `"unknown"` = the app couldn't check (never treated as done or not done). */
type SetupDone = true | false | "unknown";
interface SetupGuideStep {
    /** Stable id. Also the value of `?setup-step=<id>` links. */
    id: string;
    title: string;
    /** Required steps have no "Do this later" (R3). */
    required: boolean;
    /** Where the setting lives. "Take me there" passes this to `onNavigate`. */
    href: string;
    /** `data-guide` keys of the way there, in click order, e.g. `["menu", "nav:settings", "tab:lenders"]`. */
    findPath: string[];
    /** `data-guide` key of the part of the page to fill in, e.g. `"section:lenders"`. */
    section: string;
    coach: {
        /** Where it lives, in plain words ("Lenders are in Settings, in your menu."). */
        find: string;
        /** Why it matters. Shown in the note above the section. */
        tip: string;
        /** The 1–3 things to do there. */
        todo: string[];
    };
    done: SetupDone;
    /**
     * What is still empty, when `done === false`: plain words ("your logo"), or K-1716 an item with the `data-guide` key
     * of its field. Each is a button in the card: it scrolls to the section and focuses that field (no key: the section's
     * first focusable, e.g. another site's editor frame, whose own fields this page can't reach).
     */
    missing?: Array<string | SetupGuideMissing>;
}
/** K-1716: one thing a not-done step still needs. */
interface SetupGuideMissing {
    /** Plain words, written to follow "Still needed:" ("your logo"). */
    label: string;
    /** `data-guide` key of the field to focus. Omitted: the section's first focusable element. */
    field?: string;
}
/** K-1716: a step's `missing`, as items, in order: blank and malformed entries dropped. Pure; never throws. */
declare function setupMissingItems(step: Pick<SetupGuideStep, "missing">): SetupGuideMissing[];
/** The guide's own per-user state. The app saves it (on the server, against the user) and passes it back in. */
interface SetupGuideState {
    version: 1;
    /** The person pressed "Get set up" (or opened a step). */
    started: boolean;
    /** The step on screen. `null` = not started, or finished. */
    currentStepId: string | null;
    minimized: boolean;
    /** Ids of optional steps put off with "Do this later". */
    later: string[];
    /**
     * S-32 (2703): the person closed the guide before every step was done ("Close the guide", `closeEarly`). Present only
     * as `true`; absent otherwise (never `false`), so a state saved before the field existed is unchanged. While it is set
     * the guide stays hidden (no card, no corner button) until the app's menu reopens it, which clears it.
     */
    closedEarly?: true;
}
/** The state of someone who has never opened the guide. Frozen: copy it, never mutate it. */
declare const SETUP_GUIDE_STATE_INITIAL: SetupGuideState;
/**
 * Reads a saved guide state (a jsonb column, a request body). Never throws.
 *
 * - Not an object, an array, or not `version: 1` → a fresh copy of the initial state.
 * - A field of the wrong type → that field's initial value; the other fields are kept, so one bad field does not
 *   throw away someone's place in the guide.
 * - `later` keeps only non-empty string ids (each ≤ 200 chars), de-duplicated, at most 200.
 */
declare function parseSetupGuideState(x: unknown): SetupGuideState;
/**
 * The step to show after the current one, or `null` when setup is finished.
 *
 * Looks at the steps in order, starting after `state.currentStepId` and wrapping round to it (from the first step
 * when there is no current step):
 *   1. the next step that isn't done and wasn't put off with "Do this later";
 *   2. otherwise the next required step that isn't done (a required id in `later` is bad data, so it comes back here).
 * Only `done === true` counts as done: a step the app couldn't check (`"unknown"`) is still a step to show, never a
 * finished one. `null` means every required step is done and every other step is done or put off.
 */
declare function nextSetupStep(steps: SetupGuideStep[], state: SetupGuideState): string | null;

/** What the bubble collects about where the person is. Each field is left out when it can't be read. */
interface HelpBubbleContext {
    /** `location.pathname` only: never the query string or hash. */
    pagePath?: string;
    /** `<width>x<height>` in CSS px. */
    viewport?: string;
    userAgent?: string;
}
/** One message, as the bubble hands it to the app's `send`. */
interface HelpBubbleDraft {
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
type HelpBubbleSendResult = {
    ok: true;
    ticketNumber: string;
} | {
    ok: false;
    error?: string | null;
    code?: string | null;
};
interface HelpBubbleSendOptions {
    /** Aborted when the bubble stops waiting (the timeout, or the bubble unmounting). */
    signal: AbortSignal;
}
type HelpBubbleScreenshotResult = {
    ok: true;
    key: string;
} | {
    ok: false;
    error?: string | null;
};
interface HelpBubbleCategory {
    value: string;
    label: string;
}
/** For `copy.sent`: each is `null` when it isn't known, and its part of the sentence is left out. */
interface HelpBubbleSentWords {
    /** The ticket as the app shows it (its `formatTicketNumber`, or the app's string). */
    ticket: string | null;
    email: string | null;
}
/** Every word the bubble shows. Defaults below; an app overrides any of them with `copy`. */
interface HelpBubbleCopy {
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
declare const HELP_BUBBLE_CODES: {
    /** The hub refused the message itself (400/413/422): change it and try again. */
    readonly REFUSED: "REFUSED";
    /** The app can't reach support right now (a key problem, or the hub refusing the app's key): the words stay, try later. */
    readonly UNAVAILABLE: "UNAVAILABLE";
    /** The outcome isn't known (5xx, 429, network or timeout): the safe retry, a replay that is never a second message. */
    readonly UNCONFIRMED: "UNCONFIRMED";
    /** The server refused this id for these words: the next try is a new message. */
    readonly REQUEST_ID_REUSED: "REQUEST_ID_REUSED";
    /** The screenshot was refused: sending without it is the way through. */
    readonly SCREENSHOT_REFUSED: "SCREENSHOT_REFUSED";
};
type HelpBubbleCode = (typeof HELP_BUBBLE_CODES)[keyof typeof HELP_BUBBLE_CODES];
/** How long the bubble waits for `send` (as Rello's `SEND_TIMEOUT_MS`). */
declare const HELP_BUBBLE_SEND_TIMEOUT_MS = 60000;
/**
 * The composer's own tab id (v2.59.0; the id v2.58.0 already reserved). An app passes it to `initialTab` or the tab
 * API's `selectTab` to name the composer's tab. No app tab may use it.
 */
declare const HELP_BUBBLE_COMPOSER_TAB_ID = "message";
/** Where the composer's tab sits among the app's tabs (v2.59.0 `composerTabPosition`). */
type HelpBubbleComposerTabPosition = "first" | "last";
/**
 * v2.59.0 `initialDraft`: a draft the app hands the bubble, used only when the bubble's own store holds nothing for this
 * app and person (e.g. an unsent message kept by the app's older composer, which it couldn't move into the bubble's
 * store). `clientRequestId` is that message's replay key: a send of the same words reuses it.
 */
interface HelpBubbleInitialDraft {
    text: string;
    category?: string;
    clientRequestId?: string;
    /** The screenshot signature the older composer kept with the id, if any (only the id's match rule uses it). */
    screenshot?: string;
}
/** What `onSent` gets (v2.59.0): the send the bubble just confirmed. */
interface HelpBubbleSent {
    /** The ticket number as the app's `send` answered it (before `formatTicketNumber`); `null` when it gave none. */
    ticketNumber: string | null;
    /** The confirmed message's replay key (`draft.clientRequestId`): an app can match it to its own record. */
    clientRequestId: string;
}
declare const HELP_BUBBLE_SCREENSHOT_ACCEPT: string;
declare const HELP_BUBBLE_SCREENSHOT_MAX_BYTES: number;
/**
 * Defaults. The scope's §5 words are proposals for the Rallyroo KA; the rest are Rello's Help Beacon words as they
 * are today. "Rallyroo" only ever comes from `PLATFORM_BRAND.name`.
 */
declare const HELP_BUBBLE_DEFAULT_COPY: HelpBubbleCopy;
/** The defaults with the app's overrides on top. A blank or wrong-typed override is ignored, never shown. */
declare function resolveHelpBubbleCopy(overrides?: Partial<HelpBubbleCopy> | null): HelpBubbleCopy;
/** Why this file can't be the screenshot, in words the person can act on; `null` when it can. */
declare function helpBubbleScreenshotProblem(contentType: unknown, sizeBytes: unknown, copy?: HelpBubbleCopy): string | null;
interface HelpBubbleFailure {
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
declare function helpBubbleFailure(result: unknown, copy: HelpBubbleCopy): HelpBubbleFailure;
/**
 * Something in the bottom-right corner (the Setup Guide's pill or floating card, or its phone card), measured in CSS
 * px: `fromBottom` = viewport bottom edge to its top edge; `fromRight` = viewport right edge to its left edge.
 */
interface HelpBubbleCornerOccupant {
    fromBottom: number;
    fromRight: number;
    /** Pass it on its left, not above it: the Setup Guide's open card on a computer, whose words reach the corner. */
    beside?: boolean;
}
interface HelpBubbleCornerInput {
    occupant: HelpBubbleCornerOccupant | null;
    viewportWidth: number;
    viewportHeight: number;
    /** The app's own lift (a softphone, a bottom tab bar), in px, added to the resting height. */
    bottomOffset?: number;
}
interface HelpBubbleCornerPlacement {
    /** CSS `bottom` / `right` for the launcher. */
    bottom: string;
    right: string;
    stack: "rest" | "above" | "beside" | "overlap";
}
/**
 * Where the launcher goes. An occupant that asks for it (`beside`: the guide's open card on a computer) is passed on
 * its left if that fits. Otherwise: at rest when the corner is clear, above whatever is in it (12 px clear), beside it
 * when it is too tall to clear, and only if neither fits, as high as the screen allows (`overlap`). Bad numbers count
 * as nothing there.
 */
declare function helpBubbleCornerPlacement(input: HelpBubbleCornerInput): HelpBubbleCornerPlacement;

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
/** "A", "A or B", "A, B or C". */
declare function helpOrList(names: readonly string[]): string;
/** "A", "A and B", "A, B and C". */
declare function helpAndList(names: readonly string[]): string;
declare const QUICK_ANSWER_DEFAULT_COPY: QuickAnswerCopy;
declare const PLAN_BADGE_DEFAULT_COPY: PlanBadgeCopy;
/** Typed as v3.1.0 typed it, so that a translation of its five words still compiles. */
declare const STEP_SCREENSHOT_DEFAULT_COPY: StepScreenshotCopy;
declare const VIDEO_SLOT_DEFAULT_COPY: Required<VideoSlotCopy>;
declare const GLOSSARY_TERM_DEFAULT_COPY: GlossaryTermCopy;
declare const WAS_THIS_HELPFUL_NOTE_DEFAULT_COPY: WasThisHelpfulNoteCopy;
declare const HELP_ARTICLE_DEFAULT_COPY: HelpArticleCopy;
declare const HELP_UNAVAILABLE_DEFAULT_COPY: HelpUnavailableCopy;
/**
 * Merges an app's words over the defaults, key by key. A string override counts only when it has visible text; a
 * function override only when it is a function. Anything else keeps the default, so a bad override never blanks a
 * label. The same rule as `resolveHelpBubbleCopy`.
 */
declare function resolveHelpCopy<T extends object>(defaults: T, overrides?: Partial<T> | null): T;
/** The longest "What were you looking for?" note (HelpFeedbackEvent.note, ≤ 1000 characters). */
declare const HELP_NOTE_MAX_CHARS = 1000;
/** What the app's `onNote` resolves: saved, or not saved with words the person can read. */
type HelpNoteResult = {
    ok: true;
} | {
    ok: false;
    error: string;
};
/**
 * "included": the reader has one of the article's plans. "not-included": the reader's plans are known and none is
 * the article's. "unknown": the app doesn't know the reader's plan (`null`), so nothing about it is said.
 */
type HelpPlanStatus = "included" | "not-included" | "unknown";
interface HelpPlanReading {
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
/**
 * Reads the article's plans against the reader's. Decides nothing about access (R-5, R-10): the article always shows
 * in full; this only picks the words. `allPlans` names the reader's plans (the bundle's `plans`); it defaults to the
 * article's own plans.
 */
declare function readHelpPlans(articlePlans: readonly HelpPlan[] | null | undefined, userPlanKeys: readonly string[] | null | undefined, allPlans?: readonly HelpPlan[] | null): HelpPlanReading;
/** The article's plan keys as plan entries, in the article's order; keys the plan list doesn't have are dropped. */
declare function helpArticlePlans(articlePlanKeys: readonly string[] | null | undefined, allPlans: readonly HelpPlan[] | null | undefined): HelpPlan[];
/** The anchor of step N on the full page ("On this page" links to it). */
declare function helpStepAnchorId(stepNumber: number): string;
interface HelpStepEntry {
    n: number;
    title: string;
    goTo: HelpGoTo | null;
}
/** Every step of the article's body, numbered in reading order (steps inside callouts and Q&A answers included). */
declare function collectHelpSteps(body: readonly HelpBlock[] | null | undefined): HelpStepEntry[];
/** A step's "Take me there" target, or null when it isn't a `{ path, guide }` of non-empty strings. */
declare function readHelpGoTo(goTo: unknown): HelpGoTo | null;
/** The glossary entry for a term (its name or an alias), ignoring case and outer spaces; null when there is none. */
declare function findHelpGlossaryTerm(glossary: readonly HelpGlossaryTerm[] | null | undefined, name: string): HelpGlossaryTerm | null;
/** The plain words of inline content (for labels and hand-off lines). */
declare function helpInlineText(inlines: readonly HelpInline[] | null | undefined): string;
/**
 * A link we will render: http(s), mailto, an in-app path ("/…", never "//…") or an in-page anchor ("#…"). Anything
 * else (javascript:, data:, a protocol-relative URL, a non-string) → null, and the words show without a link.
 */
declare function safeHelpHref(href: unknown): string | null;
/** "Dec 9, 2026" from an ISO time (read in UTC, so every reader sees the same day); null when it isn't a time. */
declare function formatHelpUpdated(iso: unknown): string | null;
/** A whole number of minutes ≥ 1, or null. */
declare function helpReadMinutes(n: unknown): number | null;
/** A plain email address (one @, a dot after it, no spaces), or null. */
declare function helpSupportEmail(v: unknown): string | null;
interface HelpMarkerBox {
    kind: "circle" | "box";
    n: number | null;
    /** Percent of the picture's width/height. A circle's left/top is its centre; a box's is its top-left corner. */
    left: number;
    top: number;
    width: number | null;
    height: number | null;
}
/**
 * Where a marker sits on its picture, in percent (R-7: markings sit on top of the picture, never inside it). A marker
 * the content checks would refuse (outside 0–1, a box with no size or past the edge) → null, and it is not drawn.
 */
declare function helpMarkerBox(m: HelpMarker | null | undefined): HelpMarkerBox | null;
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
/** The video's own anchor: `/dashboard/help/<slug>#video` lands on it (Growth's Watch button and still, R-111 point 4). */
declare const HELP_VIDEO_ANCHOR_ID = "video";
/** A chapter's anchor: `#video-<chapter id>`. */
declare function helpVideoChapterAnchorId(chapterId: string): string;
/** A whole number of seconds ≥ 0 as a clock: "0:42", "2:41", "1:02:05" (an hour or more). Anything else → null. */
declare function formatHelpVideoTime(seconds: unknown): string | null;
/** "2 minutes 41 seconds", "1 hour 5 seconds", "1 minute": the running time read aloud. */
declare function helpSpokenDuration(seconds: number): string;
/**
 * The running time, read from the bundle. Three outcomes, never one value for two of them (unknown is not absent):
 *   - `ok`: a whole number of seconds above 0, with its clock text;
 *   - `absent`: the bundle has no durationSeconds (a bundle from before R-111);
 *   - `invalid`: present but not a whole number above 0 (0, negative, NaN, a fraction, a string, …).
 * Only `ok` shows a time; the player never shows "0:00" for a running time.
 */
type HelpVideoDuration = {
    status: "ok";
    seconds: number;
    text: string;
} | {
    status: "absent";
} | {
    status: "invalid";
    value: unknown;
};
declare function readHelpVideoDuration(value: unknown): HelpVideoDuration;
/**
 * The phone film, read from the bundle. Absent is normal; a value that is there but not usable is told apart from it.
 * Its addresses must be whole ones: an older loader leaves them relative, and a page would ask its own host for them.
 */
type HelpVideoPhoneFilm = {
    status: "ok";
    film: HelpVideoPhone;
} | {
    status: "absent";
} | {
    status: "invalid";
};
declare function readHelpVideoPhone(value: unknown): HelpVideoPhoneFilm;
/**
 * The chapter list, read from the bundle against R-111's contract. Four outcomes, each its own value:
 *   - `ok`: one or more chapters, all keeping the contract;
 *   - `empty`: an empty list (allowed: the video has no chapters);
 *   - `absent`: no chapters field (a bundle from before R-111);
 *   - `invalid`: the list breaks the contract (not an array, a bad field, a duplicate id, a first start other than 0,
 *     a start not after the one before, a start at or past the end); the whole list is dropped, the video stays.
 * The end is checked only when the running time is known (`durationSeconds`); with no usable running time it is not.
 */
type HelpVideoChapters = {
    status: "ok";
    chapters: HelpVideoChapter[];
} | {
    status: "empty";
} | {
    status: "absent";
} | {
    status: "invalid";
    reason: string;
};
declare function readHelpVideoChapters(value: unknown, durationSeconds: number | null): HelpVideoChapters;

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
/** The shape every app's help event store accepts (R-34; PFP `HELP_EVENT_CLIENT_ID`). */
declare const HELP_CLIENT_EVENT_ID_PATTERN: RegExp;
/**
 * A new event id: `crypto.randomUUID()` (36 characters, dashes kept) where the browser has it, else 32 hex characters
 * from `crypto.getRandomValues`, else (no Web Crypto at all) the time and `Math.random` in base 36. Every branch
 * matches `HELP_CLIENT_EVENT_ID_PATTERN`. It is a once-only key for one tap, not a secret.
 */
declare function mintHelpClientEventId(): string;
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
interface WayThereCopy {
    scrollUp: string;
    scrollDown: string;
    /** The note's name for screen readers. */
    noteLabel: (title: string) => string;
    /** The name of the note's close button (an X; v2.67.0). */
    closeLabel: string;
}
declare const HELP_SEARCH_DEFAULT_COPY: HelpSearchCopy;
declare const HELP_CENTER_HOME_DEFAULT_COPY: HelpCenterHomeCopy;
declare const HELP_TAB_DEFAULT_COPY: HelpTabCopy;
/** The Setup Guide's own cue (R-19 amended: reused, never a second copy). SetupGuide and WayThere both read it here. */
declare const WAY_THERE_DEFAULT_COPY: WayThereCopy;
/** The shortest query help-content searches (counted in characters, so one emoji is one). */
declare const HELP_SEARCH_MIN_CHARS = 2;
/** Whether a query is long enough to be searched at all (help-content's "too-short" rule). */
declare function helpSearchCanRun(query: unknown): boolean;
/**
 * The query as a zero-result event records it (HelpSearchMissEvent.query): trimmed, lowercased, at most 100
 * characters. Also what makes two queries "the same" for the once-per-distinct-query rule.
 */
declare function helpSearchQueryKey(query: unknown): string;
/** Why a search returned what it did, read from help-content's result. A plain array (no reason) is "unknown". */
declare function helpSearchReason(result: unknown): "ok" | "no-match" | "too-short" | "unavailable" | "unknown";
/** A title split into plain and matched pieces, for wrapping the matched words in `<mark>`. */
declare function helpHighlight(text: unknown, terms: readonly unknown[] | null | undefined): {
    text: string;
    mark: boolean;
}[];
/** Keeps only well-formed hits (a slug and a title), at most 8. */
declare function readHelpHits(result: unknown): HelpSearchHit[];
/** The first 7 characters of a commit, or null when it isn't one. */
declare function helpSha7(commit: unknown): string | null;
/** Whole minutes from `iso` to `now` (never negative), or null when `iso` isn't a date. */
declare function helpAgeMinutes(iso: unknown, now: number): number | null;
/** "Dec 9" (UTC), as M1's "Updated Dec 9"; null when not a date. */
declare function formatHelpShortDate(iso: unknown): string | null;
/** The `n` most recently updated articles, newest first (an unreadable date sorts last). */
declare function helpRecentArticles(articles: readonly unknown[] | null | undefined, n?: number): HelpArticle[];
/**
 * "Popular this week" (R-13): the stats' slugs that are in the bundle, in their order, at most `n`. `null`, absent or
 * not a list → null (the section is left out). Never filled with anything the stats didn't name.
 */
declare function helpPopularArticles(popular: unknown, articles: readonly unknown[] | null | undefined, n?: number): HelpArticle[] | null;

/**
 * S-33 (2701) — the pure rules behind `<SplitHandle>` (client entry): the bounds of a two-column split and the clamp.
 * Server-safe: an app can clamp a remembered split (localStorage, a saved preference) before its first render.
 *
 * The value is the START column's width as a percentage of the row (0–100). `min` is the start column's smallest
 * width; `max` is 100 minus the end column's smallest width. The defaults are PathfinderPro's signature builder's
 * (35–75, step 2, reset to 58), which keep both columns readable.
 */
interface SplitBoundsInput {
    min?: number;
    max?: number;
    step?: number;
    defaultValue?: number;
}
interface SplitBounds {
    min: number;
    max: number;
    step: number;
    defaultValue: number;
}
declare const SPLIT_HANDLE_DEFAULTS: Readonly<SplitBounds>;
/**
 * Usable bounds from whatever the app passed. Never throws.
 * - A missing or non-finite value → its default. Percentages are held to 0–100.
 * - `min` above `max` → swapped.
 * - `step` ≤ 0 → the default step.
 * - `defaultValue` → held inside min–max (a missing one is 58, held the same way).
 */
declare function resolveSplitBounds(input?: SplitBoundsInput): SplitBounds;
/** `value` held inside the bounds; a non-finite value (NaN, a missing saved split) → the default. */
declare function clampSplitValue(value: unknown, input?: SplitBoundsInput): number;

export { type AgentRole, type BadgeVariant, type BadgeVariantProps, type ButtonVariantProps, DEFAULT_TEAM_COPY, type FeatureIllustrationKey, GLOSSARY_TERM_DEFAULT_COPY, type GlossaryTermCopy, HELP_ARTICLE_DEFAULT_COPY, HELP_BUBBLE_CODES, HELP_BUBBLE_COMPOSER_TAB_ID, HELP_BUBBLE_DEFAULT_COPY, HELP_BUBBLE_SCREENSHOT_ACCEPT, HELP_BUBBLE_SCREENSHOT_MAX_BYTES, HELP_BUBBLE_SEND_TIMEOUT_MS, HELP_CENTER_HOME_DEFAULT_COPY, HELP_CLIENT_EVENT_ID_PATTERN, HELP_NOTE_MAX_CHARS, HELP_SEARCH_DEFAULT_COPY, HELP_SEARCH_MIN_CHARS, HELP_TAB_DEFAULT_COPY, HELP_UNAVAILABLE_DEFAULT_COPY, HELP_VIDEO_ANCHOR_ID, type HelpArticleCopy, type HelpBubbleCategory, type HelpBubbleCode, type HelpBubbleComposerTabPosition, type HelpBubbleContext, type HelpBubbleCopy, type HelpBubbleCornerInput, type HelpBubbleCornerOccupant, type HelpBubbleCornerPlacement, type HelpBubbleDraft, type HelpBubbleFailure, type HelpBubbleInitialDraft, type HelpBubbleScreenshotResult, type HelpBubbleSendOptions, type HelpBubbleSendResult, type HelpBubbleSent, type HelpBubbleSentWords, type HelpCenterHomeCopy, type HelpEventMeta, type HelpGoToStep, type HelpMarkerBox, type HelpNoteResult, type HelpPlanReading, type HelpPlanStatus, type HelpReadyVideo, type HelpSearchCopy, type HelpSlotVideo, type HelpStepEntry, type HelpTabCopy, type HelpUnavailableCopy, type HelpVideoChapter, type HelpVideoChapters, type HelpVideoDuration, type HelpVideoPhone, type HelpVideoPhoneFilm, type IllustrationKey, PLAN_BADGE_DEFAULT_COPY, type PipelineData, type PlanBadgeCopy, type PlatformIllustrationKey, QUICK_ANSWER_DEFAULT_COPY, type QuickAnswerCopy, SETUP_GUIDE_STATE_INITIAL, SPLIT_HANDLE_DEFAULTS, STAGES, STAGE_COLORS, STAGE_LABELS, STEP_SCREENSHOT_DEFAULT_COPY, type SetupDone, type SetupGuideMissing, type SetupGuideState, type SetupGuideStep, type SplitBounds, type SplitBoundsInput, type StepScreenshotCopy, type StructuredAddress, TRIAL_URGENT_WINDOW_MS, type TeamCopy, type TeamCopyOverride, type TeamMember, type TeamRole, type TeamRosterVariant, type TrialEndsAtInput, type TrialStartAlreadyUsed, type TrialStartEndsAt, type TrialStartError, type TrialStartResult, type TrialStartStarted, type TrialStartUnknown, type TrialTimeRemaining, type TrialTimeUnit, UPSELL_ENGAGED_DWELL_MS, UPSELL_EVENTS, type UpsellCopyValues, type UpsellEvent, VIDEO_SLOT_DEFAULT_COPY, type VideoSlotCopy, WAS_THIS_HELPFUL_NOTE_DEFAULT_COPY, WAY_THERE_DEFAULT_COPY, type WasThisHelpfulNoteCopy, type WayThereCopy, agentRoleToTeamRole, alphaTint, badgeVariants, buildLocationTagSlug, buttonVariants, caretAfterFormat, clampSplitValue, cn, collectHelpSteps, digitsOnly, findHelpGlossaryTerm, formatCopy, formatCurrencyDisplay, formatDateDigits, formatHelpShortDate, formatHelpUpdated, formatHelpVideoTime, formatTrialTimeRemaining, formatUsPhone, getTeamCopy, getTrialTimeRemaining, helpAgeMinutes, helpAndList, helpArticlePlans, helpBubbleCornerPlacement, helpBubbleFailure, helpBubbleScreenshotProblem, helpHighlight, helpInlineText, helpMarkerBox, helpOrList, helpPopularArticles, helpReadMinutes, helpRecentArticles, helpSearchCanRun, helpSearchQueryKey, helpSearchReason, helpSha7, helpSpokenDuration, helpStepAnchorId, helpSupportEmail, helpVideoChapterAnchorId, hexAlphaToPercent, isoDateToUs, mintHelpClientEventId, nextSetupStep, normalizeEmail, normalizeUrl, parseDecimal, parseSetupGuideState, parseTrialEndsAt, parseUsDate, readHelpGoTo, readHelpHits, readHelpPlans, readHelpVideoChapters, readHelpVideoDuration, readHelpVideoPhone, renderUpsellCopy, resolveHelpBubbleCopy, resolveHelpCopy, resolveSplitBounds, safeHelpHref, sanitizeDecimal, setupMissingItems, usPhoneToE164 };
