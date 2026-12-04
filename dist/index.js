// src/lib/cn.ts
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// src/lib/alpha-tint.ts
function hexAlphaToPercent(byte) {
  if (!Number.isFinite(byte)) return 0;
  const clamped = Math.min(255, Math.max(0, byte));
  return clamped / 255 * 100;
}
function alphaTint(color, percent) {
  const pct2 = Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;
  const rounded = Math.round(pct2 * 1e4) / 1e4;
  return `color-mix(in srgb, ${color} ${rounded}%, transparent)`;
}

// src/components/button/variants.ts
import { cva } from "class-variance-authority";
var buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        primary: "bg-[var(--brand-primary)] text-white hover:opacity-90",
        secondary: "bg-[var(--neutral-100)] text-[var(--neutral-700)] hover:bg-[var(--neutral-200)]",
        accent: "bg-[var(--brand-accent)] text-white hover:opacity-90",
        ghost: "bg-transparent text-[var(--neutral-500)] hover:bg-[var(--neutral-100)] hover:text-[var(--neutral-700)]",
        danger: "bg-[var(--error)] text-white hover:opacity-90",
        outline: "border border-[var(--neutral-200)] bg-white text-[var(--neutral-700)] hover:bg-[var(--neutral-50)]",
        link: "text-[var(--brand-primary)] underline-offset-4 hover:underline"
      },
      size: {
        xs: "h-7 px-2 text-xs gap-1",
        sm: "h-8 px-3 text-xs gap-1.5",
        md: "h-9 px-4 text-sm gap-2",
        lg: "h-10 px-5 text-base gap-2",
        xl: "h-12 px-6 text-base gap-2.5",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10"
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "md"
    }
  }
);

// src/components/badge/variants.ts
import { cva as cva2 } from "class-variance-authority";
var badgeVariants = cva2(
  "inline-flex items-center gap-1 font-medium rounded-full whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-[var(--neutral-100)] text-[var(--neutral-600)]",
        primary: "bg-[var(--brand-primary-light)] text-[var(--brand-primary)]",
        accent: "bg-[var(--brand-accent-light)] text-[var(--brand-accent)]",
        success: "bg-[var(--success-light)] text-[var(--success)]",
        warning: "bg-[var(--warning-light)] text-[var(--warning)]",
        error: "bg-[var(--error-light)] text-[var(--error)]",
        info: "bg-[var(--info-light)] text-[var(--info)]",
        hot: "bg-[var(--hot-light)] text-[var(--hot)]",
        qualified: "bg-[var(--qualified-light)] text-[var(--qualified)]",
        engaged: "bg-[var(--engaged-light)] text-[var(--engaged)]",
        warming: "bg-[var(--warming-light)] text-[var(--warming)]",
        cold: "bg-[var(--cold-light)] text-[var(--cold)]",
        // Pipeline stage variants
        LEAD: "bg-[#EFF6FF] text-[#3B82F6]",
        NURTURING: "bg-[#FFFBEB] text-[#F59E0B]",
        APPLICATION: "bg-[#F5F3FF] text-[#8B5CF6]",
        PROCESSING: "bg-[#EEF2FF] text-[#6366F1]",
        CLOSED_WON: "bg-[#ECFDF5] text-[#10B981]",
        CLOSED_LOST: "bg-[#F9FAFB] text-[#6B7280]"
      },
      size: {
        xs: "px-1.5 py-0.5 text-[10px]",
        sm: "px-2 py-0.5 text-xs",
        md: "px-2.5 py-1 text-xs",
        lg: "px-3 py-1 text-sm"
      }
    },
    defaultVariants: { variant: "default", size: "md" }
  }
);

