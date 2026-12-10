export * from "./button";
export * from "./card";
export * from "./input";
export * from "./badge";
export * from "./select";
export * from "./textarea";
export * from "./label";
export * from "./checkbox";
export * from "./switch";
export * from "./avatar";
export * from "./dialog";
export * from "./spinner";
export * from "./empty-state";
export * from "./pagination";
export * from "./table";
export * from "./progress";
export * from "./survey-step-card";
export * from "./toast";
export * from "./skeleton";
export * from "./card-illustration";

// Layout components
export * from "./app-shell";
export * from "./app-header";
export * from "./slide-panel";
export * from "./page-container";
export * from "./dashboard-shell";

// Dashboard widgets
export * from "./pipeline-thermometer";
export * from "./category-section";
export * from "./today-schedule";
export * from "./drag-hint";
export * from "./stat-card";
export * from "./segmented-progress";
export * from "./hero-action-card";
export * from "./audio-player-card";
export * from "./news-row";
export * from "./mini-kanban";
export * from "./conversion-score";
export * from "./decision-explanation-card";
export * from "./behavioral-tag";
export * from "./was-this-helpful";
export * from "./tag-selector";
export * from "./insight-card";
export * from "./address-autocomplete";

// Identity field editors
export * from "./social-links-input";
export * from "./brand-color-picker";

// Lead-facing team composition (audit DISCOVERED-HR-TEAM-COMPOSITION-MODEL-041626)
export * from "./lead-team";

// Softphone-aware dial action (DISCOVERED-PLATFORM-DIAL-BUTTON-EXTRACTION-20260507)
export * from "./dial-button";

// v2.2.0 — DRUMBEAT Wave 0 hoisted shared primitives
export * from "./error-banner";
export * from "./multi-feedback-widget";
export * from "./session-retry-banner";
export * from "./voice-corpus-input";
export * from "./wizard-shell";

// v2.4.0 — DRUMBEAT RELLO-UPSELL Phase 4 PR-1 (SPEC-DRUM-RELLO-UPSELL §Component primitive decision)
export * from "./rello-upsell-nudge";
// v2.38.0 — RELLO UPSELL Phase 3 (trial banner, trial-start modal, Upgrade nav item)
export * from "./trial-countdown-banner";
export * from "./trial-start-modal";
export * from "./upgrade-menu-item";

// v2.7.0 — ADMIN PAGE GUIDANCE Phase 1 (CardTooltipIcon + CardTooltip wrapper + Tooltip namespace)
export * from "./card-tooltip";

// v2.14.0 — PER-APP-BILLING-PANELS CR-2 (shared revenue-only billing panel; mounts billing-client getUsageSummary)
export * from "./spend-panel";

// v2.15.0 — RELLO II T4 hoist (canonical underline tab bar; 12 Rello consumers + future spokes)
export * from "./underline-tab-bar";

// v2.43.0 — PFP GATEWAY LOCK-UI (Kelly D58–D60, Platform 1417/1425, K-757): the shared locked-feature pattern.
// Every string is a prop; telemetry reuses UPSELL_EVENTS from ./rello-upsell-nudge/events.
export * from "./locked-feature-banner";
export * from "./locked-badge";
export * from "./locked-feature-dialog";
export * from "./preview-frame";
export * from "./setup-progress-card";

// v2.44.0 — RELLO GROWTH MARKETING Audience redesign (KA K371 Q4 + K388): the "⋯" cohort menu and the
// "+ Add filter" chip editors. Radix-based, Select-content surface, client entry only.
export * from "./dropdown-menu";
export * from "./popover";

// v2.47.0 — HOME INSIGHT HI-05: as-you-type inputs (each wraps Input; pure rules in the root entry).
export * from "./phone-input";
export * from "./date-input";
export * from "./email-input";
export * from "./url-input";
export * from "./currency-input";
export * from "./percent-input";

// v2.48.0 — PFP GATEWAY K-1622/K-1623: the shared Setup Guide (one welcome / setup guide for every app).
// Its types and pure helpers (SetupGuideStep, SetupGuideState, parseSetupGuideState, nextSetupStep) live in the root entry.
export * from "./setup-guide";

// D-16a — PFP GATEWAY bucket 1 (pattern rule L24): the one image upload window (preview, crop, zoom, output size).
// Client entry only; it uploads nothing — the caller stores what onConfirm hands it.
export * from "./image-crop-upload";

// S-33 (2701) — PFP GATEWAY bucket 1: the bar between a two-column builder's columns (drag, arrow keys, double-click
// reset, hidden when stacked). Its pure bounds (resolveSplitBounds, clampSplitValue) live in the root entry.
export * from "./split-handle";

// S-34 (2701) — PFP GATEWAY bucket 1: a builder's top card in the signature's look ("Load <things>" with Duplicate last,
// "<Thing> name", "+ New <thing>", the save status). Every word is a prop.
export * from "./builder-top-card";

// v2.58.0 — PFP GATEWAY 1688 (bucket 2 N-10 unit 2): the shared help bubble, moved from Rello's Help Beacon. The app
// passes `send`; the bubble sits above the Setup Guide in the corner. Its contract (HELP_BUBBLE_CODES, the words, the
// screenshot rule, the corner placement) lives in the root entry.
export * from "./help-bubble";

// v2.65.0 — HELP PAGES P-6: the help article pieces (approved M2 page / M3 panel). Data in as props (types from
// @rello-platform/help-content, import type only); they fetch nothing, read no env, decide no plan (R-5). Their words,
// plan reading and link rules (copy defaults, readHelpPlans, safeHelpHref, …) live in the root entry.
export * from "./quick-answer";
export * from "./plan-badge";
export * from "./step-screenshot";
export * from "./video-slot";
export * from "./glossary-term";
export * from "./help-article";
export * from "./help-unavailable";

// v2.66.0 — HELP PAGES P-7: the Help Center home (approved M1), the help search, the bubble's Help tab (approved M3) and
// the way there (R-19: the Setup Guide's outline, fade, note and scroll cue, shared with SetupGuide, one copy). Data in
// as props; they fetch nothing, read no env, decide no plan (R-5). Their words, the event-id minting and the search
// helpers live in the root entry.
export * from "./help-search";
export * from "./help-center-home";
export * from "./help-tab";
export * from "./way-there";