// src/components/lead-team/catalog.ts
var DEFAULT_TEAM_COPY = {
  LOAN_OFFICER: {
    title: "{firstName}, your loan officer",
    shortTitle: "Your loan officer",
    bio: "{firstName} specializes in helping people just like you get mortgage-ready. When it\u2019s time to pull the trigger on pre-approval, {firstName} will make the process painless."
  },
  REAL_ESTATE_AGENT: {
    title: "{firstName}, your amazing real estate agent",
    shortTitle: "Your real estate agent",
    bio: "{firstName} will be with you from day one \u2014 helping you explore neighborhoods, understand the market, and find the perfect home when you\u2019re ready."
  },
  MANAGING_BROKER: {
    title: "{firstName}, your managing broker",
    shortTitle: "Your managing broker",
    bio: "{firstName} oversees your team and is here to make sure your home-buying experience runs smoothly from start to finish."
  },
  SMART_ASSISTANT: {
    title: "Milo, your smart assistant",
    shortTitle: "Smart assistant",
    bio: "He\u2019s small, blue, and weirdly passionate about helping you get into a home. Milo never sleeps, never forgets, and somehow makes budgeting feel less painful. We\u2019d promote him but he\u2019s already running the place."
  }
};
function getTeamCopy(role, override) {
  const def = DEFAULT_TEAM_COPY[role];
  const o = override?.[role];
  if (!o) return def;
  return {
    title: o.title ?? def.title,
    shortTitle: o.shortTitle ?? def.shortTitle,
    bio: o.bio ?? def.bio
  };
}
var AGENT_ROLE_TO_TEAM_ROLE = {
  AGENT: "REAL_ESTATE_AGENT",
  MLO: "LOAN_OFFICER",
  BROKER: "MANAGING_BROKER"
};
function agentRoleToTeamRole(role) {
  return AGENT_ROLE_TO_TEAM_ROLE[role];
}
function formatCopy(template, firstName, lastName) {
  return template.replace(/\{firstName\}/g, firstName).replace(/\{lastName\}/g, lastName);
}

// src/components/rello-upsell-nudge/copy.ts
var TOKEN = /\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g;
function usableValue(name, values) {
  const raw = name === "monthlyPrice" ? values.monthlyPrice : name === "roiCopy" ? values.roiCopy : void 0;
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  if (name === "monthlyPrice" && !/[1-9]/.test(trimmed)) return null;
  return trimmed;
}
function splitSentences(template) {
  const pieces = [];
  const re = /([\s\S]*?)(?:([.!?\u2026]+["\u201D\u2019')\]]*)(\s+|$)|(\n\s*)|$)/g;
  let match;
  while ((match = re.exec(template)) !== null) {
    const [whole, body = "", stop = "", stopSep = "", lineSep = ""] = match;
    if (whole === "") break;
    pieces.push({ text: body + stop, sep: stop ? stopSep : lineSep });
    if (re.lastIndex >= template.length) break;
  }
  return pieces;
}
function newlineCount(s) {
  return (s.match(/\n/g) ?? []).length;
}
function renderUpsellCopy(template, values = {}) {
  if (typeof template !== "string") return "";
  if (!template.includes("{{")) return template;
  const pieces = splitSentences(template);
  const kept = [];
  let pendingSep = "";
  for (const piece of pieces) {
    let missing = false;
    const rendered = piece.text.replace(TOKEN, (_match, name) => {
      const value = usableValue(name, values);
      if (value === null) {
        missing = true;
        return "";
      }
      return value;
    });
    const leftover = missing ? false : /\{\{|\}\}/.test(rendered);
    if (missing || leftover) {
      if (kept.length > 0 && newlineCount(piece.sep) > newlineCount(pendingSep)) pendingSep = piece.sep;
      continue;
    }
    if (kept.length > 0) kept[kept.length - 1].sep = pendingSep;
    kept.push({ text: rendered, sep: piece.sep });
    pendingSep = piece.sep;
  }
  return kept.map((p, i) => i < kept.length - 1 ? p.text + p.sep : p.text).join("").trim();
}

// src/components/rello-upsell-nudge/events.ts
var UPSELL_EVENTS = ["shown", "engaged", "dismissed", "clicked", "converted"];
var UPSELL_ENGAGED_DWELL_MS = 3e3;

// src/components/trial-countdown-banner/remaining.ts
var MINUTE_MS = 6e4;
var HOUR_MS = 60 * MINUTE_MS;
var DAY_MS = 24 * HOUR_MS;
var TRIAL_URGENT_WINDOW_MS = 48 * HOUR_MS;
function parseTrialEndsAt(trialEndsAt) {
  let ms;
  if (trialEndsAt instanceof Date) ms = trialEndsAt.getTime();
  else if (typeof trialEndsAt === "number") ms = trialEndsAt;
  else if (typeof trialEndsAt === "string" && trialEndsAt.trim() !== "") ms = Date.parse(trialEndsAt);
  else return null;
  return Number.isFinite(ms) ? ms : null;
}
function getTrialTimeRemaining(trialEndsAt, now = Date.now()) {
  const end = parseTrialEndsAt(trialEndsAt);
  if (end === null || !Number.isFinite(now)) return null;
  const msRemaining = end - now;
  if (msRemaining <= 0) return null;
  const isUrgent = msRemaining <= TRIAL_URGENT_WINDOW_MS;
  if (msRemaining >= DAY_MS) return { unit: "days", value: Math.ceil(msRemaining / DAY_MS), msRemaining, isUrgent };
  if (msRemaining >= HOUR_MS) return { unit: "hours", value: Math.ceil(msRemaining / HOUR_MS), msRemaining, isUrgent };
  return { unit: "minutes", value: Math.ceil(msRemaining / MINUTE_MS), msRemaining, isUrgent };
}
var UNIT_SINGULAR = { days: "day", hours: "hour", minutes: "minute" };
function formatTrialTimeRemaining(remaining) {
  return `${remaining.value} ${remaining.value === 1 ? UNIT_SINGULAR[remaining.unit] : remaining.unit}`;
}

// src/components/pipeline-thermometer/stages.ts
var STAGES = ["cold", "warming", "engaged", "qualified", "hot"];
var STAGE_LABELS = {
  cold: "Cold",
  warming: "Warming",
  engaged: "Engaged",
  qualified: "Qualified",
  hot: "Hot"
};
var STAGE_COLORS = {
  cold: "var(--cold)",
  warming: "var(--warming)",
  engaged: "var(--engaged)",
  qualified: "var(--qualified)",
  hot: "var(--hot)"
};

// src/components/address-autocomplete/slug.ts
function slugify(text) {
  return text.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}
function buildLocationTagSlug(address) {
  if (address.city && address.state) {
    return `location:${slugify(address.city)}-${address.state.toLowerCase()}`;
  }
  if (address.zip) {
    return `location:${address.zip}`;
  }
  return `location:${slugify(address.formattedAddress)}`;
}

// src/lib/formatted-input.ts
function digitsOnly(raw) {
  return raw.replace(/\D/g, "");
}
function usNationalDigits(raw) {
  let d = digitsOnly(raw);
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
  return d.slice(0, 10);
}
function formatUsPhone(raw) {
  const d = usNationalDigits(raw);
  if (d.length === 0) return "";
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}
function usPhoneToE164(raw) {
  const d = usNationalDigits(raw);
  return d.length === 10 ? `+1${d}` : null;
}
function formatDateDigits(raw) {
  const d = digitsOnly(raw).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}
function parseUsDate(raw) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
  if (!m) return null;
  const month = Number(m[1]);
  const day = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || year < 1) return null;
  const leap = year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  if (day > days) return null;
  return `${m[3]}-${m[1]}-${m[2]}`;
}
function isoDateToUs(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  return m ? `${m[2]}/${m[3]}/${m[1]}` : "";
}
function normalizeEmail(raw) {
  return raw.trim().toLowerCase();
}
function normalizeUrl(raw) {
  const t = raw.trim();
  if (t === "") return "";
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(t) ? t : `https://${t}`;
}
function sanitizeDecimal(raw, maxDecimals) {
  const kept = raw.replace(/[^\d.]/g, "");
  const point = kept.indexOf(".");
  if (point === -1 || maxDecimals <= 0) return kept.replace(/\./g, "");
  const whole = kept.slice(0, point);
  const frac = kept.slice(point + 1).replace(/\./g, "").slice(0, maxDecimals);
  return `${whole}.${frac}`;
}
function formatCurrencyDisplay(sanitized) {
  if (sanitized === "") return "";
  const point = sanitized.indexOf(".");
  const whole = point === -1 ? sanitized : sanitized.slice(0, point);
  const rest = point === -1 ? "" : sanitized.slice(point);
  const trimmed = whole.replace(/^0+(?=\d)/, "");
  const grouped = (trimmed === "" ? "0" : trimmed).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `$${grouped}${rest}`;
}
function parseDecimal(sanitized) {
  if (!/\d/.test(sanitized)) return null;
  const n = Number(sanitized.endsWith(".") ? sanitized.slice(0, -1) : sanitized);
  return Number.isFinite(n) ? n : null;
}
function caretAfterFormat(rawBefore, caret, formatted, isSignificant = (c) => /\d/.test(c)) {
  let sig = 0;
  for (let i = 0; i < Math.min(caret, rawBefore.length); i += 1) if (isSignificant(rawBefore[i])) sig += 1;
  if (sig === 0) {
    const first = [...formatted].findIndex(isSignificant);
    return first === -1 ? formatted.length : first;
  }
  let seen = 0;
  for (let i = 0; i < formatted.length; i += 1) {
    if (isSignificant(formatted[i])) {
      seen += 1;
      if (seen === sig) return i + 1;
    }
  }
  return formatted.length;
}

// src/lib/setup-guide.ts
function setupMissingItems(step) {
  const raw = step.missing;
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const m of raw) {
    if (typeof m === "string") {
      if (m.trim() !== "") out.push({ label: m.trim() });
    } else if (m !== null && typeof m === "object" && typeof m.label === "string" && m.label.trim() !== "") {
      const field = m.field;
      out.push(typeof field === "string" && field.trim() !== "" ? { label: m.label.trim(), field } : { label: m.label.trim() });
    }
  }
  return out;
}
var SETUP_GUIDE_STATE_INITIAL = Object.freeze({
  version: 1,
  started: false,
  currentStepId: null,
  minimized: false,
  later: Object.freeze([])
});
var MAX_ID_LENGTH = 200;
var MAX_LATER = 200;
function freshInitial() {
  return { version: 1, started: false, currentStepId: null, minimized: false, later: [] };
}
function isId(v) {
  return typeof v === "string" && v.trim() !== "" && v.length <= MAX_ID_LENGTH;
}
function parseSetupGuideState(x) {
  try {
    if (x === null || typeof x !== "object" || Array.isArray(x)) return freshInitial();
    const o = x;
    if (o.version !== 1) return freshInitial();
    const later = [];
    if (Array.isArray(o.later)) {
      for (const id of o.later) {
        if (later.length >= MAX_LATER) break;
        if (isId(id) && !later.includes(id)) later.push(id);
      }
    }
    return {
      version: 1,
      started: typeof o.started === "boolean" ? o.started : false,
      currentStepId: isId(o.currentStepId) ? o.currentStepId : null,
      minimized: typeof o.minimized === "boolean" ? o.minimized : false,
      later,
      // S-32 (2703): kept only when exactly true; any other value is dropped (the key stays absent).
      ...o.closedEarly === true ? { closedEarly: true } : {}
    };
  } catch {
    return freshInitial();
  }
}
function validSetupSteps(steps) {
  if (!Array.isArray(steps)) return [];
  return steps.filter((s) => s !== null && typeof s === "object" && isId(s.id));
}
function nextSetupStep(steps, state) {
  const list = validSetupSteps(steps);
  if (list.length === 0) return null;
  const st = parseSetupGuideState(state);
  const at = st.currentStepId === null ? -1 : list.findIndex((s) => s.id === st.currentStepId);
  const ordered = [];
  for (let n = 1; n <= list.length; n++) ordered.push(list[(at + n + list.length) % list.length]);
  const notDone = (s) => s.done !== true;
  const first = ordered.find((s) => notDone(s) && !st.later.includes(s.id));
  if (first) return first.id;
  const required = ordered.find((s) => s.required === true && notDone(s));
  return required ? required.id : null;
}

// node_modules/@rello-platform/slugs/dist/index.js
var APP_SLUGS = [
  "arive",
  "rello",
  "harvest-home",
  "home-ready",
  "home-stretch",
  "home-scout",
  "market-intel",
  "newsletter-studio",
  "the-oven",
  "the-drumbeat",
  "open-house-hub",
  "pathfinder-pro",
  // prequal-pro: consumer-facing pre-qualification app (its own repo,
  // PreQual-Pro). Emits document-upload / signal traffic to Rello with
  // sourceApp "prequal-pro" / "PREQUAL_PRO". Added v0.8.0 (C-49) — it had a
  // Rello App row and emitters but was missing from this registry, which forced
  // Rello's document-upload receiver to hand-roll a bridge for it (A-107).
  "prequal-pro"
];
var ENGINE_SLUGS = [
  "milo-engine",
  "content-engine",
  "property-engine",
  "journey-engine",
  "report-engine",
  "drumbeat-video-engine",
  "tracking-engine"
];
var PLATFORM_SLUGS = [...APP_SLUGS, ...ENGINE_SLUGS];
var CANONICAL_SET = new Set(PLATFORM_SLUGS);
var FEATURE_SLUGS = [
  "pfp-rates",
  "pfp-full",
  "check-your-rate",
  "refi-radar",
  "pfp-signature"
];
var FEATURE_SET = new Set(FEATURE_SLUGS);
var PLATFORM_BRAND = Object.freeze({
  name: "Rallyroo",
  domain: "hellorallyroo.com",
  appUrl: "https://hellorallyroo.com",
  supportEmail: "support@hellorallyroo.com",
  logoUrl: "https://hellorallyroo.com/email/logos/rallyroo.png",
  legacyName: "Rello"
});

// src/lib/help-bubble.ts
var HELP_BUBBLE_CODES = {
  /** The hub refused the message itself (400/413/422): change it and try again. */
  REFUSED: "REFUSED",
  /** The app can't reach support right now (a key problem, or the hub refusing the app's key): the words stay, try later. */
  UNAVAILABLE: "UNAVAILABLE",
  /** The outcome isn't known (5xx, 429, network or timeout): the safe retry, a replay that is never a second message. */
  UNCONFIRMED: "UNCONFIRMED",
  /** The server refused this id for these words: the next try is a new message. */
  REQUEST_ID_REUSED: "REQUEST_ID_REUSED",
  /** The screenshot was refused: sending without it is the way through. */
  SCREENSHOT_REFUSED: "SCREENSHOT_REFUSED"
};
var HELP_BUBBLE_SEND_TIMEOUT_MS = 6e4;
var HELP_BUBBLE_COMPOSER_TAB_ID = "message";
var SCREENSHOT_TYPES = ["image/png", "image/jpeg", "image/webp"];
var HELP_BUBBLE_SCREENSHOT_ACCEPT = SCREENSHOT_TYPES.join(",");
var HELP_BUBBLE_SCREENSHOT_MAX_BYTES = 5 * 1024 * 1024;
var SUPPORT = `${PLATFORM_BRAND.name} Support`;
var filled = (v) => typeof v === "string" && v.trim() !== "";
var HELP_BUBBLE_DEFAULT_COPY = Object.freeze({
  launcherLabel: "Open help and support",
  launcherLabelUnread: (count) => `Open help and support, ${count} unread`,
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
  sending: "Sending\u2026",
  sendingStatus: "Sending your message\u2026",
  sent: ({ ticket, email }) => [
    "We got your message.",
    filled(ticket) ? `Your ticket number is #${ticket.trim()}.` : null,
    filled(email) ? `${SUPPORT} will answer you at ${email.trim()}.` : `${SUPPORT} will answer you by email.`
  ].filter(Boolean).join(" "),
  empty: "Type a message first.",
  retry: "Try again",
  unconfirmed: "We couldn't confirm your message was sent. Check your connection, then try again. It won't be sent twice.",
  refused: "This message couldn't be sent. Shorten or change it, then try again.",
  unavailable: "Support can't be reached right now. Your message is saved here; try again in a minute.",
  screenshotAdd: "Add a screenshot (optional)",
  screenshotRemove: "Remove screenshot",
  screenshotAlt: "Screenshot to attach",
  screenshotFileLabel: "Screenshot file",
  screenshotUploading: "Uploading the screenshot\u2026",
  screenshotFailed: "The screenshot didn't upload. Try again, or send your message without it.",
  sendWithoutScreenshot: "Send without the screenshot",
  screenshotWrongType: "The screenshot must be a PNG, JPEG or WebP image.",
  screenshotEmpty: "The screenshot file is empty.",
  screenshotTooLarge: "The screenshot must be 5 MB or smaller."
});
function resolveHelpBubbleCopy(overrides) {
  if (!overrides || typeof overrides !== "object") return HELP_BUBBLE_DEFAULT_COPY;
  const out = { ...HELP_BUBBLE_DEFAULT_COPY };
  for (const key of Object.keys(HELP_BUBBLE_DEFAULT_COPY)) {
    const value = overrides[key];
    const fallback = HELP_BUBBLE_DEFAULT_COPY[key];
    if (typeof fallback === "function" ? typeof value === "function" : filled(value)) out[key] = value;
  }
  return out;
}
function helpBubbleScreenshotProblem(contentType, sizeBytes, copy = HELP_BUBBLE_DEFAULT_COPY) {
  if (typeof contentType !== "string" || !SCREENSHOT_TYPES.includes(contentType)) return copy.screenshotWrongType;
  if (typeof sizeBytes !== "number" || !Number.isInteger(sizeBytes) || sizeBytes <= 0) return copy.screenshotEmpty;
  if (sizeBytes > HELP_BUBBLE_SCREENSHOT_MAX_BYTES) return copy.screenshotTooLarge;
  return null;
}
function helpBubbleFailure(result, copy) {
  const unconfirmed = { message: copy.unconfirmed, clearIntent: false, screenshotFailed: false };
  if (!result || typeof result !== "object" || result.ok !== false) return unconfirmed;
  const { error, code } = result;
  const byCode = code === HELP_BUBBLE_CODES.REFUSED ? copy.refused : code === HELP_BUBBLE_CODES.UNAVAILABLE ? copy.unavailable : copy.unconfirmed;
  return {
    message: filled(error) ? error.trim() : byCode,
    clearIntent: code === HELP_BUBBLE_CODES.REQUEST_ID_REUSED,
    screenshotFailed: code === HELP_BUBBLE_CODES.SCREENSHOT_REFUSED
  };
}
var HELP_BUBBLE_CORNER_MARGIN = 16;
var HELP_BUBBLE_CORNER_GAP = 12;
var HELP_BUBBLE_LAUNCHER_SIZE = 56;
var finitePositive = (n) => typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0;
function helpBubbleCornerPlacement(input) {
  const M = HELP_BUBBLE_CORNER_MARGIN;
  const G = HELP_BUBBLE_CORNER_GAP;
  const S = HELP_BUBBLE_LAUNCHER_SIZE;
  const lift = M + finitePositive(input.bottomOffset);
  const rest = {
    bottom: `calc(env(safe-area-inset-bottom, 0px) + ${lift}px)`,
    right: `max(${M}px, calc(env(safe-area-inset-right, 0px) + ${M}px))`
  };
  const o = input.occupant;
  const fromBottom = finitePositive(o?.fromBottom);
  const fromRight = finitePositive(o?.fromRight);
  if (!o || fromBottom === 0) return { ...rest, stack: "rest" };
  const vh = finitePositive(input.viewportHeight);
  const vw = finitePositive(input.viewportWidth);
  const above = fromBottom + G;
  if (lift >= above) return { ...rest, stack: "rest" };
  if (vh === 0 || above + S + M <= vh) return { bottom: `${above}px`, right: rest.right, stack: "above" };
  const beside = fromRight + G;
  if (fromRight > 0 && beside + S + M <= vw) return { bottom: rest.bottom, right: `${beside}px`, stack: "beside" };
  return { bottom: `${Math.max(lift, vh - S - M)}px`, right: rest.right, stack: "overlap" };
}

// src/lib/split-handle.ts
var SPLIT_HANDLE_DEFAULTS = Object.freeze({ min: 35, max: 75, step: 2, defaultValue: 58 });
var finite = (v) => typeof v === "number" && Number.isFinite(v);
var pct = (v) => Math.min(100, Math.max(0, v));
function resolveSplitBounds(input = {}) {
  let min = pct(finite(input.min) ? input.min : SPLIT_HANDLE_DEFAULTS.min);
  let max = pct(finite(input.max) ? input.max : SPLIT_HANDLE_DEFAULTS.max);
  if (min > max) [min, max] = [max, min];
  const step = finite(input.step) && input.step > 0 ? input.step : SPLIT_HANDLE_DEFAULTS.step;
  const wanted = finite(input.defaultValue) ? input.defaultValue : SPLIT_HANDLE_DEFAULTS.defaultValue;
  return { min, max, step, defaultValue: Math.min(max, Math.max(min, wanted)) };
}
function clampSplitValue(value, input = {}) {
  const b = resolveSplitBounds(input);
  if (!finite(value)) return b.defaultValue;
  return Math.min(b.max, Math.max(b.min, value));
}
export {
  DEFAULT_TEAM_COPY,
  HELP_BUBBLE_CODES,
  HELP_BUBBLE_COMPOSER_TAB_ID,
  HELP_BUBBLE_DEFAULT_COPY,
  HELP_BUBBLE_SCREENSHOT_ACCEPT,
  HELP_BUBBLE_SCREENSHOT_MAX_BYTES,
  HELP_BUBBLE_SEND_TIMEOUT_MS,
  SETUP_GUIDE_STATE_INITIAL,
  SPLIT_HANDLE_DEFAULTS,
  STAGES,
  STAGE_COLORS,
  STAGE_LABELS,
  TRIAL_URGENT_WINDOW_MS,
  UPSELL_ENGAGED_DWELL_MS,
  UPSELL_EVENTS,
  agentRoleToTeamRole,
  alphaTint,
  badgeVariants,
  buildLocationTagSlug,
  buttonVariants,
  caretAfterFormat,
  clampSplitValue,
  cn,
  digitsOnly,
  formatCopy,
  formatCurrencyDisplay,
  formatDateDigits,
  formatTrialTimeRemaining,
  formatUsPhone,
  getTeamCopy,
  getTrialTimeRemaining,
  helpBubbleCornerPlacement,
  helpBubbleFailure,
  helpBubbleScreenshotProblem,
  hexAlphaToPercent,
  isoDateToUs,
  nextSetupStep,
  normalizeEmail,
  normalizeUrl,
  parseDecimal,
  parseSetupGuideState,
  parseTrialEndsAt,
  parseUsDate,
  renderUpsellCopy,
  resolveHelpBubbleCopy,
  resolveSplitBounds,
  sanitizeDecimal,
  setupMissingItems,
  usPhoneToE164
};
//# sourceMappingURL=index.js.map