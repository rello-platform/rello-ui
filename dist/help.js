"use client";

// src/components/help-article/HelpArticle.tsx
import * as React17 from "react";

// src/lib/help-article.ts
function helpOrList(names) {
  return joinList(names, "or");
}
function helpAndList(names) {
  return joinList(names, "and");
}
function joinList(names, word) {
  const list2 = names.filter((n) => typeof n === "string" && n.trim() !== "");
  if (list2.length <= 1) return list2[0] ?? "";
  return `${list2.slice(0, -1).join(", ")} ${word} ${list2[list2.length - 1]}`;
}
var QUICK_ANSWER_DEFAULT_COPY = {
  heading: "Quick answer",
  pathLabel: "Path"
};
var PLAN_BADGE_DEFAULT_COPY = {
  includedIn: (names) => `Included in: ${names.join(" \xB7 ")}`,
  partOf: (names) => `Part of the ${helpOrList(names)} plan.`,
  youreOn: (names) => names.length === 0 ? "" : `You're on ${helpAndList(names)}.`,
  seePlans: "See plans"
};
var STEP_SCREENSHOT_WORDS = {
  openLabel: (n) => `Open the picture for step ${n} full screen`,
  zoomHint: "Tap to enlarge",
  standIn: "Stand-in",
  dialogLabel: "Picture, full screen",
  close: "Close picture",
  wholePicture: "Whole picture",
  fullSize: "Full size",
  pictureBox: "The picture. Scroll to move around it."
};
var STEP_SCREENSHOT_DEFAULT_COPY = STEP_SCREENSHOT_WORDS;
var VIDEO_SLOT_DEFAULT_COPY = {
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
  watchInstead: "Watch the video instead"
};
var GLOSSARY_TERM_DEFAULT_COPY = {
  dialogLabel: (term) => term
};
var WAS_THIS_HELPFUL_NOTE_DEFAULT_COPY = {
  yes: "Yes",
  no: "No",
  thanksYes: "Thanks. Glad it helped.",
  thanksNo: "Thanks for telling us.",
  noteLabel: "What were you looking for?",
  notePlaceholder: "",
  send: "Send",
  sending: "Sending\u2026",
  thanksNote: "Thanks. Your note goes to the team that writes these guides.",
  sendFailed: "Your note didn't send.",
  retry: "Retry"
};
var HELP_ARTICLE_DEFAULT_COPY = {
  meta: (minutes, updated) => {
    const read = minutes === null ? "" : `${minutes}-minute read`;
    const upd = updated === null ? "" : `Updated ${updated}`;
    return [read, upd].filter(Boolean).join(" \xB7 ");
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
  calloutTroubleshooting: "Troubleshooting"
};
var HELP_UNAVAILABLE_DEFAULT_COPY = {
  message: "Help couldn't load right now.",
  retry: "Try again",
  retrying: "Trying again\u2026",
  messageUs: "Message us"
};
function resolveHelpCopy(defaults, overrides) {
  if (!overrides || typeof overrides !== "object") return defaults;
  const out = { ...defaults };
  for (const key of Object.keys(defaults)) {
    const value = overrides[key];
    const fallback = defaults[key];
    if (typeof fallback === "function") {
      if (typeof value === "function") out[key] = value;
    } else if (typeof fallback === "string") {
      if (typeof value === "string" && (fallback === "" || value.trim() !== "")) out[key] = value;
    }
  }
  return out;
}
var HELP_NOTE_MAX_CHARS = 1e3;
function isPlan(p) {
  return typeof p === "object" && p !== null && typeof p.key === "string" && p.key.trim() !== "" && typeof p.name === "string" && p.name.trim() !== "";
}
function readHelpPlans(articlePlans, userPlanKeys, allPlans) {
  const mine = Array.isArray(articlePlans) ? articlePlans.filter(isPlan) : [];
  const articlePlanNames = mine.map((p) => p.name.trim());
  if (!Array.isArray(userPlanKeys)) {
    return { status: "unknown", articlePlanNames, readerPlanNames: null, showPlanLine: false };
  }
  const keys = userPlanKeys.filter((k) => typeof k === "string" && k.trim() !== "");
  if (keys.length !== userPlanKeys.length) {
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
    showPlanLine: articlePlanNames.length > 0 && readerPlanNames !== null
  };
}
function namesFor(keys, allPlans, fallback) {
  const list2 = (Array.isArray(allPlans) ? allPlans : fallback).filter(isPlan);
  const byKey = new Map(list2.map((p) => [p.key, p.name.trim()]));
  const names = [];
  for (const k of keys) {
    const n = byKey.get(k);
    if (n === void 0) return null;
    if (!names.includes(n)) names.push(n);
  }
  return names;
}
function helpArticlePlans(articlePlanKeys, allPlans) {
  if (!Array.isArray(articlePlanKeys) || !Array.isArray(allPlans)) return [];
  const byKey = new Map(allPlans.filter(isPlan).map((p) => [p.key, p]));
  const out = [];
  for (const k of articlePlanKeys) {
    const p = typeof k === "string" ? byKey.get(k) : void 0;
    if (p && !out.includes(p)) out.push(p);
  }
  return out;
}
function helpStepAnchorId(stepNumber) {
  return `help-step-${stepNumber}`;
}
function collectHelpSteps(body) {
  const out = [];
  const walk = (blocks) => {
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
function readHelpGoTo(goTo) {
  if (typeof goTo !== "object" || goTo === null) return null;
  const { path, guide } = goTo;
  if (typeof path !== "string" || path.trim() === "" || typeof guide !== "string" || guide.trim() === "") return null;
  return { path, guide };
}
function findHelpGlossaryTerm(glossary, name) {
  if (!Array.isArray(glossary) || typeof name !== "string") return null;
  const want = name.trim().toLowerCase();
  if (want === "") return null;
  for (const g of glossary) {
    if (!g || typeof g.term !== "string" || typeof g.meaning !== "string") continue;
    if (g.term.trim().toLowerCase() === want) return g;
  }
  for (const g of glossary) {
    if (!g || typeof g.term !== "string" || typeof g.meaning !== "string" || !Array.isArray(g.aliases)) continue;
    if (g.aliases.some((a) => typeof a === "string" && a.trim().toLowerCase() === want)) return g;
  }
  return null;
}
function safeHelpHref(href) {
  if (typeof href !== "string") return null;
  const h = href.trim();
  if (h === "") return null;
  if (h.startsWith("#")) return h;
  if (h.startsWith("/")) return h.startsWith("//") || h.startsWith("/\\") ? null : h;
  if (/[\u0000-\u001f]/.test(h)) return null;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(h);
  if (!scheme) return null;
  return ["http", "https", "mailto"].includes(scheme[1].toLowerCase()) ? h : null;
}
function formatHelpUpdated(iso) {
  if (typeof iso !== "string" || iso.trim() === "") return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(t));
}
function helpReadMinutes(n) {
  return typeof n === "number" && Number.isInteger(n) && n >= 1 ? n : null;
}
function helpSupportEmail(v) {
  if (typeof v !== "string") return null;
  const s = v.trim();
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(s) ? s : null;
}
var isFraction = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1;
function helpMarkerBox(m) {
  if (!m || typeof m !== "object" || !isFraction(m.x) || !isFraction(m.y)) return null;
  const n = typeof m.n === "number" && Number.isInteger(m.n) && m.n >= 1 ? m.n : null;
  const pct = (v) => Math.round(v * 1e5) / 1e3;
  if (m.kind === "circle") return { kind: "circle", n, left: pct(m.x), top: pct(m.y), width: null, height: null };
  if (m.kind === "box") {
    if (!isFraction(m.w) || !isFraction(m.h) || m.w === 0 || m.h === 0) return null;
    if (m.x + m.w > 1 + 1e-9 || m.y + m.h > 1 + 1e-9) return null;
    return { kind: "box", n, left: pct(m.x), top: pct(m.y), width: pct(m.w), height: pct(m.h) };
  }
  return null;
}
function readHelpReadyVideo(video) {
  if (!video || typeof video !== "object" || video.status !== "ready") return null;
  const ready = video;
  const src = safeHelpHref(ready.src);
  const captions = safeHelpHref(ready.captions);
  return src && captions ? { ready, src, captions } : null;
}
var HELP_VIDEO_ANCHOR_ID = "video";
function helpVideoChapterAnchorId(chapterId) {
  return `${HELP_VIDEO_ANCHOR_ID}-${chapterId}`;
}
var wholeSeconds = (v) => typeof v === "number" && Number.isInteger(v) && v >= 0;
function formatHelpVideoTime(seconds) {
  if (!wholeSeconds(seconds) || !Number.isSafeInteger(seconds)) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds % 3600 / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}
function helpSpokenDuration(seconds) {
  const n = wholeSeconds(seconds) ? seconds : 0;
  const unit = (v, one) => v === 0 ? null : `${v} ${one}${v === 1 ? "" : "s"}`;
  const parts = [unit(Math.floor(n / 3600), "hour"), unit(Math.floor(n % 3600 / 60), "minute"), unit(n % 60, "second")].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : "0 seconds";
}
function readHelpVideoDuration(value) {
  if (value === void 0) return { status: "absent" };
  const text = typeof value === "number" && value > 0 ? formatHelpVideoTime(value) : null;
  return text !== null ? { status: "ok", seconds: value, text } : { status: "invalid", value };
}
function readHelpVideoPhone(value) {
  if (value === void 0) return { status: "absent" };
  const { src, poster, width, height } = value ?? {};
  const whole = (v) => {
    const href = safeHelpHref(v);
    if (href === null || !/^https?:\/\/[^/]/i.test(href)) return null;
    try {
      new URL(href);
      return href;
    } catch {
      return null;
    }
  };
  const size2 = (v) => typeof v === "number" && Number.isFinite(v) && v > 0;
  const film = whole(src);
  const still = whole(poster);
  if (!film || !still || !size2(width) || !size2(height)) return { status: "invalid" };
  return { status: "ok", film: { src: film, poster: still, width, height } };
}
var CHAPTER_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function readHelpVideoChapters(value, durationSeconds) {
  if (value === void 0) return { status: "absent" };
  if (!Array.isArray(value)) return { status: "invalid", reason: "not a list" };
  if (value.length === 0) return { status: "empty" };
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (!c || typeof c !== "object") return { status: "invalid", reason: `chapter ${i + 1} is not an object` };
    const { id, title, startSeconds } = c;
    if (typeof id !== "string" || !CHAPTER_ID.test(id)) return { status: "invalid", reason: `chapter ${i + 1} id is not lowercase-hyphen` };
    if (seen.has(id)) return { status: "invalid", reason: `chapter id "${id}" is used twice` };
    if (typeof title !== "string" || title.trim() === "") return { status: "invalid", reason: `chapter "${id}" has no title` };
    if (!wholeSeconds(startSeconds)) return { status: "invalid", reason: `chapter "${id}" start is not a whole number of seconds` };
    if (i === 0 && startSeconds !== 0) return { status: "invalid", reason: "the first chapter does not start at 0" };
    if (i > 0 && startSeconds <= out[i - 1].startSeconds) return { status: "invalid", reason: `chapter "${id}" does not start after the one before` };
    if (durationSeconds !== null && startSeconds >= durationSeconds) return { status: "invalid", reason: `chapter "${id}" starts at or past the end` };
    seen.add(id);
    out.push({ id, title: title.trim(), startSeconds });
  }
  return { status: "ok", chapters: out };
}

// src/lib/cn.ts
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// src/components/help-article/help-styles.tsx
import * as React2 from "react";

// src/components/step-screenshot/help-picture.tsx
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var HELP_MARKER_SIZES = {
  base: { badge: 22, gap: 6, ring: 13 },
  panel: { badge: 18, gap: 4, ring: 10 }
};
var HELP_FULLSCREEN_NUMBERS_MIN_VIEWPORT = 1280;
var HELP_PICTURE_NUMBERS_ON = false;
var CHECK_AT = [
  [HELP_MARKER_SIZES.panel, 320],
  [HELP_MARKER_SIZES.panel, 348],
  [HELP_MARKER_SIZES.panel, 380],
  [HELP_MARKER_SIZES.base, 358],
  [HELP_MARKER_SIZES.base, 700],
  [HELP_MARKER_SIZES.base, 760],
  [HELP_MARKER_SIZES.base, 1e3],
  [HELP_MARKER_SIZES.base, 1400]
];
var BOX_CANDIDATES = [
  ["left", "start"],
  ["above", "start"],
  ["right", "start"],
  ["below", "start"],
  ["left", "end"],
  ["above", "end"],
  ["right", "end"],
  ["below", "end"]
];
var CIRCLE_CANDIDATES = [
  ["above", "center"],
  ["right", "center"],
  ["left", "center"],
  ["below", "center"],
  ["right", "start"],
  ["left", "start"],
  ["right", "end"],
  ["left", "end"]
];
function aspect(w, h) {
  const ok = (n) => typeof n === "number" && Number.isFinite(n) && n > 0;
  return ok(w) && ok(h) ? h / w : 0.625;
}
var clamp = (lo, v, hi) => Math.max(lo, Math.min(v, hi));
var overlapArea = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
function markerRect(m, W, H, z) {
  const x = m.left / 100 * W;
  const y = m.top / 100 * H;
  if (m.kind === "circle") return { x0: x - z.ring, y0: y - z.ring, x1: x + z.ring, y1: y + z.ring };
  return { x0: x, y0: y, x1: x + (m.width ?? 0) / 100 * W, y1: y + (m.height ?? 0) / 100 * H };
}
function along(m, axis, align, unit, S) {
  const start = axis === "x" ? m.left : m.top;
  const size2 = (axis === "x" ? m.width : m.height) ?? 0;
  const P3 = unit(start);
  if (m.kind === "circle") {
    if (align === "start") return `calc(${P3} - ${S})`;
    if (align === "end") return P3;
    return `calc(${P3} - ${S} / 2)`;
  }
  return align === "end" ? `calc(${unit(start + size2)} - ${S})` : P3;
}
function badgeCss(m, [side, align]) {
  const S = "var(--rha-mk-s, " + HELP_MARKER_SIZES.base.badge + "px)";
  const GAP = "var(--rha-mk-gap, " + HELP_MARKER_SIZES.base.gap + "px)";
  const pad = m.kind === "circle" ? "var(--rha-ring-r, " + HELP_MARKER_SIZES.base.ring + "px)" : "0px";
  const pct = (v) => `${Math.round(v * 1e3) / 1e3}%`;
  const L = pct(m.left);
  const T = pct(m.top);
  const R = pct(m.left + (m.width ?? 0));
  const B = pct(m.top + (m.height ?? 0));
  const inside = (v) => `clamp(0px, ${v}, calc(100% - ${S}))`;
  const ax = inside(along(m, "x", align, pct, S));
  const ay = inside(along(m, "y", align, pct, S));
  if (side === "left") return { x: `max(0px, calc(${L} - ${pad} - ${GAP} - ${S}))`, y: ay };
  if (side === "above") return { x: ax, y: `max(0px, calc(${T} - ${pad} - ${GAP} - ${S}))` };
  if (side === "right") return { x: `min(calc(100% - ${S}), calc(${R} + ${pad} + ${GAP}))`, y: ay };
  return { x: ax, y: `min(calc(100% - ${S}), calc(${B} + ${pad} + ${GAP}))` };
}
function badgeRect(m, [side, align], W, H, z) {
  const s = z.badge;
  const pad = m.kind === "circle" ? z.ring : 0;
  const L = m.left / 100 * W;
  const T = m.top / 100 * H;
  const R = (m.left + (m.width ?? 0)) / 100 * W;
  const B = (m.top + (m.height ?? 0)) / 100 * H;
  const alongPx = (axis) => {
    const basis = axis === "x" ? W : H;
    const p = axis === "x" ? L : T;
    const end = axis === "x" ? R : B;
    const v = m.kind === "circle" ? align === "start" ? p - s : align === "end" ? p : p - s / 2 : align === "end" ? end - s : p;
    return clamp(0, v, basis - s);
  };
  let x;
  let y;
  if (side === "left") [x, y] = [Math.max(0, L - pad - z.gap - s), alongPx("y")];
  else if (side === "above") [x, y] = [alongPx("x"), Math.max(0, T - pad - z.gap - s)];
  else if (side === "right") [x, y] = [Math.min(W - s, R + pad + z.gap), alongPx("y")];
  else [x, y] = [alongPx("x"), Math.min(H - s, B + pad + z.gap)];
  return { x0: x, y0: y, x1: x + s, y1: y + s };
}
function placeBadges(markers, ar) {
  const placed = [];
  return markers.map((m) => {
    if (m.n === null) return null;
    const candidates = m.kind === "circle" ? CIRCLE_CANDIDATES : BOX_CANDIDATES;
    let best = candidates[0];
    let bestCover = Infinity;
    for (const c of candidates) {
      let cover = 0;
      for (const [z, W] of CHECK_AT) {
        const H = W * ar;
        const r = badgeRect(m, c, W, H, z);
        for (const o of markers) cover += overlapArea(r, markerRect(o, W, H, z));
        for (const p of placed) cover += overlapArea(r, badgeRect(p.m, p.c, W, H, z));
      }
      if (cover < bestCover) [best, bestCover] = [c, cover];
      if (cover === 0) break;
    }
    placed.push({ m, c: best });
    return best;
  });
}
function usableHelpPicture(image) {
  const d = image && typeof image === "object" ? image.desktop : null;
  if (!d || typeof d !== "object") return null;
  const src = safeHelpHref(d.src);
  if (!src) return null;
  return { src, w: d.w, h: d.h };
}
function dims(n) {
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.round(n) : void 0;
}
function HelpPicture({
  image,
  phone = true,
  eager = false,
  numbers = false,
  onlyPhone = false
}) {
  const desk = usableHelpPicture(image);
  if (!desk) return null;
  const phoneSrc = (phone || onlyPhone) && image.phone && typeof image.phone === "object" ? safeHelpHref(image.phone.src) : null;
  const alt = typeof image.alt === "string" ? image.alt : "";
  if (onlyPhone && phoneSrc) {
    return /* @__PURE__ */ jsx("span", { className: "rha-iw", children: /* @__PURE__ */ jsx("img", { src: phoneSrc, alt, width: dims(image.phone?.w), height: dims(image.phone?.h), loading: eager ? "eager" : "lazy", decoding: "async" }) });
  }
  const img = /* @__PURE__ */ jsx(
    "img",
    {
      src: desk.src,
      alt,
      width: dims(desk.w),
      height: dims(desk.h),
      loading: eager ? "eager" : "lazy",
      decoding: "async"
    }
  );
  const markers = (Array.isArray(image.markers) ? image.markers.map(helpMarkerBox) : []).filter(
    (m) => m !== null
  );
  const numbered = numbers && markers.length >= 2;
  const places = numbered ? placeBadges(markers, aspect(desk.w, desk.h)) : [];
  return /* @__PURE__ */ jsxs("span", { className: "rha-iw", "data-has-phone": phoneSrc ? "" : void 0, children: [
    phoneSrc ? /* @__PURE__ */ jsxs("picture", { children: [
      /* @__PURE__ */ jsx("source", { media: "(max-width: 639.98px)", srcSet: phoneSrc, width: dims(image.phone?.w), height: dims(image.phone?.h) }),
      img
    ] }) : img,
    markers.map((m, i) => {
      const tag = m.n !== null ? String(m.n) : void 0;
      const mark = m.kind === "circle" ? /* @__PURE__ */ jsx("span", { className: "rha-ring", "aria-hidden": "true", "data-marker": tag, style: { left: `${m.left}%`, top: `${m.top}%` } }) : /* @__PURE__ */ jsx(
        "span",
        {
          className: "rha-hl",
          "aria-hidden": "true",
          "data-marker": tag,
          style: { left: `${m.left}%`, top: `${m.top}%`, width: `${m.width}%`, height: `${m.height}%` }
        }
      );
      const place = places[i];
      if (!numbered || m.n === null || !place) return /* @__PURE__ */ jsx(React.Fragment, { children: mark }, i);
      const at = badgeCss(m, place);
      return /* @__PURE__ */ jsxs(React.Fragment, { children: [
        mark,
        /* @__PURE__ */ jsx(
          "span",
          {
            className: "rha-mk",
            "aria-hidden": "true",
            "data-side": place.join("-"),
            style: { "--rha-x": at.x, "--rha-y": at.y },
            children: m.n
          }
        )
      ] }, i);
    })
  ] });
}

// src/components/help-article/help-styles.tsx
import { jsx as jsx2 } from "react/jsx-runtime";
var BRAND = "var(--brand-primary, #3B5998)";
var ON_BRAND = "var(--brand-primary-foreground, #FFFFFF)";
var TEXT = "var(--foreground, #111827)";
var MUTED = "var(--secondary-text, var(--muted-foreground, #6B7280))";
var CARD = "var(--card-background, #FFFFFF)";
var BORDER = "var(--card-border, #E5E7EB)";
var SOFT = "var(--row-background, #F9FAFB)";
var HEAD = "var(--font-heading, Montserrat), system-ui, sans-serif";
var MARK = "var(--help-marker, #E4572E)";
var MARK_BG = "var(--help-marker-badge, #FFFFFF)";
var MARK_INK = "var(--help-marker-ink, #B3401C)";
var MK = HELP_MARKER_SIZES.base;
var MK_PANEL = HELP_MARKER_SIZES.panel;
var MK_S = `var(--rha-mk-s, ${MK.badge}px)`;
var RING_D = `calc(var(--rha-ring-r, ${MK.ring}px) * 2)`;
var RING = `outline:2px solid ${BRAND};outline-offset:2px`;
var TINT_BG = "background:var(--help-tint, #EEF4FB)";
var TINT_BORDER = "border-color:var(--help-tint-border, #CFE0F5)";
var HELP_ARTICLE_CSS = `
.rha-root{container:rha/inline-size;color:${TEXT};text-align:left}
.rha-root,.rha-root *,.rha-root *::before,.rha-root *::after,.rha-lb,.rha-lb *{box-sizing:border-box}
.rha-root svg,.rha-lb svg,.rha-ic{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.rha-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0, 0, 0, 0);white-space:nowrap;border:0}
.rha-root a:focus-visible,.rha-root button:focus-visible,.rha-root summary:focus-visible,.rha-root textarea:focus-visible,.rha-lb button:focus-visible{${RING}}
.rha-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;min-width:44px;padding:0 16px;border-radius:8px;border:1px solid ${BORDER};background:${CARD};color:${TEXT};font:inherit;font-size:15px;font-weight:600;line-height:1.2;cursor:pointer;text-decoration:none;text-align:center}
.rha-btn:hover{background:${SOFT}}
.rha-btn:disabled{opacity:.55;cursor:not-allowed}
.rha-btn--primary{background:${BRAND};border-color:${BRAND};color:${ON_BRAND}}
.rha-btn--primary:hover{background:${BRAND};opacity:.92}
.rha-btn svg{font-size:18px}
/* page */
.rha-page{font-size:17px;line-height:1.65}
.rha-crumb ol{display:flex;flex-wrap:wrap;gap:0 6px;align-items:center;margin:0 0 4px;padding:0;list-style:none;font-size:14px;color:${MUTED}}
.rha-crumb li{display:inline-flex;align-items:center;gap:6px}
.rha-crumb a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;color:${BRAND};text-decoration:none}
.rha-crumb a:hover{text-decoration:underline}
.rha-crumb svg{font-size:12px}
.rha-grid{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:36px;align-items:start}
.rha-body{max-width:720px;min-width:0}
.rha-title{font:700 30px/1.2 ${HEAD};margin:4px 0 8px;text-wrap:balance;color:${TEXT}}
.rha-meta{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;font-size:14px;color:${MUTED}}
.rha-meta .rha-plan{display:contents}
/* 44 px to touch in a row as high as its words: the padding reaches over the row's edges, the focus ring stays at the words */
.rha-watch{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:12px 10px;margin:-12px -10px;border:0;background:none;color:${BRAND};font:inherit;font-weight:600;text-align:left;text-decoration:none;cursor:pointer}
.rha-watch:hover{text-decoration:underline;text-underline-offset:2px}
.rha-watch svg{font-size:18px}
.rha-root .rha-watch:focus-visible{outline-offset:-8px;border-radius:12px}
@media print{.rha-watch{display:none!important}}
.rha-plan{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center}
.rha-pill{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;line-height:1.3;border-radius:999px;padding:4px 10px;${TINT_BG};color:${BRAND}}
.rha-pill svg{font-size:13px}
.rha-planline{flex-basis:100%;display:flex;flex-wrap:wrap;align-items:center;gap:0 8px;margin:4px 0 0;font-size:15px;color:${TEXT}}
.rha-planline a{display:inline-flex;align-items:center;min-height:44px;color:${BRAND};font-weight:600;text-decoration:underline;text-underline-offset:2px}
.rha-qa{margin:20px 0;padding:16px 18px;border-radius:12px;border:1px solid;${TINT_BG};${TINT_BORDER}}
.rha-qa-h{font-weight:700;font-size:14px;line-height:1.2;margin:0 0 6px;color:${BRAND}}
.rha-qa p{margin:0}
.rha-path{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0 0;padding:0;list-style:none;font-size:14px;font-weight:600;color:${BRAND}}
.rha-path li{display:inline-flex;align-items:center;gap:6px}
.rha-path span{background:${CARD};border:1px solid;${TINT_BORDER};border-radius:6px;padding:2px 8px}
.rha-path svg{font-size:12px;color:${MUTED}}
.rha-h2{font:600 21px/1.3 ${HEAD};margin:30px 0 8px;color:${TEXT}}
.rha-body p{margin:0 0 12px}
.rha-body ul:not(.rha-related),.rha-body ol:not(.rha-steps):not(.rha-path){margin:0 0 12px;padding-left:22px}
.rha-body ul:not(.rha-related){list-style:disc}
.rha-body ol:not(.rha-steps):not(.rha-path){list-style:decimal}
.rha-body li{margin:4px 0}
.rha-body code{font-size:.9em;padding:1px 5px;border-radius:4px;background:${SOFT};border:1px solid ${BORDER}}
.rha-body a:not(.rha-btn){color:${BRAND}}
.rha-ui{font-weight:700}
.rha-callout{margin:0}
.rha-steps{list-style:none;margin:0;padding:0}
.rha-step{position:relative;padding-left:56px;margin:26px 0}
.rha-step-h{font:600 18px/1.35 ${HEAD};margin:7px 0 4px;color:${TEXT}}
.rha-stepnum{position:absolute;left:0;top:0;width:40px;height:40px;border-radius:999px;background:${BRAND};color:${ON_BRAND};font:700 18px/40px ${HEAD};text-align:center}
.rha-step p{margin:0 0 10px}
.rha-go{margin-top:10px}
.rha-shot{margin:0;position:relative}
.rha-standcap{position:absolute;top:14px;left:8px;margin:0;pointer-events:none}
.rha-shotbtn{position:relative;display:block;width:100%;padding:0;border:1px solid ${BORDER};border-radius:10px;overflow:hidden;background:${CARD};cursor:zoom-in;min-height:44px}
.rha-iw{position:relative;display:block;line-height:0}
.rha-iw img{display:block;width:100%;height:auto}
.rha-hl{position:absolute;box-sizing:border-box;border:3px solid ${MARK};border-radius:8px;box-shadow:0 0 0 4px rgba(228,87,46,.18);pointer-events:none}
.rha-ring{position:absolute;box-sizing:border-box;transform:translate(-50%,-50%);width:${RING_D};height:${RING_D};border:3px solid ${MARK};border-radius:999px;box-shadow:0 0 0 4px rgba(228,87,46,.18);pointer-events:none}
.rha-mk{position:absolute;box-sizing:border-box;left:var(--rha-x, 0px);top:var(--rha-y, 0px);width:${MK_S};height:${MK_S};border:1.5px solid ${MARK};border-radius:999px;background:${MARK_BG};color:${MARK_INK};font:600 12px/1 system-ui,sans-serif;line-height:calc(${MK_S} - 3px);text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.22);pointer-events:none}
.rha-zoomhint{display:flex;justify-content:flex-end;gap:6px;align-items:center;border-top:1px solid ${BORDER};background:${CARD};color:${MUTED};font:600 13px/1.2 system-ui,sans-serif;padding:9px 12px}
.rha-shot figcaption,.rha-figure figcaption{font-size:14px;color:${MUTED};margin-top:6px;line-height:1.45}
.rha-standin{display:inline-block;font-size:12px;font-weight:700;line-height:1.4;color:var(--help-standin-fg, #92400E);background:var(--help-standin-bg, #FEF3C7);border-radius:4px;padding:1px 6px}
.rha-iw[data-has-phone] .rha-mk,.rha-iw[data-has-phone] .rha-hl,.rha-iw[data-has-phone] .rha-ring{display:var(--rha-phone-markers, block)}
.rha-figure{margin:12px 0}
.rha-figure .rha-iw{border:1px solid ${BORDER};border-radius:10px;overflow:hidden;background:${CARD}}
.rha-video{display:flex;gap:14px;align-items:center;margin:28px 0 0;padding:16px 18px;border:1px dashed var(--neutral-400, #94A3B8);border-radius:12px;background:${SOFT}}
.rha-video>svg{font-size:40px;color:var(--neutral-400, #94A3B8)}
.rha-video b{display:block;font-size:16px}
.rha-video span{display:block;font-size:14px;color:${MUTED}}
.rha-video-ready{margin:28px 0 0}
.rha-video-ready video{display:block;width:100%;height:auto;border-radius:12px;background:#000000}
.rha-video-ready details{margin-top:8px}
.rha-video-ready summary,.rha-fold summary{cursor:pointer;min-height:44px;display:flex;align-items:center}
.rha-fold{border-top:1px solid ${BORDER}}
.rha-fold+.rha-fold{border-top:1px solid ${BORDER}}
.rha-fold:last-of-type{border-bottom:1px solid ${BORDER}}
.rha-fold summary{list-style:none;justify-content:space-between;gap:12px;min-height:56px;font:600 19px/1.3 ${HEAD}}
.rha-fold summary::-webkit-details-marker{display:none}
.rha-fold summary svg{font-size:20px;color:${MUTED};transition:transform .2s}
.rha-fold[open]>summary svg{transform:rotate(90deg)}
.rha-fold-in{padding:0 0 16px}
.rha-dl{margin:0}
.rha-dl dt{font-weight:700;margin-top:12px}
.rha-dl dd{margin:2px 0 0}
.rha-dl dd p{margin:0 0 6px}
.rha-fb{margin:30px 0 0;padding:18px;border-radius:12px;background:var(--help-soft, #F3F4F6)}
.rha-fb-h{font:600 18px/1.3 ${HEAD};margin:0 0 10px;color:${TEXT}}
.rha-related{margin:0;padding:0;list-style:none}
.rha-related li{margin:0}
.rha-related a{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;border-top:1px solid ${BORDER};color:${BRAND};text-decoration:none;font-size:16px}
.rha-related a:hover{text-decoration:underline}
.rha-rail{position:sticky;top:16px;display:flex;flex-direction:column;gap:12px;font-size:14px}
.rha-toc{padding:14px 16px;background:${CARD};border:1px solid ${BORDER};border-radius:12px}
.rha-toc-h{margin:0;font-size:13px;font-weight:700;color:var(--neutral-700, #374151)}
.rha-toc ol{margin:6px 0 0;padding-left:20px;list-style:decimal}
.rha-toc li{margin:0}
.rha-toc a{display:flex;align-items:center;min-height:44px;color:var(--neutral-700, #374151);text-decoration:none;line-height:1.3}
.rha-toc a:hover{color:${BRAND};text-decoration:underline}
.rha-status{margin:0;font-size:14px;color:${MUTED};overflow-wrap:anywhere}
.rha-status:empty{display:none}
/* feedback (WasThisHelpful with onNote, and HelpArticle's) */
.rha-fbk-row{display:flex;gap:10px;flex-wrap:wrap}
.rha-fbk-row .rha-btn[aria-pressed="true"]{border-color:${BRAND};color:${BRAND}}
.rha-fbk-label{display:block;font-size:15px;font-weight:600;margin-top:12px}
.rha-fbk-text{display:block;width:100%;min-height:96px;margin:8px 0;padding:10px 12px;border:1px solid var(--card-border, #D1D5DB);border-radius:8px;font:inherit;font-size:16px;line-height:1.5;color:${TEXT};background:${CARD};resize:vertical}
.rha-fbk-status{margin:8px 0 0;font-size:15px}
.rha-fbk-status:empty{display:none}
.rha-fbk-status[data-tone="error"]{color:var(--error, #B91C1C)}
/* glossary term */
.rha-term-wrap{position:relative;display:inline}
.rha-term{position:relative;display:inline;padding:0;margin:0;border:0;background:none;font:inherit;color:inherit;cursor:help;text-decoration:underline dotted;text-decoration-thickness:1px;text-underline-offset:3px}
.rha-term::after{content:"";position:absolute;left:50%;top:50%;width:max(100%, 44px);height:44px;transform:translate(-50%,-50%)}
.rha-pop{position:absolute;left:0;top:calc(100% + 8px);z-index:var(--z-popover, 50);display:block;width:max-content;max-width:min(300px, calc(100vw - 32px));padding:12px 14px;border:1px solid ${BORDER};border-radius:10px;background:${CARD};color:${TEXT};box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1));font-size:14px;line-height:1.5;font-weight:400;text-align:left;white-space:normal}
.rha-pop:focus{outline:none}
.rha-pop:focus-visible{${RING}}
.rha-pop b{display:block;margin-bottom:2px}
/* unavailable */
.rha-unavail{padding:20px;border:1px solid ${BORDER};border-radius:12px;background:${CARD};color:${TEXT}}
.rha-unavail p{margin:0 0 12px;font-size:16px}
.rha-unavail-row{display:flex;flex-wrap:wrap;gap:10px}
/* panel (inside the bubble, M3) */
.rha-panel{font-size:14px;line-height:1.5;padding:4px 16px 0;display:flex;flex-direction:column;min-height:100%}
.rha-bar{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;background:${CARD}}
.rha-bar button,.rha-bar a{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 4px;border:0;background:none;color:${BRAND};font:inherit;font-weight:600;font-size:13px;cursor:pointer;text-decoration:none}
.rha-bar a:only-child{margin-left:auto}
.rha-bar svg{font-size:14px}
.rha-panel .rha-title{font-size:17px;line-height:1.3;margin:2px 0 6px}
.rha-panel .rha-qa{margin:10px 0;padding:10px 12px;font-size:14px}
.rha-panel .rha-h2{font-size:15px;margin:16px 0 6px}
.rha-panel .rha-body p{margin:0 0 8px}
.rha-panel .rha-step{padding-left:0;margin:0 0 14px}
.rha-panel .rha-stepnum{position:static;display:inline-block;width:auto;height:auto;margin-right:4px;background:none;color:inherit;font:inherit}
.rha-panel .rha-stepnum::after{content:"."}
.rha-panel .rha-step-h{font-family:inherit;font-weight:700;font-size:14px;line-height:1.4;margin:0}
.rha-panel .rha-shotbtn{border-radius:8px;margin-top:6px}
.rha-panel{--rha-mk-s:${MK_PANEL.badge}px;--rha-mk-gap:${MK_PANEL.gap}px;--rha-ring-r:${MK_PANEL.ring}px}
.rha-panel .rha-mk{font-size:11px}
.rha-panel .rha-hl,.rha-panel .rha-ring{border-width:2px}
.rha-panel .rha-zoomhint{display:none}
.rha-panel .rha-fold summary{font-size:15px;min-height:48px}
.rha-panel .rha-planline{font-size:14px}
.rha-fullart{display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;margin:14px 0 12px;padding:10px 12px;border:1px solid ${BRAND};border-radius:10px;color:${BRAND};font-weight:600;text-decoration:none;text-align:center}
.rha-fullart:hover{${TINT_BG}}
.rha-still{position:sticky;bottom:0;margin:auto -16px 0;padding:10px 16px;background:${CARD};border-top:1px solid ${BORDER}}
.rha-still .rha-btn{width:100%}
/* lightbox (portalled to <body>) */
.rha-lb{position:fixed;inset:0;z-index:calc(var(--z-modal, 50) + 10);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:64px 16px 16px;background:rgba(10,15,25,.86);color:#FFFFFF}
.rha-lb-in{position:relative;max-width:min(1400px, 100%);max-height:calc(100vh - 150px);overflow:auto;background:#FFFFFF;border-radius:8px}
.rha-lb-in .rha-iw img{display:block;max-width:100%;width:auto;height:auto}
.rha-lb-cap{max-width:900px;margin:12px 0 0;font-size:15px;line-height:1.45;text-align:center;background:#0A0F19;box-shadow:0 0 0 100vmax #0A0F19;clip-path:inset(-8px -100vmax -100vmax)}
.rha-lb-x{position:absolute;top:8px;right:8px;display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;border:0;border-radius:999px;background:#FFFFFF;color:#111827;font-size:22px;cursor:pointer}
/* below 1280 px the opened picture is large and moves in its box (v3.3.0); the two controls stand above the box */
.rha-lb-size{position:absolute;top:8px;left:8px;min-height:48px;min-width:44px;padding:0 18px;border:0;border-radius:999px;background:#FFFFFF;color:#111827;font:600 15px/1.2 system-ui,sans-serif;cursor:pointer}
.rha-lb[data-enlarge] .rha-lb-in{min-height:0;max-height:calc(100vh - 150px);max-height:calc(100dvh - 150px);overscroll-behavior:contain}
.rha-lb-in:focus-visible{outline:2px solid #FFFFFF;outline-offset:2px}
.rha-lb[data-enlarge] .rha-lb-in .rha-iw img{width:100%;max-width:none}
.rha-lb[data-enlarge] .rha-lb-in[data-size="full"] .rha-iw{width:var(--rha-drawn, 1800px)}
.rha-lb[data-enlarge] .rha-lb-in[data-size="whole"] .rha-iw{width:min(calc(100vw - 32px), calc((100vh - 150px) * var(--rha-shape, 1.6)), var(--rha-file, 1800px));width:min(calc(100vw - 32px), calc((100dvh - 150px) * var(--rha-shape, 1.6)), var(--rha-file, 1800px))}
/* the end of a guide, at every width: room for a round help button that floats over the page's corner or beside a card */
.rha-page{padding-bottom:calc(88px + env(safe-area-inset-bottom, 0px))}
/* narrow: the rail stacks, the page's step numbers sit above the step (M2 phone) */
@container rha (max-width: 900px){.rha-grid{grid-template-columns:minmax(0,1fr)}.rha-rail{position:static}.rha-toc{display:none}}
@container rha (max-width: 639.98px){
 .rha-page .rha-title{font-size:25px}
 .rha-page .rha-step{padding-left:0}
 .rha-page .rha-stepnum{position:static;display:block;margin-bottom:6px}
 .rha-crumb li[aria-current]{display:none}
}
/* the phone picture (<picture> media below) has its own layout, so the desktop markers are not laid on it */
@media (max-width: 639.98px){.rha-iw[data-has-phone]{--rha-phone-markers:none}}
/* R-105c: the full-screen view's numbers only on wide screens; narrower, the outlines and rings alone */
@media (max-width: ${HELP_FULLSCREEN_NUMBERS_MIN_VIEWPORT - 0.02}px){.rha-lb .rha-mk{display:none}}
@media (prefers-reduced-motion: reduce){.rha-root *,.rha-lb *{transition:none!important}}
`;
var HELP_VIDEO_PLAYER_CSS = `
.rha-vhead{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;margin:0 0 8px;font-size:15px;line-height:1.4;color:${TEXT}}
.rha-vhead b{font-weight:700}
.rha-vtime{font-variant-numeric:tabular-nums;color:${MUTED}}
.rha-vchaps{margin:10px 0 0}
.rha-vchaps-h{margin:0 0 6px;font-size:14px;font-weight:700;color:${MUTED}}
.rha-vchaps ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.rha-vchap{box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;min-height:44px;margin:0;padding:8px 12px;border:1px solid ${BORDER};border-radius:8px;background:${CARD};color:${TEXT};font:inherit;font-size:15px;line-height:1.35;text-align:left;text-decoration:none;cursor:pointer}
.rha-vchap:hover{background:${SOFT}}
.rha-vchap:focus-visible,.rha-video-ready video:focus-visible{${RING}}
.rha-vchap-t{flex:none;min-width:3.5em;font-variant-numeric:tabular-nums;font-weight:700;color:${BRAND}}
`;
var STRIP_BG = "var(--help-strip-bg, #111827)";
var STRIP_TEXT = "var(--help-strip-text, #FFFFFF)";
var HELP_VIDEO_STRIP_CSS = `
.rha-vstage{container:rha-v/inline-size}
.rha-vstage[data-strip] video{border-radius:12px 12px 0 0}
.rha-vbar{box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 12px;border-radius:0 0 12px 12px;background:${STRIP_BG};color:${STRIP_TEXT}}
.rha-vcap{flex:1 1 100%;min-width:0;display:grid;align-items:center;min-height:6.75em;font-size:18px;line-height:1.35;text-align:left}
.rha-vstage .rha-vcap p{grid-area:1/1;min-width:0;margin:0;overflow-wrap:anywhere}
.rha-vcap .rha-vcap-room{visibility:hidden}
.rha-vcap span{display:block;white-space:pre-line}
.rha-vbtns{flex:none;display:flex;flex-wrap:wrap;gap:10px}
.rha-vbtn{min-height:44px;min-width:44px;margin:0;padding:0 14px;border:1px solid var(--help-strip-border, #6B7280);border-radius:8px;background:transparent;color:${STRIP_TEXT};font:inherit;font-size:14px;line-height:1.2;white-space:nowrap;cursor:pointer}
.rha-vbtn:hover{background:var(--help-strip-hover, #1F2937)}
.rha-vstage .rha-vbtn:focus-visible{outline:2px solid ${STRIP_TEXT};outline-offset:2px}
@container rha-v (min-width: 340px){.rha-vcap{min-height:5.4em}}
@container rha-v (min-width: 480px){.rha-vbar{padding:10px 16px}.rha-vcap{min-height:4.05em}}
@container rha-v (min-width: 700px){.rha-vbar{flex-wrap:nowrap}.rha-vcap{flex:1 1 0;font-size:20px}}
@container rha-v (min-width: 900px){.rha-vcap{font-size:22px}}
@container rha-v (min-width: 1000px){.rha-vcap{min-height:2.7em}}
.rha-vstage[data-full] .rha-vbar{border-radius:0}
.rha-vstage[data-full] video{border-radius:0;background:${STRIP_BG};object-fit:contain}
.rha-vstage[data-full] video:focus-visible{outline-offset:-2px}
.rha-vstage[data-full="stage"]{display:flex;flex-direction:column;background:${STRIP_BG}}
.rha-vstage[data-full="stage"] video{flex:1 1 0;min-height:0}
.rha-vstage[data-full="stage"] .rha-vbar{flex:none}
.rha-vbar[popover]{position:fixed;inset:auto 0 0;width:auto;height:auto;max-width:none;max-height:none;margin:0;border:0;overflow:visible}
@media (min-width: 1000px){.rha-vstage[data-full] .rha-vcap{font-size:30px}}
@media (orientation: landscape){.rha-vstage[data-full] .rha-vbar{flex-wrap:nowrap}.rha-vstage[data-full] .rha-vcap{flex:1 1 0}}
@media (orientation: landscape) and (max-height: 480px){.rha-vstage[data-full] .rha-vbar{padding-top:8px;padding-bottom:8px}.rha-vstage[data-full] .rha-vcap{min-height:2.7em;font-size:16px}}
`;
function helpVideoPhoneCss({ width, height }) {
  const room = `aspect-ratio:${width} / ${height};max-height:100vh;max-height:100svh`;
  return `
@media screen and (max-width: 639.98px){.rha-vstage[data-phone-film="by-width"] video{${room}}}
.rha-vstage[data-phone-film="on"] video{${room}}
`;
}
var HelpStyleContext = React2.createContext(false);
function HelpStyles() {
  const inside = React2.useContext(HelpStyleContext);
  if (inside) return null;
  return /* @__PURE__ */ jsx2("style", { "data-rello-help-css": "", children: HELP_ARTICLE_CSS });
}
function HelpStyleScope({ children }) {
  return /* @__PURE__ */ jsx2(HelpStyleContext.Provider, { value: true, children });
}

// src/components/help-article/help-icons.tsx
import { jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
var P = { viewBox: "0 0 24 24", "aria-hidden": true, focusable: false, className: "rha-ic" };
var ChevronRight = () => /* @__PURE__ */ jsx3("svg", { ...P, children: /* @__PURE__ */ jsx3("path", { d: "M9 6l6 6-6 6" }) });
var ChevronLeft = () => /* @__PURE__ */ jsx3("svg", { ...P, children: /* @__PURE__ */ jsx3("path", { d: "M15 6l-6 6 6 6" }) });
var ExternalIcon = () => /* @__PURE__ */ jsx3("svg", { ...P, children: /* @__PURE__ */ jsx3("path", { d: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" }) });
var ZoomIcon = () => /* @__PURE__ */ jsx3("svg", { ...P, children: /* @__PURE__ */ jsx3("path", { d: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" }) });
var CloseIcon = () => /* @__PURE__ */ jsx3("svg", { ...P, children: /* @__PURE__ */ jsx3("path", { d: "M6 6l12 12M18 6L6 18" }) });
var PlayIcon = () => /* @__PURE__ */ jsxs2("svg", { ...P, children: [
  /* @__PURE__ */ jsx3("circle", { cx: "12", cy: "12", r: "9" }),
  /* @__PURE__ */ jsx3("path", { d: "M10 8.5v7l6-3.5z" })
] });
var LinkIcon = () => /* @__PURE__ */ jsx3("svg", { ...P, children: /* @__PURE__ */ jsx3("path", { d: "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" }) });
var TagIcon = () => /* @__PURE__ */ jsxs2("svg", { ...P, children: [
  /* @__PURE__ */ jsx3("path", { d: "M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" }),
  /* @__PURE__ */ jsx3("circle", { cx: "8", cy: "8", r: "1.5" })
] });

// src/components/plan-badge/PlanBadge.tsx
import { jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
function PlanBadge({ plans, userPlanKeys, seePlansHref, allPlans, copy: copyIn, className }) {
  const copy = resolveHelpCopy(PLAN_BADGE_DEFAULT_COPY, copyIn);
  const reading = readHelpPlans(plans, userPlanKeys, allPlans);
  if (reading.articlePlanNames.length === 0) return null;
  const href = safeHelpHref(seePlansHref);
  const youreOn = reading.readerPlanNames ? copy.youreOn(reading.readerPlanNames) : "";
  return /* @__PURE__ */ jsxs3("div", { className: cn("rha-plan", className), "data-plan-status": reading.status, children: [
    /* @__PURE__ */ jsx4(HelpStyles, {}),
    /* @__PURE__ */ jsxs3("span", { className: "rha-pill", children: [
      /* @__PURE__ */ jsx4(TagIcon, {}),
      copy.includedIn(reading.articlePlanNames)
    ] }),
    reading.showPlanLine ? /* @__PURE__ */ jsxs3("p", { className: "rha-planline", children: [
      /* @__PURE__ */ jsx4("span", { children: [copy.partOf(reading.articlePlanNames), youreOn].filter((w) => w.trim() !== "").join(" ") }),
      href ? /* @__PURE__ */ jsx4("a", { href, children: copy.seePlans }) : null
    ] }) : null
  ] });
}

// src/components/quick-answer/QuickAnswer.tsx
import * as React5 from "react";

// src/components/help-article/help-heading.tsx
import { jsx as jsx5 } from "react/jsx-runtime";
function clampHeading(level) {
  const n = Number.isFinite(level) ? Math.round(level) : 2;
  return Math.min(6, Math.max(1, n));
}
function HelpHeading({ level, ...props }) {
  const Tag = `h${clampHeading(level)}`;
  return /* @__PURE__ */ jsx5(Tag, { ...props });
}

// src/components/help-article/help-inline.tsx
import * as React4 from "react";

// src/components/glossary-term/GlossaryTerm.tsx
import * as React3 from "react";
import { Fragment as Fragment2, jsx as jsx6, jsxs as jsxs4 } from "react/jsx-runtime";
var FOCUS_CANDIDATE = 'a[href],area[href],button,input,select,textarea,summary,iframe,audio[controls],video[controls],[contenteditable]:not([contenteditable="false"]),[tabindex]';
var NATIVE_CONTROL = "a[href],area[href],button,input,select,textarea,summary,iframe,audio[controls],video[controls]";
function canTakeFocus(el) {
  if (el.matches(":disabled")) return false;
  if (el.closest("[inert],[hidden]") !== null) return false;
  if (el.matches('input[type="hidden" i]')) return false;
  if (el.getAttribute("tabindex")?.trim() === "-1" && !el.matches(NATIVE_CONTROL)) return false;
  if (typeof window !== "undefined" && typeof window.getComputedStyle === "function") {
    const cs = window.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return false;
  }
  return true;
}
function pressTakesFocus(t) {
  const el = t && t.nodeType === 1 ? t : t?.parentElement ?? null;
  if (!el || typeof el.closest !== "function") return false;
  const c = el.closest(FOCUS_CANDIDATE);
  return c !== null && canTakeFocus(c);
}
function edgesAround(pop) {
  let left = 0;
  let right = document.documentElement.clientWidth || window.innerWidth;
  for (let box = pop.parentElement; box && box !== document.body; box = box.parentElement) {
    const overflow = window.getComputedStyle(box).overflowX;
    if (!overflow || overflow === "visible") continue;
    const r = box.getBoundingClientRect();
    const inside = r.left + box.clientLeft;
    left = Math.max(left, inside);
    right = Math.min(right, box.clientWidth ? inside + box.clientWidth : r.right);
  }
  return { left, right };
}
function GlossaryTerm({ term, children, copy: copyIn, className }) {
  const copy = resolveHelpCopy(GLOSSARY_TERM_DEFAULT_COPY, copyIn);
  const [open, setOpen] = React3.useState(false);
  const id = React3.useId();
  const wrapRef = React3.useRef(null);
  const buttonRef = React3.useRef(null);
  const popRef = React3.useRef(null);
  const returnTimer = React3.useRef(null);
  const pendingReturn = React3.useRef(null);
  const dropPendingReturn = React3.useCallback(() => {
    if (returnTimer.current !== null) clearTimeout(returnTimer.current);
    returnTimer.current = null;
    const p = pendingReturn.current;
    if (p) document.removeEventListener("click", p.onClick, true);
    pendingReturn.current = null;
  }, []);
  const returnIfLost = React3.useCallback(() => {
    const btn = buttonRef.current;
    if (!btn || !btn.isConnected) return;
    const active = document.activeElement;
    if (active === null || active === document.body || active === document.documentElement) btn.focus();
  }, []);
  const armReturn = React3.useCallback(() => {
    dropPendingReturn();
    const schedule = () => {
      if (returnTimer.current !== null) clearTimeout(returnTimer.current);
      returnTimer.current = setTimeout(() => {
        returnTimer.current = null;
        returnIfLost();
      }, 0);
    };
    const onClick = () => {
      const p = pendingReturn.current;
      document.removeEventListener("click", onClick, true);
      pendingReturn.current = null;
      if (p && Date.now() <= p.until) schedule();
    };
    pendingReturn.current = { until: Date.now() + 1500, onClick };
    document.addEventListener("click", onClick, true);
    schedule();
  }, [dropPendingReturn, returnIfLost]);
  React3.useEffect(() => dropPendingReturn, [dropPendingReturn]);
  const valid = !!term && typeof term.term === "string" && term.term.trim() !== "" && typeof term.meaning === "string";
  const close = React3.useCallback((returnFocus) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);
  React3.useEffect(() => {
    if (!open) return void 0;
    const pop = popRef.current;
    const fit = () => {
      if (!pop) return;
      pop.style.left = pop.style.maxWidth = pop.style.boxSizing = "";
      const edge = edgesAround(pop);
      const room = edge.right - edge.left;
      const r = pop.getBoundingClientRect();
      if (r.width > room) {
        pop.style.boxSizing = "border-box";
        pop.style.maxWidth = `${room}px`;
      }
      const margin = Math.max(0, Math.min(8, (room - r.width) / 2));
      const shift = Math.max(edge.left + margin - r.left, Math.min(0, edge.right - margin - r.right));
      if (shift) pop.style.left = `${shift}px`;
    };
    fit();
    pop?.focus();
    window.addEventListener("resize", fit);
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      close(true);
    };
    const onDown = (e) => {
      const t = e.target;
      if (t && wrapRef.current?.contains(t)) return;
      close(false);
      if (!pressTakesFocus(t)) armReturn();
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("mousedown", onDown, true);
    return () => {
      window.removeEventListener("resize", fit);
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("mousedown", onDown, true);
    };
  }, [open, close, armReturn]);
  if (!valid) {
    console.error("[rello-ui.glossary-term] term is missing its name or meaning; showing the words only", { term });
    return /* @__PURE__ */ jsx6(Fragment2, { children });
  }
  const popId = `${id}-pop`;
  return /* @__PURE__ */ jsxs4("span", { ref: wrapRef, className: cn("rha-term-wrap", className), children: [
    /* @__PURE__ */ jsx6(HelpStyles, {}),
    /* @__PURE__ */ jsx6(
      "button",
      {
        ref: buttonRef,
        type: "button",
        className: "rha-term",
        "aria-expanded": open,
        "aria-controls": open ? popId : void 0,
        onClick: () => {
          dropPendingReturn();
          if (open) close(false);
          else setOpen(true);
        },
        children: children ?? term.term
      }
    ),
    open ? /* @__PURE__ */ jsxs4(
      "span",
      {
        ref: popRef,
        id: popId,
        role: "dialog",
        "aria-label": copy.dialogLabel(term.term),
        tabIndex: -1,
        className: "rha-pop",
        children: [
          /* @__PURE__ */ jsx6("b", { children: term.term }),
          /* @__PURE__ */ jsx6("span", { children: term.meaning })
        ]
      }
    ) : null
  ] });
}

// src/components/help-article/help-inline.tsx
import { Fragment as Fragment4, jsx as jsx7, jsxs as jsxs5 } from "react/jsx-runtime";
var warnedOutside = /* @__PURE__ */ new Set();
var DEFAULT_SETTINGS = {
  glossary: [],
  articleHref: null,
  opensInNewTab: "(opens in a new tab)",
  warnOnce: (key, message, detail) => {
    if (warnedOutside.has(key) || warnedOutside.size > 500) return;
    warnedOutside.add(key);
    console.warn(message, detail);
  }
};
var HelpInlineContext = React4.createContext(DEFAULT_SETTINGS);
function HelpInlineProvider({ value, children }) {
  return /* @__PURE__ */ jsx7(HelpInlineContext.Provider, { value, children });
}
function useHelpInlineSettings() {
  return React4.useContext(HelpInlineContext);
}
function useWarnOnce() {
  const seen = React4.useRef(/* @__PURE__ */ new Set());
  return React4.useCallback((key, message, detail) => {
    if (seen.current.has(key)) return;
    seen.current.add(key);
    console.warn(message, detail);
  }, []);
}
function articleLink(settings, slug) {
  if (!settings.articleHref || typeof slug !== "string" || slug.trim() === "") return null;
  try {
    return safeHelpHref(settings.articleHref(slug));
  } catch (err) {
    console.error("[rello-ui.help-article] articleHref threw", { slug, err });
    return null;
  }
}
function HelpInlines({ nodes }) {
  const settings = useHelpInlineSettings();
  if (!Array.isArray(nodes) || nodes.length === 0) return null;
  return /* @__PURE__ */ jsx7(Fragment4, { children: nodes.map((n, i) => renderInline(n, i, settings)) });
}
function renderInline(n, key, s) {
  if (!n || typeof n !== "object") return null;
  switch (n.t) {
    case "text":
      return typeof n.v === "string" ? /* @__PURE__ */ jsx7(React4.Fragment, { children: n.v }, key) : null;
    case "code":
      return typeof n.v === "string" ? /* @__PURE__ */ jsx7("code", { children: n.v }, key) : null;
    case "ui":
      return typeof n.v === "string" ? /* @__PURE__ */ jsx7("b", { className: "rha-ui", children: n.v }, key) : null;
    case "strong":
      return /* @__PURE__ */ jsx7("strong", { children: /* @__PURE__ */ jsx7(HelpInlines, { nodes: n.c }) }, key);
    case "em":
      return /* @__PURE__ */ jsx7("em", { children: /* @__PURE__ */ jsx7(HelpInlines, { nodes: n.c }) }, key);
    case "link": {
      const href = safeHelpHref(n.href);
      if (!href) {
        s.warnOnce(`link:${String(n.href)}`, "[rello-ui.help-article] link not shown: not an allowed address", { href: n.href });
        return /* @__PURE__ */ jsx7(React4.Fragment, { children: /* @__PURE__ */ jsx7(HelpInlines, { nodes: n.c }) }, key);
      }
      return n.external ? /* @__PURE__ */ jsxs5("a", { href, target: "_blank", rel: "noopener", children: [
        /* @__PURE__ */ jsx7(HelpInlines, { nodes: n.c }),
        /* @__PURE__ */ jsx7(ExternalIcon, {}),
        /* @__PURE__ */ jsxs5("span", { className: "rha-sr", children: [
          " ",
          s.opensInNewTab
        ] })
      ] }, key) : /* @__PURE__ */ jsx7("a", { href, children: /* @__PURE__ */ jsx7(HelpInlines, { nodes: n.c }) }, key);
    }
    case "article": {
      const href = articleLink(s, n.slug);
      return href ? /* @__PURE__ */ jsx7("a", { href, children: /* @__PURE__ */ jsx7(HelpInlines, { nodes: n.c }) }, key) : /* @__PURE__ */ jsx7(React4.Fragment, { children: /* @__PURE__ */ jsx7(HelpInlines, { nodes: n.c }) }, key);
    }
    case "term": {
      const entry = findHelpGlossaryTerm(s.glossary, n.term);
      if (!entry) {
        s.warnOnce(`term:${String(n.term)}`, "[rello-ui.help-article] glossary has no such term; showing the words only", { term: n.term });
        return /* @__PURE__ */ jsx7(React4.Fragment, { children: /* @__PURE__ */ jsx7(HelpInlines, { nodes: n.c }) }, key);
      }
      return /* @__PURE__ */ jsx7(GlossaryTerm, { term: entry, copy: s.glossaryCopy, children: /* @__PURE__ */ jsx7(HelpInlines, { nodes: n.c }) }, key);
    }
    default:
      s.warnOnce(`inline:${String(n.t)}`, "[rello-ui.help-article] unknown inline kind skipped", { t: n.t });
      return null;
  }
}

// src/components/quick-answer/QuickAnswer.tsx
import { jsx as jsx8, jsxs as jsxs6 } from "react/jsx-runtime";
function QuickAnswer({ article, copy: copyIn, headingLevel = 2, className }) {
  const copy = resolveHelpCopy(QUICK_ANSWER_DEFAULT_COPY, copyIn);
  const id = React5.useId();
  const answer = Array.isArray(article?.quickAnswer) ? article.quickAnswer : [];
  const path = Array.isArray(article?.path) ? article.path.filter((p) => typeof p === "string" && p.trim() !== "") : [];
  if (answer.length === 0 && path.length === 0) return null;
  const headingId = `${id}-qa`;
  return /* @__PURE__ */ jsxs6("section", { className: cn("rha-qa", className), "aria-labelledby": headingId, children: [
    /* @__PURE__ */ jsx8(HelpStyles, {}),
    /* @__PURE__ */ jsx8(HelpHeading, { level: headingLevel, id: headingId, className: "rha-qa-h", children: copy.heading }),
    answer.length > 0 ? /* @__PURE__ */ jsx8("p", { children: /* @__PURE__ */ jsx8(HelpInlines, { nodes: answer }) }) : null,
    path.length > 0 ? /* @__PURE__ */ jsx8("ol", { className: "rha-path", "aria-label": copy.pathLabel, children: path.map((p, i) => /* @__PURE__ */ jsxs6("li", { children: [
      /* @__PURE__ */ jsx8("span", { children: p }),
      i < path.length - 1 ? /* @__PURE__ */ jsx8(ChevronRight, {}) : null
    ] }, i)) }) : null
  ] });
}

// src/components/video-slot/VideoSlot.tsx
import * as React14 from "react";

// src/components/help-article/help-blocks.tsx
import * as React9 from "react";

// src/components/step-screenshot/StepScreenshot.tsx
import * as React8 from "react";

// src/components/step-screenshot/ScreenshotLightbox.tsx
import * as React7 from "react";
import { createPortal } from "react-dom";

// src/components/step-screenshot/use-enlarged.ts
import * as React6 from "react";
var HELP_ENLARGE_BELOW = 1280;
var PHONE_BELOW = 640;
var HELP_DRAWN_WIDTH = { desktop: 1800, phone: 500 };
var EDGE = 12;
var narrower = (px, who = "screenshot-lightbox") => {
  try {
    return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(`(max-width: ${px - 0.02}px)`).matches;
  } catch (err) {
    console.error(`[rello-ui.${who}] couldn't read the viewport width`, { px, err });
    return false;
  }
};
var size = (n) => typeof n === "number" && Number.isFinite(n) && n > 0 ? n : null;
function aim(m, W, H, cw, ch) {
  const w = (m.width ?? 0) / 100;
  const h = (m.height ?? 0) / 100;
  const x = m.left / 100;
  const y = m.top / 100;
  return {
    x: w * W > cw ? (x * W - EDGE + cw / 2) / W : x + w / 2,
    y: h * H > ch ? (y * H - EDGE + ch / 2) / H : y + h / 2
  };
}
var inSight = (m, H, ch) => (m.top + (m.height ?? 0)) / 100 * H <= ch;
var endOf = (at, way) => way < 2 ? null : at < 1 ? 0 : at > way - 1 ? 1 : null;
var leftAt = (was, way, at) => Math.abs(at - Math.min(was, Math.max(0, way))) <= 1;
var sizes = (el, picture) => `${picture.offsetWidth}x${picture.offsetHeight}x${el.clientWidth}x${el.clientHeight}`;
var useIsoLayoutEffect = typeof window !== "undefined" ? React6.useLayoutEffect : React6.useEffect;
function useEnlarged(image, shown) {
  const [opened, setOpened] = React6.useState(null);
  const [whole, setWhole] = React6.useState(false);
  const [over, setOver] = React6.useState(false);
  const [broken, setBroken] = React6.useState(false);
  const [loaded, setLoaded] = React6.useState(null);
  const box = React6.useRef(null);
  const place = React6.useRef(null);
  const put = React6.useRef(null);
  const stood = React6.useRef({ left: 0, top: 0 });
  const laid = React6.useRef("");
  const looked = React6.useRef(false);
  const file = React6.useRef(null);
  const phoneFile = image?.phone && typeof image.phone === "object" && safeHelpHref(image.phone.src) ? image.phone : null;
  const phone = !!opened?.large && opened.phone && !!phoneFile && !broken;
  const stated = phone ? phoneFile : image?.desktop;
  const measured = loaded?.phone === phone ? loaded : null;
  const fileW = size(measured?.w) ?? size(stated?.w);
  const fileH = size(measured?.h) ?? size(stated?.h);
  useIsoLayoutEffect(() => {
    if (!shown) {
      setOpened(null);
      setWhole(false);
      setBroken(false);
      setLoaded(null);
      place.current = null;
      looked.current = false;
      return void 0;
    }
    setOpened({ large: narrower(HELP_ENLARGE_BELOW), phone: narrower(PHONE_BELOW) });
    return void 0;
  }, [shown]);
  const first = !phone && Array.isArray(image?.markers) ? image.markers.map(helpMarkerBox).find((m) => m !== null) ?? null : null;
  const firstRef = React6.useRef(first);
  firstRef.current = first;
  const arrange = React6.useCallback(() => {
    const el = box.current;
    const picture = el?.querySelector(".rha-iw");
    const img = picture?.querySelector("img");
    if (!el || !picture || !img) return;
    const W = picture.offsetWidth;
    const H = picture.offsetHeight;
    const cw = el.clientWidth;
    const ch = el.clientHeight;
    if (!W || !H || !cw || !ch) return;
    setOver(W > cw || H > ch);
    if (file.current !== img.getAttribute("src")) {
      file.current = img.getAttribute("src");
      place.current = null;
      looked.current = false;
      el.scrollLeft = el.scrollTop = 0;
    }
    const mode = el.dataset.size;
    const m = firstRef.current;
    const sized = `${W}x${H}`;
    let at = place.current;
    if (!at || at.aimedAt && at.aimedAt !== sized) {
      if (!mode) {
        if (looked.current) return;
        looked.current = img.complete;
        if (!m || inSight(m, H, ch)) return;
      }
      at = { ...m ? aim(m, W, H, cw, ch) : { x: cw / 2 / W, y: ch / 2 / H }, aimedAt: sized };
      if (mode) place.current = at;
    }
    el.scrollLeft = typeof at.endX === "number" ? at.endX * (W - cw) : at.x * W - cw / 2;
    el.scrollTop = typeof at.endY === "number" ? at.endY * (H - ch) : at.y * H - ch / 2;
  }, []);
  const position = React6.useCallback(() => {
    arrange();
    const el = box.current;
    const picture = el?.querySelector(".rha-iw");
    if (!el || !picture) return;
    put.current = stood.current = { left: el.scrollLeft, top: el.scrollTop };
    laid.current = sizes(el, picture);
  }, [arrange]);
  useIsoLayoutEffect(() => {
    if (opened) position();
  }, [opened, whole, phone, loaded, position]);
  React6.useEffect(() => {
    if (!shown) return void 0;
    const onResize = () => {
      const next = narrower(HELP_ENLARGE_BELOW);
      setOpened((was) => was && was.large !== next ? { ...was, large: next } : was);
      position();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [shown, position]);
  const onScroll = React6.useCallback(() => {
    const el = box.current;
    const picture = el?.querySelector(".rha-iw");
    if (!el || !picture || el.dataset.size === "whole" || !picture.offsetWidth || !picture.offsetHeight) return;
    const was = stood.current;
    const wayX = picture.offsetWidth - el.clientWidth;
    const wayY = picture.offsetHeight - el.clientHeight;
    stood.current = { left: el.scrollLeft, top: el.scrollTop };
    const relaid = laid.current !== sizes(el, picture);
    laid.current = sizes(el, picture);
    const stillX = relaid ? leftAt(was.left, wayX, el.scrollLeft) : el.scrollLeft === was.left;
    const stillY = relaid ? leftAt(was.top, wayY, el.scrollTop) : el.scrollTop === was.top;
    if (stillX && stillY) return;
    if (put.current && Math.abs(el.scrollLeft - put.current.left) < 1 && Math.abs(el.scrollTop - put.current.top) < 1) return;
    put.current = null;
    const had = place.current;
    const kept = (still, before, at) => still && (!had?.aimedAt || at !== before);
    place.current = {
      x: had && kept(stillX, was.left, el.scrollLeft) ? had.x : (el.scrollLeft + el.clientWidth / 2) / picture.offsetWidth,
      y: had && kept(stillY, was.top, el.scrollTop) ? had.y : (el.scrollTop + el.clientHeight / 2) / picture.offsetHeight,
      // A side the reader didn't move along has the edge it had, or none.
      endX: stillX ? had?.endX : endOf(el.scrollLeft, wayX),
      endY: stillY ? had?.endY : endOf(el.scrollTop, wayY)
    };
  }, []);
  const toggleWhole = React6.useCallback(() => setWhole((was) => !was), []);
  const onLoad = (e) => {
    const img = e.target;
    setLoaded({ phone, w: img.naturalWidth, h: img.naturalHeight });
  };
  const onError = () => {
    if (!phone) return;
    console.error("[rello-ui.screenshot-lightbox] the phone picture couldn't be loaded; showing the computer one", { src: phoneFile?.src });
    setBroken(true);
  };
  const drawn = phone ? HELP_DRAWN_WIDTH.phone : HELP_DRAWN_WIDTH.desktop;
  const style = {
    "--rha-drawn": `${fileW ? Math.min(drawn, fileW) : drawn}px`,
    "--rha-file": `${fileW ?? drawn}px`,
    "--rha-shape": fileW && fileH ? fileW / fileH : 1.6
  };
  return { opened: opened && { large: opened.large, phone }, over, whole, toggleWhole, box, style, onScroll, onLoad, onError };
}

// src/components/step-screenshot/ScreenshotLightbox.tsx
import { jsx as jsx9, jsxs as jsxs7 } from "react/jsx-runtime";
var lockCount = 0;
var savedOverflow = "";
function lockScroll() {
  if (lockCount === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  lockCount += 1;
}
function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) document.body.style.overflow = savedOverflow;
}
function ScreenshotLightbox({ image, open, onClose, caption, returnFocusRef, copy: copyIn }) {
  const copy = resolveHelpCopy(STEP_SCREENSHOT_DEFAULT_COPY, copyIn);
  const closeRef = React7.useRef(null);
  const sizeRef = React7.useRef(null);
  const onCloseRef = React7.useRef(onClose);
  onCloseRef.current = onClose;
  const showable = open && typeof document !== "undefined" && usableHelpPicture(image) !== null;
  const view = useEnlarged(image, showable);
  const viewBox = view.box;
  const requestClose = React7.useCallback(() => {
    try {
      onCloseRef.current();
    } catch (err) {
      console.error("[rello-ui.screenshot-lightbox] onClose threw", { imageId: image?.id, err });
    }
  }, [image?.id]);
  React7.useEffect(() => {
    if (!showable) return void 0;
    lockScroll();
    return unlockScroll;
  }, [showable]);
  React7.useEffect(() => {
    if (!showable) return void 0;
    const opener = returnFocusRef?.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    closeRef.current?.focus();
    return () => {
      if (opener && opener.isConnected) opener.focus();
    };
  }, [showable]);
  React7.useEffect(() => {
    if (!showable) return void 0;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        requestClose();
      } else if (e.key === "Tab") {
        e.preventDefault();
        e.stopPropagation();
        const stops = [closeRef.current, sizeRef.current, viewBox.current?.tabIndex === 0 ? viewBox.current : null].filter(
          (el) => el !== null
        );
        const at = stops.indexOf(document.activeElement);
        const next = e.shiftKey ? at <= 0 ? stops.length - 1 : at - 1 : (at + 1) % stops.length;
        stops[next]?.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [showable, requestClose, viewBox]);
  if (open && !showable && typeof document !== "undefined") {
    console.error("[rello-ui.screenshot-lightbox] no picture to show", { imageId: image?.id });
  }
  if (!showable) return null;
  const large = !!view.opened?.large;
  return createPortal(
    /* @__PURE__ */ jsxs7(
      "div",
      {
        className: "rha-lb",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": copy.dialogLabel,
        "data-help-lightbox": "",
        "data-enlarge": large ? "" : void 0,
        onClick: (e) => {
          if (e.target === e.currentTarget) requestClose();
        },
        children: [
          /* @__PURE__ */ jsx9("style", { "data-rello-help-lightbox-css": "", children: HELP_ARTICLE_CSS }),
          /* @__PURE__ */ jsx9("button", { ref: closeRef, type: "button", className: "rha-lb-x", "aria-label": copy.close, onClick: requestClose, children: /* @__PURE__ */ jsx9(CloseIcon, {}) }),
          large ? /* @__PURE__ */ jsx9("button", { ref: sizeRef, type: "button", className: "rha-lb-size", onClick: view.toggleWhole, children: view.whole ? copy.fullSize : copy.wholePicture }) : null,
          /* @__PURE__ */ jsx9(
            "div",
            {
              ref: view.box,
              className: "rha-lb-in",
              ...large || view.over ? { tabIndex: 0, role: "region", "aria-label": copy.pictureBox } : {},
              ...large ? { "data-size": view.whole ? "whole" : "full", style: view.style } : {},
              onScroll: view.onScroll,
              onLoad: view.onLoad,
              onError: view.onError,
              children: view.opened ? (
                // Each file has its own <img>, so nothing of the last one's loading carries over.
                /* @__PURE__ */ jsx9(HelpPicture, { image, phone: false, onlyPhone: view.opened.phone, eager: true, numbers: HELP_PICTURE_NUMBERS_ON }, String(view.opened.phone))
              ) : null
            }
          ),
          caption ? /* @__PURE__ */ jsx9("p", { className: "rha-lb-cap", children: caption }) : null
        ]
      }
    ),
    document.body
  );
}

// src/components/step-screenshot/StepScreenshot.tsx
import { jsx as jsx10, jsxs as jsxs8 } from "react/jsx-runtime";
function StepScreenshot({ image, stepNumber, onOpen, title, imageId, copy: copyIn, className }) {
  const copy = resolveHelpCopy(STEP_SCREENSHOT_DEFAULT_COPY, copyIn);
  const [open, setOpen] = React8.useState(false);
  const buttonRef = React8.useRef(null);
  const usable = usableHelpPicture(image);
  const id = image?.id ?? imageId ?? null;
  const stand = !!image && image.standIn === true;
  React8.useEffect(() => {
    if (usable) return;
    if (!image) console.error("[rello-ui.step-screenshot] no image for this step; the step shows without a picture", { imageId: id, stepNumber });
    else if (!stand) console.error("[rello-ui.step-screenshot] image has no picture to show; the step shows without one", { imageId: id, stepNumber });
  }, [usable, image, stand, id, stepNumber]);
  if (!usable || !image) return null;
  const n = Number.isInteger(stepNumber) && stepNumber > 0 ? stepNumber : 1;
  const openIt = () => {
    setOpen(true);
    try {
      onOpen?.();
    } catch (err) {
      console.error("[rello-ui.step-screenshot] onOpen threw", { imageId: id, err });
    }
  };
  return /* @__PURE__ */ jsxs8("figure", { className: cn("rha-shot", className), children: [
    /* @__PURE__ */ jsx10(HelpStyles, {}),
    /* @__PURE__ */ jsxs8("button", { ref: buttonRef, type: "button", className: "rha-shotbtn", "aria-label": copy.openLabel(n), onClick: openIt, children: [
      /* @__PURE__ */ jsx10(HelpPicture, { image }),
      /* @__PURE__ */ jsxs8("span", { className: "rha-zoomhint", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsx10(ZoomIcon, {}),
        copy.zoomHint
      ] })
    ] }),
    stand ? /* @__PURE__ */ jsx10("figcaption", { className: "rha-standcap", children: /* @__PURE__ */ jsx10("span", { className: "rha-standin", children: copy.standIn }) }) : null,
    /* @__PURE__ */ jsx10(ScreenshotLightbox, { image, open, onClose: () => setOpen(false), caption: title, returnFocusRef: buttonRef, copy: copyIn })
  ] });
}

// src/components/help-article/help-blocks.tsx
import { Fragment as Fragment6, jsx as jsx11, jsxs as jsxs9 } from "react/jsx-runtime";
function numberHelpSteps(blocks) {
  const out = /* @__PURE__ */ new Map();
  const walk = (list2) => {
    for (const b of list2) {
      if (!b || typeof b !== "object") continue;
      if (b.t === "steps" && Array.isArray(b.items)) {
        for (const st of b.items) if (st && typeof st.title === "string" && !out.has(st)) out.set(st, out.size + 1);
      } else if (b.t === "callout" && Array.isArray(b.c)) walk(b.c);
      else if (b.t === "qa" && Array.isArray(b.a)) walk(b.a);
    }
  };
  if (Array.isArray(blocks)) walk(blocks);
  return out;
}
var FOLD_KINDS = /* @__PURE__ */ new Set(["good-to-know", "tip", "troubleshooting"]);
function isFold(b) {
  return !!b && b.t === "callout" && FOLD_KINDS.has(b.kind);
}
function calloutTitle(kind, title, copy) {
  if (typeof title === "string" && title.trim() !== "") return title;
  switch (kind) {
    case "before-you-start":
      return copy.calloutBeforeYouStart;
    case "good-to-know":
      return copy.calloutGoodToKnow;
    case "tip":
      return copy.calloutTip;
    case "troubleshooting":
      return copy.calloutTroubleshooting;
    default:
      return "";
  }
}
function HelpBlocks({
  blocks,
  settings,
  insertAfter
}) {
  const inline = useHelpInlineSettings();
  if (!Array.isArray(blocks)) return null;
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (!b || typeof b !== "object") continue;
    if (b.t === "qa") {
      const run = [];
      let j = i;
      for (; j < blocks.length && blocks[j]?.t === "qa"; j++) run.push(blocks[j]);
      out.push(
        /* @__PURE__ */ jsx11("dl", { className: "rha-dl", children: run.map((q, k) => /* @__PURE__ */ jsxs9("div", { children: [
          /* @__PURE__ */ jsx11("dt", { children: /* @__PURE__ */ jsx11(HelpInlines, { nodes: q.q }) }),
          /* @__PURE__ */ jsx11("dd", { children: /* @__PURE__ */ jsx11(HelpBlocks, { blocks: q.a, settings }) })
        ] }, k)) }, `qa-${i}`)
      );
      if (insertAfter && insertAfter.index >= i && insertAfter.index < j) out.push(/* @__PURE__ */ jsx11(React9.Fragment, { children: insertAfter.node }, "ins"));
      i = j - 1;
      continue;
    }
    out.push(/* @__PURE__ */ jsx11(React9.Fragment, { children: renderBlock(b, i, blocks, settings, inline.warnOnce) }, i));
    if (insertAfter && insertAfter.index === i) out.push(/* @__PURE__ */ jsx11(React9.Fragment, { children: insertAfter.node }, "ins"));
  }
  return /* @__PURE__ */ jsx11(Fragment6, { children: out });
}
function renderBlock(b, i, all, s, warnOnce) {
  switch (b.t) {
    case "p":
      return /* @__PURE__ */ jsx11("p", { children: /* @__PURE__ */ jsx11(HelpInlines, { nodes: b.c }) });
    case "h2": {
      let k = i + 1;
      while (k < all.length && all[k]?.t !== "h2" && isFold(all[k])) k++;
      const onlyFolds = k > i + 1 && (k === all.length || all[k]?.t === "h2");
      const id = typeof b.id === "string" && b.id !== "" ? `${s.idPrefix}${b.id}` : void 0;
      return /* @__PURE__ */ jsx11(HelpHeading, { level: s.sectionLevel, id, className: onlyFolds ? "rha-sr" : "rha-h2", children: /* @__PURE__ */ jsx11(HelpInlines, { nodes: b.c }) });
    }
    case "ul":
    case "ol": {
      const items = Array.isArray(b.items) ? b.items : [];
      const List = b.t;
      return /* @__PURE__ */ jsx11(List, { children: items.map((it, k) => /* @__PURE__ */ jsx11("li", { children: /* @__PURE__ */ jsx11(HelpInlines, { nodes: it }) }, k)) });
    }
    case "steps":
      return /* @__PURE__ */ jsx11(HelpSteps, { items: Array.isArray(b.items) ? b.items : [], settings: s });
    case "callout": {
      const title = calloutTitle(b.kind, b.title, s.copy);
      if (FOLD_KINDS.has(b.kind)) {
        return /* @__PURE__ */ jsxs9("details", { className: "rha-fold", "data-kind": b.kind, children: [
          /* @__PURE__ */ jsxs9("summary", { children: [
            /* @__PURE__ */ jsx11("span", { children: title }),
            /* @__PURE__ */ jsx11(ChevronRight, {})
          ] }),
          /* @__PURE__ */ jsx11("div", { className: "rha-fold-in", children: /* @__PURE__ */ jsx11(HelpBlocks, { blocks: b.c, settings: s }) })
        ] });
      }
      if (b.kind !== "before-you-start") {
        warnOnce(`callout:${String(b.kind)}`, "[rello-ui.help-article] unknown callout kind; showing its content plainly", { kind: b.kind });
      }
      return /* @__PURE__ */ jsxs9("section", { className: "rha-callout", "data-kind": b.kind, children: [
        title ? /* @__PURE__ */ jsx11(HelpHeading, { level: s.sectionLevel, className: "rha-h2", children: title }) : null,
        /* @__PURE__ */ jsx11(HelpBlocks, { blocks: b.c, settings: s })
      ] });
    }
    case "figure": {
      const image = s.images?.[b.imageId];
      if (!usableHelpPicture(image)) {
        if (!image || image.standIn !== true) {
          warnOnce(`figure:${String(b.imageId)}`, "[rello-ui.help-article] figure has no picture to show; left out", { imageId: b.imageId });
        }
        return null;
      }
      return /* @__PURE__ */ jsxs9("figure", { className: "rha-figure", children: [
        /* @__PURE__ */ jsx11(HelpPicture, { image }),
        Array.isArray(b.caption) && b.caption.length > 0 ? /* @__PURE__ */ jsx11("figcaption", { children: /* @__PURE__ */ jsx11(HelpInlines, { nodes: b.caption }) }) : null
      ] });
    }
    default:
      warnOnce(`block:${String(b.t)}`, "[rello-ui.help-article] unknown block kind skipped", { t: b.t });
      return null;
  }
}
function HelpSteps({ items, settings: s }) {
  const numbered = items.filter((st) => !!st && typeof st.title === "string").map((st, k) => ({ st, n: s.stepNumbers.get(st) ?? k + 1 }));
  if (numbered.length === 0) return null;
  return /* @__PURE__ */ jsx11("ol", { className: "rha-steps", role: "list", start: numbered[0].n, children: numbered.map(({ st, n }) => {
    const goTo = readHelpGoTo(st.goTo);
    return /* @__PURE__ */ jsxs9("li", { className: "rha-step", id: s.variant === "page" ? helpStepAnchorId(n) : void 0, children: [
      /* @__PURE__ */ jsxs9(HelpHeading, { level: s.sectionLevel + 1, className: "rha-step-h", children: [
        /* @__PURE__ */ jsx11("span", { className: "rha-stepnum", children: n }),
        " ",
        st.title
      ] }),
      /* @__PURE__ */ jsx11(HelpBlocks, { blocks: st.body, settings: s }),
      typeof st.shotId === "string" && st.shotId !== "" ? /* @__PURE__ */ jsx11(StepScreenshot, { image: s.images?.[st.shotId], imageId: st.shotId, stepNumber: n, title: st.title, copy: s.stepCopy }) : null,
      goTo && s.onGoTo ? /* @__PURE__ */ jsx11(
        "button",
        {
          type: "button",
          className: "rha-btn rha-btn--primary rha-go",
          onClick: () => {
            try {
              s.onGoTo?.(goTo, { title: st.title, stepNumber: n });
            } catch (err) {
              console.error("[rello-ui.help-article] onGoTo threw", { goTo, err });
            }
          },
          children: s.copy.takeMeThere
        }
      ) : null
    ] }, n);
  }) });
}

// src/components/video-slot/use-caption-file.ts
import * as React10 from "react";
var CAPTION_READ_LIMIT_MS = 15e3;
var WEBVTT = /^WEBVTT(?:[ \t\r\n]|$)/;
function isOwnSite(address) {
  try {
    return new URL(address, window.location.href).origin === window.location.origin;
  } catch {
    return false;
  }
}
async function readCaptionFile(address, signal) {
  const response = await fetch(address, { mode: "cors", credentials: "omit", cache: "reload", signal });
  if (!response.ok) throw new Error(`the host answered ${response.status}`);
  const text = await response.text();
  if (!WEBVTT.test(text)) throw new Error(text.trim() === "" ? "the file is empty" : "the file is not WebVTT");
  return new Blob([text], { type: "text/vtt" });
}
function useCaptionFile(address, title) {
  const [read, setRead] = React10.useState(null);
  const titleRef = React10.useRef(title);
  React10.useEffect(() => {
    titleRef.current = title;
  }, [title]);
  React10.useEffect(() => {
    if (address === null) return;
    if (isOwnSite(address)) {
      setRead({ address, track: { key: address, src: address }, state: "given" });
      return;
    }
    const abort = new AbortController();
    let objectUrl = null;
    let over = false;
    const fail = (reason) => {
      if (over) return;
      over = true;
      clearTimeout(limit);
      console.error("[rello-ui.video-slot] the caption file could not be read", { title: titleRef.current, captions: address, reason });
      const ownLoad = reason instanceof TypeError;
      setRead({ address, track: ownLoad ? { key: "own-load", src: address } : { key: address, src: void 0 }, state: ownLoad ? "given" : "failed" });
    };
    const limit = setTimeout(() => {
      fail(`no whole file after ${CAPTION_READ_LIMIT_MS / 1e3} seconds`);
      abort.abort();
    }, CAPTION_READ_LIMIT_MS);
    setRead({ address, track: { key: address, src: void 0 }, state: "reading" });
    readCaptionFile(address, abort.signal).then((file) => {
      if (over) return;
      objectUrl = URL.createObjectURL(file);
      over = true;
      clearTimeout(limit);
      setRead({ address, track: { key: objectUrl, src: objectUrl }, state: "given" });
    }).catch(fail);
    return () => {
      over = true;
      clearTimeout(limit);
      abort.abort();
      if (objectUrl !== null) URL.revokeObjectURL(objectUrl);
      setRead(null);
    };
  }, [address]);
  if (read === null) return { track: { key: address ?? "", src: address ?? void 0 }, state: "reading" };
  return read.address === address ? read : { track: { key: read.track.key, src: void 0 }, state: "reading" };
}

// src/components/video-slot/use-caption-strip.ts
import * as React11 from "react";
var useIsoLayoutEffect2 = typeof window !== "undefined" ? React11.useLayoutEffect : React11.useEffect;
var NO_LINES = [];
var list = (cues) => Array.from(cues ?? []);
var same = (a, b) => a.length === b.length && a.every((line, i) => line === b[i]);
var wordsOf = (cue) => (cue.getCueAsHTML().textContent ?? "").trim();
function useCaptionStrip(videoRef, file, filmAlone, onRef) {
  const [on, setOn] = React11.useState(() => onRef.current);
  const [due, setDue] = React11.useState(NO_LINES);
  const [groups, setGroups] = React11.useState([]);
  const [empty, setEmpty] = React11.useState(false);
  const aloneRef = React11.useRef(filmAlone);
  const track = React11.useRef(null);
  const turn = React11.useCallback((next) => {
    onRef.current = next;
    setOn(next);
    track.current?.setMode();
  }, [onRef]);
  const { key, src } = file;
  useIsoLayoutEffect2(() => {
    const video = videoRef.current;
    const element = video?.querySelector("track");
    const text = element?.track;
    if (!video || !element || !text) return;
    const kept = /* @__PURE__ */ new Map();
    let loaded = false;
    let taken = false;
    const show = () => {
      const lines = list(text.activeCues).flatMap((cue) => kept.get(cue)?.words || []);
      setDue((was) => same(was, lines) ? was : lines);
    };
    const setMode = () => {
      if (loaded && !taken) take();
      const mode = !onRef.current ? "disabled" : taken ? "showing" : "hidden";
      if (text.mode !== mode) text.mode = mode;
      show();
    };
    const setWords = () => {
      const mode = text.mode;
      if (mode === "showing") text.mode = "hidden";
      kept.forEach(({ raw }, cue) => void (cue.text = aloneRef.current ? raw : ""));
      if (mode === "showing") text.mode = mode;
    };
    const take = () => {
      if (text.mode === "disabled") text.mode = "hidden";
      if (!text.cues) return;
      const cues = list(text.cues);
      for (const cue of cues) if (!kept.has(cue)) kept.set(cue, { raw: cue.text, words: wordsOf(cue) });
      taken = true;
      setWords();
      const at = (t) => cues.filter((c) => c.startTime <= t && t < c.endTime).flatMap((c) => kept.get(c)?.words || []);
      const all = new Map(cues.map((cue) => at(cue.startTime)).map((lines) => [JSON.stringify(lines), lines]));
      all.delete("[]");
      setGroups([...all.values()]);
      setEmpty(all.size === 0);
    };
    const onLoad = () => {
      loaded = true;
      taken = false;
      setMode();
    };
    const onError = () => setEmpty(true);
    const onChange = () => {
      if (text.mode !== "hidden") turn(text.mode === "showing");
    };
    track.current = { setMode, setWords };
    if (element.readyState === 2) onLoad();
    else if (element.readyState === 3) onError();
    else setMode();
    element.addEventListener("load", onLoad);
    element.addEventListener("error", onError);
    text.addEventListener("cuechange", show);
    video.textTracks.addEventListener("change", onChange);
    return () => {
      element.removeEventListener("load", onLoad);
      element.removeEventListener("error", onError);
      text.removeEventListener("cuechange", show);
      video.textTracks.removeEventListener("change", onChange);
      track.current = null;
      kept.forEach(({ raw }, cue) => void (cue.text = raw));
      setDue(NO_LINES);
      setGroups([]);
      setEmpty(false);
    };
  }, [videoRef, key, src, turn, onRef]);
  useIsoLayoutEffect2(() => {
    aloneRef.current = filmAlone;
    track.current?.setWords();
  }, [filmAlone]);
  return { on, toggle: React11.useCallback(() => turn(!onRef.current), [turn, onRef]), due, groups, empty };
}

// src/components/video-slot/use-full-screen.ts
import * as React12 from "react";
var page = () => document;
var inFullScreen = () => page().fullscreenElement ?? page().webkitFullscreenElement ?? null;
function canFill(el) {
  if (!(page().fullscreenEnabled ?? page().webkitFullscreenEnabled)) return false;
  return typeof (el.requestFullscreen ?? el.webkitRequestFullscreen) === "function";
}
function refused(what, err) {
  console.error("[rello-ui.video-slot] the browser refused a full-screen change", { what, err });
}
function enter(el, onRefused) {
  try {
    if (el.requestFullscreen) el.requestFullscreen().catch(onRefused);
    else el.webkitRequestFullscreen?.();
  } catch (err) {
    onRefused(err);
  }
}
function leave() {
  try {
    if (page().exitFullscreen) page().exitFullscreen().catch((err) => refused("leave", err));
    else page().webkitExitFullscreen?.();
  } catch (err) {
    refused("leave", err);
  }
}
function turnSideways() {
  try {
    window.screen.orientation?.lock?.("landscape").catch(() => void 0);
  } catch {
  }
}
function turnFreely() {
  try {
    window.screen.orientation?.unlock?.();
  } catch {
  }
}
function useFullScreen(parts) {
  const [can, setCan] = React12.useState(false);
  const [full, setFull] = React12.useState("no");
  const stepBack = React12.useCallback((err) => {
    refused("enter", err);
    if (inFullScreen() !== parts.stage.current) setCan(false);
  }, [parts]);
  React12.useEffect(() => {
    const stage = parts.stage.current;
    const video = parts.video.current;
    if (!stage || !video) return;
    setCan(canFill(stage));
    let now = "no";
    let putBack = null;
    let sideways = false;
    const turn = () => {
      const wanted = now === "stage" && video.videoWidth > video.videoHeight;
      if (wanted === sideways) return;
      sideways = wanted;
      if (wanted) turnSideways();
      else turnFreely();
    };
    const set = (next) => {
      now = next;
      turn();
      setFull(next);
    };
    const stripToFilm = () => {
      const strip = parts.strip.current;
      if (!strip || typeof strip.showPopover !== "function") return false;
      const room = () => void (video.style.paddingBottom = `${strip.offsetHeight}px`);
      const size2 = new ResizeObserver(room);
      putBack = () => {
        size2.disconnect();
        video.style.paddingBottom = "";
        strip.removeAttribute("popover");
      };
      strip.setAttribute("popover", "manual");
      strip.showPopover();
      room();
      size2.observe(strip);
      return true;
    };
    const onChange = () => {
      const el = inFullScreen();
      const was = now;
      putBack?.();
      putBack = null;
      if (el === video && was === "stage" || el === stage && was === "leaving") {
        set("leaving");
        leave();
      } else if (el === stage) {
        set("stage");
        setCan(true);
      } else if (el === video) set(stripToFilm() ? "film-and-strip" : "film");
      else {
        set("no");
        if (was === "stage" || was === "leaving") parts.button.current?.focus();
      }
    };
    const onOwnPlayer = () => {
      if (now === "no") set("film");
    };
    const onOwnPlayerOver = () => {
      if (now === "film") set("no");
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    stage.addEventListener("webkitfullscreenerror", stepBack);
    video.addEventListener("loadedmetadata", turn);
    video.addEventListener("webkitbeginfullscreen", onOwnPlayer);
    video.addEventListener("webkitendfullscreen", onOwnPlayerOver);
    return () => {
      set("no");
      video.removeEventListener("loadedmetadata", turn);
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
      stage.removeEventListener("webkitfullscreenerror", stepBack);
      video.removeEventListener("webkitbeginfullscreen", onOwnPlayer);
      video.removeEventListener("webkitendfullscreen", onOwnPlayerOver);
      putBack?.();
    };
  }, [parts, stepBack]);
  const toggle = React12.useCallback(() => {
    if (inFullScreen()) leave();
    else if (parts.stage.current) enter(parts.stage.current, stepBack);
  }, [parts, stepBack]);
  return { can, withStrip: full === "stage" || full === "film-and-strip" ? full : null, filmAlone: full === "film", toggle };
}

// src/components/video-slot/use-phone-film.ts
import * as React13 from "react";
var never = () => () => void 0;
function usePhoneFilm(film, title, videoRef, goOn) {
  const serverWrote = React13.useSyncExternalStore(never, () => false, () => true);
  const ask = () => narrower(PHONE_BELOW, "video-slot") ? "phone" : "computer";
  const [choice, setChoice] = React13.useState(() => serverWrote ? "by-width" : ask());
  const [failed, setFailed] = React13.useState(null);
  const playing = React13.useRef(false);
  const left = React13.useRef(null);
  const src = film?.src;
  const on = src !== void 0 && choice === "phone" && failed !== src;
  useIsoLayoutEffect2(() => {
    if (choice !== "by-width") return;
    const video = videoRef.current;
    const next = ask();
    if (next === "phone" && video && (!video.paused || video.currentTime > 0)) return;
    setChoice(next);
  }, []);
  useIsoLayoutEffect2(() => {
    const was = left.current;
    if (!was || was.src !== failed) return;
    left.current = null;
    goOn(was.at, was.playing);
  }, [failed, goOn]);
  useIsoLayoutEffect2(() => {
    const video = videoRef.current;
    if (!on || !video) return;
    if (!video.error) playing.current = !video.paused;
    const onPlay = () => void (playing.current = true);
    const onPause = () => void (playing.current = false);
    const onError = () => {
      if (left.current?.src === src) return;
      console.error("[rello-ui.video-slot] the phone film couldn't be loaded; today's film takes its place", { title, src, code: video.error?.code });
      left.current = { src, at: video.currentTime, playing: playing.current };
      setFailed(src);
    };
    const over = new AbortController();
    video.addEventListener("play", onPlay, { signal: over.signal });
    video.addEventListener("pause", onPause, { signal: over.signal });
    video.addEventListener("error", onError, { signal: over.signal });
    if (video.error) onError();
    return () => over.abort();
  }, [on, src, title, videoRef]);
  return { on, mark: on ? "on" : film && choice === "by-width" ? "by-width" : void 0 };
}

// src/components/video-slot/VideoSlot.tsx
import { Fragment as Fragment7, jsx as jsx12, jsxs as jsxs10 } from "react/jsx-runtime";
function chapterFromHash(hash, chapters) {
  let h = hash.startsWith("#") ? hash.slice(1) : hash;
  try {
    h = decodeURIComponent(h);
  } catch {
    return null;
  }
  if (h === HELP_VIDEO_ANCHOR_ID) return "slot";
  if (!h.startsWith(`${HELP_VIDEO_ANCHOR_ID}-`)) return null;
  return chapters.find((c) => helpVideoChapterAnchorId(c.id) === h) ?? "slot";
}
function StripButton({ film, buttonRef, ...rest }) {
  const own = React14.useRef(null);
  const ref = buttonRef ?? own;
  useIsoLayoutEffect2(() => {
    const button = ref.current;
    return () => {
      if (document.activeElement === button) film.current?.focus({ preventScroll: true });
    };
  }, [film, ref]);
  return /* @__PURE__ */ jsx12("button", { ref, type: "button", className: "rha-vbtn", ...rest });
}
var captionLines = (lines) => lines.map((line, i) => /* @__PURE__ */ jsx12("span", { children: line }, i));
function Film({ ready, src, captions, poster, phoneFilm, timed, chapters, title, copy, className, uid, enhanced, captionsOn, startRef }) {
  const videoRef = React14.useRef(null);
  const rootRef = React14.useRef(null);
  const stageRef = React14.useRef(null);
  const stripRef = React14.useRef(null);
  const fullButtonRef = React14.useRef(null);
  const parts = React14.useMemo(() => ({ stage: stageRef, video: videoRef, strip: stripRef, button: fullButtonRef }), []);
  const captionFile = useCaptionFile(captions, title);
  const full = useFullScreen(parts);
  const strip = useCaptionStrip(videoRef, captionFile.track, full.filmAlone, captionsOn);
  const noCaptions = captionFile.state === "failed" || captionFile.state === "given" && strip.empty;
  const hasStrip = !noCaptions || full.withStrip !== null;
  const pendingStart = React14.useRef(null);
  const seekTo = React14.useCallback((start, focus) => {
    const v = videoRef.current;
    if (!v) return;
    try {
      v.currentTime = start;
    } catch (err) {
      console.error("[rello-ui.video-slot] could not move the video to a chapter", { start, err });
    }
    pendingStart.current = v.readyState >= 1 ? null : start;
    if (focus) v.focus();
  }, []);
  const play = React14.useCallback((words, tell) => {
    videoRef.current?.play()?.catch((err) => {
      if (tell(err instanceof DOMException ? err.name : "")) console.error(`[rello-ui.video-slot] ${words}`, { err });
    });
  }, []);
  const goOn = React14.useCallback(
    (at, playing) => {
      seekTo(pendingStart.current ?? at, false);
      if (playing) play("the browser asks for a press to play on", (name) => name === "NotAllowedError");
    },
    [play, seekTo]
  );
  const phone = usePhoneFilm(phoneFilm, title, videoRef, goOn);
  useIsoLayoutEffect2(() => {
    if (!startRef) return;
    startRef.current = () => {
      play("the film didn't start at the press", (name) => name !== "AbortError");
      videoRef.current?.focus({ preventScroll: true });
      const lessMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      rootRef.current?.scrollIntoView?.({ block: "start", behavior: lessMotion ? "auto" : "smooth" });
    };
    return () => {
      startRef.current = null;
    };
  }, [play, startRef]);
  React14.useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onMeta = () => {
      const start = pendingStart.current;
      pendingStart.current = null;
      if (start !== null && Math.abs(v.currentTime - start) > 0.25) {
        try {
          v.currentTime = start;
        } catch (err) {
          console.error("[rello-ui.video-slot] could not move the video to a chapter after loading", { start, err });
        }
      }
    };
    v.addEventListener("loadedmetadata", onMeta);
    return () => v.removeEventListener("loadedmetadata", onMeta);
  }, []);
  React14.useEffect(() => {
    if (typeof window === "undefined") return;
    let frame = 0;
    const scrollToVideo = () => {
      const root = rootRef.current;
      if (root && typeof root.scrollIntoView === "function") root.scrollIntoView({ block: "start" });
    };
    const afterLoad = () => {
      if (typeof window.requestAnimationFrame === "function") frame = window.requestAnimationFrame(scrollToVideo);
      else scrollToVideo();
    };
    const apply = () => {
      const hit = chapterFromHash(window.location.hash, chapters);
      if (hit === null) return;
      scrollToVideo();
      seekTo(hit === "slot" ? 0 : hit.startSeconds, false);
    };
    apply();
    const loading = document.readyState !== "complete" && chapterFromHash(window.location.hash, chapters) !== null;
    if (loading) window.addEventListener("load", afterLoad, { once: true });
    window.addEventListener("hashchange", apply);
    return () => {
      window.removeEventListener("hashchange", apply);
      window.removeEventListener("load", afterLoad);
      if (frame && typeof window.cancelAnimationFrame === "function") window.cancelAnimationFrame(frame);
    };
  }, [chapters, seekTo]);
  const transcript = Array.isArray(ready.transcript) ? ready.transcript : [];
  const listed = chapters.length > 0;
  return /* @__PURE__ */ jsxs10("figure", { ref: rootRef, id: HELP_VIDEO_ANCHOR_ID, className: cn("rha-video-ready", className), children: [
    /* @__PURE__ */ jsx12(HelpStyles, {}),
    timed || listed ? /* @__PURE__ */ jsx12("style", { "data-rello-help-video-css": "", children: HELP_VIDEO_PLAYER_CSS }) : null,
    timed ? /* @__PURE__ */ jsxs10("p", { className: "rha-vhead", children: [
      /* @__PURE__ */ jsx12("b", { children: copy.readyTitle }),
      /* @__PURE__ */ jsx12("span", { "aria-hidden": "true", children: "\xB7" }),
      /* @__PURE__ */ jsxs10("time", { className: "rha-vtime", dateTime: `PT${timed.seconds}S`, children: [
        /* @__PURE__ */ jsx12("span", { "aria-hidden": "true", children: timed.text }),
        /* @__PURE__ */ jsx12("span", { className: "rha-sr", children: copy.runningTimeLabel(timed.seconds) })
      ] })
    ] }) : null,
    /* @__PURE__ */ jsx12("style", { "data-rello-help-strip-css": "", children: HELP_VIDEO_STRIP_CSS }),
    /* @__PURE__ */ jsx12("noscript", { children: /* @__PURE__ */ jsx12("style", { children: ".rha-vbar{display:none}" }) }),
    phoneFilm && phone.mark ? /* @__PURE__ */ jsxs10(Fragment7, { children: [
      /* @__PURE__ */ jsx12("style", { "data-rello-help-phone-film-css": "", children: helpVideoPhoneCss(phoneFilm) }),
      /* @__PURE__ */ jsx12("noscript", { children: /* @__PURE__ */ jsx12("style", { children: ".rha-vstage[data-phone-film] video{aspect-ratio:auto;max-height:none}" }) })
    ] }) : null,
    /* @__PURE__ */ jsxs10("div", { ref: stageRef, className: "rha-vstage", "data-phone-film": phone.mark, "data-strip": hasStrip ? "" : void 0, "data-full": full.withStrip ?? void 0, children: [
      /* @__PURE__ */ jsx12(
        "video",
        {
          ref: videoRef,
          controls: true,
          controlsList: hasStrip && full.can ? "nofullscreen" : void 0,
          playsInline: true,
          preload: "none",
          src: phoneFilm && phone.on ? phoneFilm.src : src,
          poster: (phoneFilm && phone.on ? phoneFilm.poster : poster) ?? void 0,
          "aria-label": copy.videoLabel(title),
          children: /* @__PURE__ */ jsx12("track", { kind: "captions", src: captionFile.track.src, srcLang: "en", label: copy.captionsLabel, default: strip.on }, captionFile.track.key)
        }
      ),
      hasStrip ? /* @__PURE__ */ jsxs10("div", { ref: stripRef, className: "rha-vbar", children: [
        /* @__PURE__ */ jsxs10("div", { className: "rha-vcap", children: [
          /* @__PURE__ */ jsx12("p", { className: "rha-vcap-now", children: captionLines(strip.on ? strip.due : []) }),
          strip.groups.map((lines, i) => /* @__PURE__ */ jsx12("p", { className: "rha-vcap-room", "aria-hidden": "true", children: captionLines(lines) }, i))
        ] }),
        full.withStrip === "film-and-strip" ? null : /* @__PURE__ */ jsxs10("div", { className: "rha-vbtns", style: enhanced ? void 0 : { visibility: "hidden" }, children: [
          /* @__PURE__ */ jsx12(StripButton, { film: videoRef, "aria-pressed": strip.on, onClick: strip.toggle, children: strip.on ? copy.captionsOn : copy.captionsOff }),
          full.can || !enhanced ? /* @__PURE__ */ jsx12(StripButton, { film: videoRef, buttonRef: fullButtonRef, onClick: full.toggle, children: full.withStrip ? copy.exitFullScreen : copy.fullScreen }) : null
        ] })
      ] }) : null
    ] }),
    listed ? /* @__PURE__ */ jsxs10("nav", { className: "rha-vchaps", "aria-labelledby": `${uid}-chapters`, children: [
      /* @__PURE__ */ jsx12("p", { className: "rha-vchaps-h", id: `${uid}-chapters`, children: copy.chapters }),
      /* @__PURE__ */ jsx12("ol", { children: chapters.map((c) => {
        const at = formatHelpVideoTime(c.startSeconds) ?? "";
        const id = helpVideoChapterAnchorId(c.id);
        const label = copy.chapterLabel(c.title, at);
        const inner = /* @__PURE__ */ jsxs10(Fragment7, { children: [
          /* @__PURE__ */ jsx12("span", { className: "rha-vchap-t", "aria-hidden": "true", children: at }),
          /* @__PURE__ */ jsx12("span", { "aria-hidden": "true", children: c.title })
        ] });
        return /* @__PURE__ */ jsx12("li", { children: enhanced ? /* @__PURE__ */ jsx12("button", { type: "button", id, className: "rha-vchap", "aria-label": label, onClick: () => seekTo(c.startSeconds, true), children: inner }) : /* @__PURE__ */ jsx12("a", { id, className: "rha-vchap", href: `#${id}`, "aria-label": label, children: inner }) }, c.id);
      }) })
    ] }) : null,
    transcript.length > 0 ? /* @__PURE__ */ jsxs10("details", { children: [
      /* @__PURE__ */ jsx12("summary", { children: copy.transcript }),
      /* @__PURE__ */ jsx12("div", { className: "rha-body", children: /* @__PURE__ */ jsx12(
        HelpBlocks,
        {
          blocks: transcript,
          settings: {
            variant: "page",
            images: {},
            sectionLevel: 3,
            idPrefix: "transcript-",
            copy: HELP_ARTICLE_DEFAULT_COPY,
            stepNumbers: numberHelpSteps(transcript)
          }
        }
      ) })
    ] }) : null
  ] });
}
function VideoSlot({ video, title, copy: copyIn, className, startRef }) {
  const copy = resolveHelpCopy(VIDEO_SLOT_DEFAULT_COPY, copyIn);
  const ready = video && typeof video === "object" && video.status === "ready" ? video : null;
  const drawn = readHelpReadyVideo(video);
  const poster = ready && ready.poster !== void 0 ? safeHelpHref(ready.poster) : null;
  const broken = !!ready && !drawn;
  const unknown = !!video && typeof video === "object" && video.status !== "ready" && video.status !== "coming-soon";
  const shown = drawn !== null;
  const duration = readHelpVideoDuration(ready ? ready.durationSeconds : void 0);
  const chapterRead = readHelpVideoChapters(ready ? ready.chapters : void 0, duration.status === "ok" ? duration.seconds : null);
  const chaptersKey = chapterRead.status === "ok" ? JSON.stringify(chapterRead.chapters) : "";
  const chapters = React14.useMemo(() => chaptersKey ? JSON.parse(chaptersKey) : [], [chaptersKey]);
  const durationStatus = duration.status;
  const durationValue = duration.status === "invalid" ? duration.value : void 0;
  const phoneRead = readHelpVideoPhone(ready ? ready.phone : void 0);
  const phoneStatus = phoneRead.status;
  const chapterProblem = chapterRead.status === "invalid" ? chapterRead.reason : null;
  const [enhanced, setEnhanced] = React14.useState(false);
  const captionsOn = React14.useRef(true);
  const logged = React14.useRef(/* @__PURE__ */ new Set());
  const uid = React14.useId();
  React14.useEffect(() => {
    if (broken) console.error("[rello-ui.video-slot] video or captions address not allowed; no video shown", { title });
    if (unknown) console.error("[rello-ui.video-slot] unknown video status; no video shown", { title, status: video.status });
  }, [broken, unknown, title, video]);
  React14.useEffect(() => {
    if (!shown) return;
    const once = (key, log) => {
      if (logged.current.has(key)) return;
      logged.current.add(key);
      log();
    };
    if (durationStatus === "invalid")
      once(
        `d:invalid:${title}:${String(durationValue)}`,
        () => console.error("[rello-ui.video-slot] durationSeconds is not a whole number of seconds above 0; no running time shown", { title, durationSeconds: durationValue })
      );
    if (chapterProblem !== null)
      once(`c:${title}:${chapterProblem}`, () => console.error("[rello-ui.video-slot] chapters break the contract; chapter list dropped, video kept", { title, reason: chapterProblem }));
    if (phoneStatus === "invalid")
      once(`p:${title}`, () => console.error("[rello-ui.video-slot] the phone film can't be used; today's film shown", { title, phone: ready?.phone }));
  }, [shown, durationStatus, durationValue, chapterProblem, phoneStatus, title]);
  React14.useEffect(() => {
    setEnhanced(true);
  }, []);
  if (!video || typeof video !== "object") return null;
  if (video.status === "coming-soon") {
    return /* @__PURE__ */ jsxs10("div", { className: cn("rha-video", className), role: "note", children: [
      /* @__PURE__ */ jsx12(HelpStyles, {}),
      /* @__PURE__ */ jsx12(PlayIcon, {}),
      /* @__PURE__ */ jsxs10("div", { children: [
        /* @__PURE__ */ jsx12("b", { children: copy.comingSoonTitle }),
        /* @__PURE__ */ jsx12("span", { children: copy.comingSoonBody })
      ] })
    ] });
  }
  if (!drawn) return null;
  return /* @__PURE__ */ jsx12(
    Film,
    {
      ready: drawn.ready,
      src: drawn.src,
      captions: drawn.captions,
      poster,
      phoneFilm: phoneRead.status === "ok" ? phoneRead.film : null,
      timed: duration.status === "ok" ? duration : null,
      chapters,
      title,
      copy,
      className,
      uid,
      enhanced,
      captionsOn,
      startRef
    },
    drawn.src
  );
}

// src/components/was-this-helpful/help-feedback.tsx
import * as React15 from "react";

// src/lib/help-home.ts
var HELP_CLIENT_EVENT_ID_PATTERN = /^[A-Za-z0-9_-]{8,100}$/;
function hex(bytes) {
  let out = "";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out;
}
function mintHelpClientEventId() {
  const c = globalThis.crypto;
  try {
    if (c && typeof c.randomUUID === "function") {
      const id2 = c.randomUUID();
      if (HELP_CLIENT_EVENT_ID_PATTERN.test(id2)) return id2;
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
var HELP_SEARCH_DEFAULT_COPY = {
  label: "Search the Help Center",
  placeholder: "What do you need help with?",
  tryLabel: "Try:",
  resultsHeading: "Results",
  resultsCount: (n) => n === 1 ? "1 result" : `${n} results`,
  zeroResults: (q) => `Nothing matches "${q}" yet. Try other words, or message us and we'll answer.`,
  unavailable: "Search isn't working right now. Browse the topics, or message us and we'll answer."
};
function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}
var HELP_CENTER_HOME_DEFAULT_COPY = {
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
  footer: (sha7, age) => age === null ? `Help content ${sha7}` : `Help content ${sha7} \xB7 updated ${age}`,
  footerStale: "\xB7 couldn't refresh",
  age: (m) => m < 1 ? "just now" : m < 60 ? `${plural(m, "minute", "minutes")} ago` : m < 48 * 60 ? `${plural(Math.floor(m / 60), "hour", "hours")} ago` : `${plural(Math.floor(m / 1440), "day", "days")} ago`
};
var HELP_TAB_DEFAULT_COPY = {
  listHeading: "Help for this page",
  browse: "Browse the Help Center",
  opensInNewTab: "(opens in a new tab)",
  messageUs: "Message us",
  handoff: (title) => `I read '${title}' and still need help: `,
  searchLabel: "Search help",
  searchPlaceholder: "Search help"
};
var HELP_SEARCH_MIN_CHARS = 2;
var QUERY_MAX_CHARS = 100;
function helpSearchCanRun(query) {
  return typeof query === "string" && [...query.trim()].length >= HELP_SEARCH_MIN_CHARS;
}
function helpSearchQueryKey(query) {
  if (typeof query !== "string") return "";
  return [...query.trim().toLowerCase()].slice(0, QUERY_MAX_CHARS).join("").trim();
}
function helpSearchReason(result) {
  const r = result?.reason;
  return r === "ok" || r === "no-match" || r === "too-short" || r === "unavailable" ? r : "unknown";
}
function helpHighlight(text, terms) {
  if (typeof text !== "string" || text === "") return [];
  const wanted = new Set((Array.isArray(terms) ? terms : []).filter((t) => typeof t === "string" && t.trim() !== "").map((t) => t.toLowerCase()));
  if (wanted.size === 0) return [{ text, mark: false }];
  const out = [];
  const push = (piece, mark) => {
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
function readHelpHits(result) {
  if (!Array.isArray(result)) return [];
  return result.filter((h) => !!h && typeof h === "object" && typeof h.slug === "string" && typeof h.title === "string").slice(0, 8);
}
function helpSha7(commit) {
  return typeof commit === "string" && /^[0-9a-f]{7,64}$/i.test(commit.trim()) ? commit.trim().slice(0, 7).toLowerCase() : null;
}
function helpAgeMinutes(iso, now) {
  if (typeof iso !== "string" || iso.trim() === "" || !Number.isFinite(now)) return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return Math.max(0, Math.floor((now - t) / 6e4));
}
function formatHelpShortDate(iso) {
  if (typeof iso !== "string" || iso.trim() === "") return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(t));
}
function isArticle(a) {
  return !!a && typeof a === "object" && typeof a.slug === "string" && typeof a.title === "string";
}
function helpRecentArticles(articles, n = 5) {
  const list2 = (Array.isArray(articles) ? articles : []).filter(isArticle);
  const time = (a) => {
    const t = Date.parse(typeof a.updatedAt === "string" ? a.updatedAt : "");
    return Number.isFinite(t) ? t : -Infinity;
  };
  return [...list2].sort((a, b) => time(b) - time(a) || a.title.localeCompare(b.title)).slice(0, Math.max(0, n));
}
function helpPopularArticles(popular, articles, n = 5) {
  if (!Array.isArray(popular)) return null;
  const bySlug = new Map((Array.isArray(articles) ? articles : []).filter(isArticle).map((a) => [a.slug, a]));
  const out = [];
  for (const slug of popular) {
    const a = typeof slug === "string" ? bySlug.get(slug) : void 0;
    if (a && !out.includes(a)) out.push(a);
    if (out.length >= n) break;
  }
  return out;
}

// src/components/was-this-helpful/help-feedback.tsx
import { jsx as jsx13, jsxs as jsxs11 } from "react/jsx-runtime";
function onBody() {
  if (typeof document === "undefined") return false;
  const a = document.activeElement;
  return a === null || a === document.body || a === document.documentElement;
}
function focusInside(root) {
  if (!root || typeof document === "undefined") return false;
  const a = document.activeElement;
  return !!a && root.contains(a);
}
function HelpFeedback({ onFeedback, onNote, copy: copyIn, heading, className }) {
  const copy = resolveHelpCopy(WAS_THIS_HELPFUL_NOTE_DEFAULT_COPY, copyIn);
  const id = React15.useId();
  const [phase, setPhase] = React15.useState("idle");
  const [note, setNote] = React15.useState("");
  const [error, setError] = React15.useState("");
  const textRef = React15.useRef(null);
  const rootRef = React15.useRef(null);
  const statusRef = React15.useRef(null);
  const focusStatus = React15.useRef(false);
  const inFlight = React15.useRef(false);
  const noteEvent = React15.useRef(null);
  const mounted = React15.useRef(true);
  React15.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  React15.useEffect(() => {
    if (phase === "no") textRef.current?.focus();
    if (phase === "yes" || phase === "no-thanks" || phase === "sent") {
      const move = focusStatus.current;
      focusStatus.current = false;
      if (move && (onBody() || focusInside(rootRef.current))) statusRef.current?.focus();
    }
  }, [phase]);
  const answer = (helpful) => {
    if (phase !== "idle") return;
    try {
      onFeedback(helpful, { clientEventId: mintHelpClientEventId() });
    } catch (err) {
      console.error("[rello-ui.was-this-helpful] onFeedback threw", { helpful, err });
    }
    const next = helpful ? "yes" : onNote ? "no" : "no-thanks";
    if (next !== "no") focusStatus.current = focusInside(rootRef.current);
    setPhase(next);
  };
  const send = async () => {
    const text = note.trim().slice(0, HELP_NOTE_MAX_CHARS);
    if (!onNote || text === "" || inFlight.current) return;
    inFlight.current = true;
    const startedInside = focusInside(rootRef.current);
    setPhase("sending");
    setError("");
    if (!noteEvent.current || noteEvent.current.text !== text) noteEvent.current = { text, id: mintHelpClientEventId() };
    let result = null;
    try {
      result = await onNote(text, { clientEventId: noteEvent.current.id });
    } catch (err) {
      console.error("[rello-ui.was-this-helpful] onNote threw", { err });
    }
    inFlight.current = false;
    if (!mounted.current) return;
    if (result && result.ok === true) {
      focusStatus.current = focusInside(rootRef.current) || startedInside && onBody();
      setPhase("sent");
      return;
    }
    const said = result && result.ok === false && typeof result.error === "string" ? result.error.trim() : "";
    if (result && result.ok !== false) console.error("[rello-ui.was-this-helpful] onNote answered something unreadable", { result });
    setError(said || copy.sendFailed);
    setPhase("failed");
  };
  const status = phase === "yes" ? copy.thanksYes : phase === "no-thanks" ? copy.thanksNo : phase === "sending" ? copy.sending : phase === "sent" ? copy.thanksNote : phase === "failed" ? error : "";
  const showButtons = phase === "idle" || phase === "no" || phase === "sending" || phase === "failed";
  const showBox = phase === "no" || phase === "sending" || phase === "failed";
  const chosen = phase === "idle" ? null : phase === "yes" ? "yes" : "no";
  const boxId = `${id}-note`;
  return /* @__PURE__ */ jsxs11("div", { ref: rootRef, className, "data-help-feedback": "", children: [
    /* @__PURE__ */ jsx13(HelpStyles, {}),
    heading,
    showButtons ? /* @__PURE__ */ jsxs11("div", { className: "rha-fbk-row", children: [
      /* @__PURE__ */ jsx13(
        "button",
        {
          type: "button",
          className: "rha-btn",
          onClick: () => answer(true),
          disabled: phase !== "idle",
          "aria-pressed": chosen === "yes",
          children: copy.yes
        }
      ),
      /* @__PURE__ */ jsx13(
        "button",
        {
          type: "button",
          className: "rha-btn",
          onClick: () => answer(false),
          disabled: phase !== "idle",
          "aria-pressed": chosen === "no",
          "aria-expanded": onNote ? showBox : void 0,
          "aria-controls": onNote && showBox ? boxId : void 0,
          children: copy.no
        }
      )
    ] }) : null,
    showBox ? /* @__PURE__ */ jsxs11("div", { id: boxId, children: [
      /* @__PURE__ */ jsx13("label", { className: "rha-fbk-label", htmlFor: `${id}-text`, children: copy.noteLabel }),
      /* @__PURE__ */ jsx13(
        "textarea",
        {
          ref: textRef,
          id: `${id}-text`,
          className: "rha-fbk-text",
          value: note,
          maxLength: HELP_NOTE_MAX_CHARS,
          placeholder: copy.notePlaceholder || void 0,
          onChange: (e) => setNote(e.target.value),
          readOnly: phase === "sending"
        }
      ),
      /* @__PURE__ */ jsx13(
        "button",
        {
          type: "button",
          className: "rha-btn rha-btn--primary",
          onClick: () => void send(),
          disabled: phase === "sending" || note.trim() === "",
          children: phase === "failed" ? copy.retry : phase === "sending" ? copy.sending : copy.send
        }
      )
    ] }) : null,
    /* @__PURE__ */ jsx13("p", { ref: statusRef, tabIndex: -1, className: "rha-fbk-status", role: "status", "aria-live": "polite", "data-tone": phase === "failed" ? "error" : void 0, children: status })
  ] });
}

// src/components/help-article/help-watch.tsx
import * as React16 from "react";
import { Fragment as Fragment8, jsx as jsx14, jsxs as jsxs12 } from "react/jsx-runtime";
function WatchInstead({ video, copy, onPress }) {
  const [enhanced, setEnhanced] = React16.useState(false);
  React16.useEffect(() => setEnhanced(true), []);
  const drawn = readHelpReadyVideo(video);
  if (!drawn) return null;
  const time = readHelpVideoDuration(drawn.ready.durationSeconds);
  const timed = time.status === "ok";
  const same2 = {
    className: "rha-watch",
    "aria-label": timed ? `${copy.watchInstead}, ${copy.runningTimeLabel(time.seconds)}` : void 0,
    children: /* @__PURE__ */ jsxs12(Fragment8, { children: [
      /* @__PURE__ */ jsx14(PlayIcon, {}),
      /* @__PURE__ */ jsx14("span", { children: timed ? `${copy.watchInstead} (${time.text})` : copy.watchInstead })
    ] })
  };
  return enhanced ? /* @__PURE__ */ jsx14("button", { type: "button", onClick: onPress, ...same2 }) : /* @__PURE__ */ jsx14("a", { href: `#${HELP_VIDEO_ANCHOR_ID}`, ...same2 });
}

// src/components/help-article/HelpArticle.tsx
import { Fragment as Fragment9, jsx as jsx15, jsxs as jsxs13 } from "react/jsx-runtime";
function HelpArticle(props) {
  const {
    article,
    images,
    glossary,
    plans,
    userPlanKeys,
    seePlansHref,
    articleHref,
    onFeedback,
    onNote,
    showFeedback = true,
    onMessageUs,
    variant,
    onGoTo,
    onBack,
    articleTitle,
    crumbs,
    shareUrl,
    copy: copyIn,
    quickAnswerCopy,
    planBadgeCopy,
    stepCopy,
    videoCopy,
    glossaryCopy,
    noteCopy,
    className
  } = props;
  const copy = resolveHelpCopy(HELP_ARTICLE_DEFAULT_COPY, copyIn);
  const panel = variant === "panel";
  const uid = React17.useId();
  const titleId = `${uid}-title`;
  const warnOnce = useWarnOnce();
  const startVideo = React17.useRef(null);
  const inline = React17.useMemo(
    () => ({
      glossary: Array.isArray(glossary) ? glossary : [],
      articleHref: typeof articleHref === "function" ? articleHref : null,
      opensInNewTab: copy.opensInNewTab,
      glossaryCopy,
      warnOnce
    }),
    [glossary, articleHref, copy.opensInNewTab, glossaryCopy, warnOnce]
  );
  const valid = !!article && typeof article === "object" && typeof article.slug === "string" && typeof article.title === "string";
  React17.useEffect(() => {
    if (!valid) console.error("[rello-ui.help-article] article is missing its slug or title; nothing shown", { slug: article?.slug });
  }, [valid, article]);
  const [copyStatus, setCopyStatus] = React17.useState("");
  const statusTimer = React17.useRef(null);
  React17.useEffect(() => () => {
    if (statusTimer.current) clearTimeout(statusTimer.current);
  }, []);
  if (!valid) return null;
  const body = Array.isArray(article.body) ? article.body : [];
  const selfHref = articleLink(inline, article.slug);
  const articlePlans = helpArticlePlans(article.plans, plans);
  const settings = {
    variant,
    images: images && typeof images === "object" ? images : {},
    sectionLevel: panel ? 5 : 2,
    idPrefix: panel ? `${uid}-` : "",
    copy,
    stepCopy,
    onGoTo: typeof onGoTo === "function" ? onGoTo : void 0,
    stepNumbers: numberHelpSteps(body)
  };
  const messageUs = () => {
    try {
      onMessageUs();
    } catch (err) {
      console.error("[rello-ui.help-article] onMessageUs threw", { slug: article.slug, err });
    }
  };
  const feedback = (helpful, meta) => {
    try {
      onFeedback(helpful, meta);
    } catch (err) {
      console.error("[rello-ui.help-article] onFeedback threw", { slug: article.slug, helpful, err });
    }
  };
  const badge = /* @__PURE__ */ jsx15(PlanBadge, { plans: articlePlans, allPlans: plans, userPlanKeys, seePlansHref, copy: planBadgeCopy });
  const newTab = /* @__PURE__ */ jsxs13(Fragment9, { children: [
    /* @__PURE__ */ jsx15(ExternalIcon, {}),
    /* @__PURE__ */ jsxs13("span", { className: "rha-sr", children: [
      " ",
      copy.opensInNewTab
    ] })
  ] });
  if (panel) {
    return /* @__PURE__ */ jsxs13("div", { className: cn("rha-root rha-panel", className), "data-variant": "panel", children: [
      /* @__PURE__ */ jsx15(HelpStyles, {}),
      /* @__PURE__ */ jsx15(HelpStyleScope, { children: /* @__PURE__ */ jsxs13(HelpInlineProvider, { value: inline, children: [
        /* @__PURE__ */ jsxs13("div", { className: "rha-bar", children: [
          typeof onBack === "function" ? /* @__PURE__ */ jsxs13("button", { type: "button", onClick: onBack, children: [
            /* @__PURE__ */ jsx15(ChevronLeft, {}),
            copy.back
          ] }) : null,
          selfHref ? /* @__PURE__ */ jsxs13("a", { href: selfHref, target: "_blank", rel: "noopener", children: [
            copy.openFullPage,
            newTab
          ] }) : null
        ] }),
        /* @__PURE__ */ jsxs13("article", { className: "rha-body", "aria-labelledby": titleId, children: [
          /* @__PURE__ */ jsx15(HelpHeading, { level: 4, id: titleId, className: "rha-title", tabIndex: -1, children: article.title }),
          badge,
          /* @__PURE__ */ jsx15(QuickAnswer, { article, copy: quickAnswerCopy, headingLevel: 5 }),
          /* @__PURE__ */ jsx15(HelpBlocks, { blocks: body, settings }),
          selfHref ? /* @__PURE__ */ jsxs13("a", { className: "rha-fullart", href: selfHref, target: "_blank", rel: "noopener", children: [
            copy.seeFullArticle,
            newTab
          ] }) : null
        ] }),
        /* @__PURE__ */ jsx15("div", { className: "rha-still", children: /* @__PURE__ */ jsx15("button", { type: "button", className: "rha-btn", onClick: messageUs, children: copy.messageUs }) })
      ] }) })
    ] });
  }
  const steps = collectHelpSteps(body);
  const lastSteps = body.reduce((at, b, i) => b && b.t === "steps" ? i : at, -1);
  const video = article.video ? /* @__PURE__ */ jsx15(VideoSlot, { video: article.video, title: article.title, copy: videoCopy, startRef: startVideo }) : null;
  const related = (Array.isArray(article.related) ? article.related : []).map((slug) => {
    let title = null;
    try {
      title = articleTitle?.(slug);
    } catch (err) {
      console.error("[rello-ui.help-article] articleTitle threw", { slug, err });
    }
    const href = articleLink(inline, slug);
    return typeof title === "string" && title.trim() !== "" && href ? { slug, title, href } : null;
  }).filter((r) => r !== null);
  const crumbList = (Array.isArray(crumbs) ? crumbs : []).filter((c) => c && typeof c.label === "string" && c.label.trim() !== "");
  const copyLink = async () => {
    let url = typeof shareUrl === "string" && shareUrl.trim() !== "" ? shareUrl : selfHref ?? "";
    try {
      if (url && typeof window !== "undefined") url = new URL(url, window.location.href).toString();
    } catch {
    }
    const say = (words) => {
      setCopyStatus(words);
      if (statusTimer.current) clearTimeout(statusTimer.current);
      statusTimer.current = setTimeout(() => setCopyStatus(""), 6e3);
    };
    try {
      if (!url) throw new Error("no link for this article");
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) throw new Error("clipboard not available");
      await navigator.clipboard.writeText(url);
      say(copy.linkCopied);
    } catch (err) {
      console.error("[rello-ui.help-article] copy link failed", { slug: article.slug, err });
      say(url ? `${copy.copyFailed} ${url}` : copy.copyFailed);
    }
  };
  return /* @__PURE__ */ jsxs13("div", { className: cn("rha-root rha-page", className), "data-variant": "page", children: [
    /* @__PURE__ */ jsx15(HelpStyles, {}),
    /* @__PURE__ */ jsx15(HelpStyleScope, { children: /* @__PURE__ */ jsxs13(HelpInlineProvider, { value: inline, children: [
      crumbList.length > 0 ? /* @__PURE__ */ jsx15("nav", { className: "rha-crumb", "aria-label": copy.breadcrumbLabel, children: /* @__PURE__ */ jsxs13("ol", { children: [
        crumbList.map((c, i) => {
          const href = c.href ? safeHelpHref(c.href) : null;
          return /* @__PURE__ */ jsxs13("li", { children: [
            href ? /* @__PURE__ */ jsx15("a", { href, children: c.label }) : /* @__PURE__ */ jsx15("span", { children: c.label }),
            /* @__PURE__ */ jsx15(ChevronRight, {})
          ] }, i);
        }),
        /* @__PURE__ */ jsx15("li", { "aria-current": "page", children: article.title })
      ] }) }) : null,
      /* @__PURE__ */ jsxs13("div", { className: "rha-grid", children: [
        /* @__PURE__ */ jsxs13("article", { className: "rha-body", "aria-labelledby": titleId, children: [
          /* @__PURE__ */ jsx15(HelpHeading, { level: 1, id: titleId, className: "rha-title", children: article.title }),
          /* @__PURE__ */ jsxs13("div", { className: "rha-meta", children: [
            /* @__PURE__ */ jsx15("span", { children: copy.meta(helpReadMinutes(article.readMinutes), formatHelpUpdated(article.updatedAt)) }),
            /* @__PURE__ */ jsx15(WatchInstead, { video: article.video, copy: resolveHelpCopy(VIDEO_SLOT_DEFAULT_COPY, videoCopy), onPress: () => startVideo.current?.() }),
            badge
          ] }),
          /* @__PURE__ */ jsx15(QuickAnswer, { article, copy: quickAnswerCopy, headingLevel: 2 }),
          /* @__PURE__ */ jsx15(HelpBlocks, { blocks: body, settings, insertAfter: lastSteps >= 0 && video ? { index: lastSteps, node: video } : void 0 }),
          lastSteps < 0 ? video : null,
          showFeedback !== false ? /* @__PURE__ */ jsx15("section", { className: "rha-fb", "aria-labelledby": `${uid}-fb`, children: /* @__PURE__ */ jsx15(
            HelpFeedback,
            {
              onFeedback: feedback,
              onNote: typeof onNote === "function" ? onNote : void 0,
              copy: noteCopy,
              heading: /* @__PURE__ */ jsx15("h2", { id: `${uid}-fb`, className: "rha-fb-h", children: copy.feedbackHeading })
            }
          ) }) : null,
          related.length > 0 ? /* @__PURE__ */ jsxs13(Fragment9, { children: [
            /* @__PURE__ */ jsx15("h2", { className: "rha-h2", children: copy.related }),
            /* @__PURE__ */ jsx15("ul", { className: "rha-related", children: related.map((r) => /* @__PURE__ */ jsx15("li", { children: /* @__PURE__ */ jsxs13("a", { href: r.href, children: [
              r.title,
              /* @__PURE__ */ jsx15(ChevronRight, {})
            ] }) }, r.slug)) })
          ] }) : null
        ] }),
        /* @__PURE__ */ jsxs13("aside", { className: "rha-rail", "aria-label": copy.toolsLabel, children: [
          steps.length > 0 ? /* @__PURE__ */ jsxs13("nav", { className: "rha-toc", "aria-labelledby": `${uid}-toc`, children: [
            /* @__PURE__ */ jsx15("p", { id: `${uid}-toc`, className: "rha-toc-h", children: copy.onThisPage }),
            /* @__PURE__ */ jsx15("ol", { children: steps.map((st) => /* @__PURE__ */ jsx15("li", { children: /* @__PURE__ */ jsx15("a", { href: `#${helpStepAnchorId(st.n)}`, children: st.title }) }, st.n)) })
          ] }) : null,
          /* @__PURE__ */ jsxs13("button", { type: "button", className: "rha-btn", onClick: () => void copyLink(), children: [
            /* @__PURE__ */ jsx15(LinkIcon, {}),
            copy.copyLink
          ] }),
          /* @__PURE__ */ jsx15("button", { type: "button", className: "rha-btn rha-btn--primary", onClick: messageUs, children: copy.messageUs }),
          /* @__PURE__ */ jsx15("p", { className: "rha-status", role: "status", "aria-live": "polite", children: copyStatus })
        ] })
      ] })
    ] }) })
  ] });
}

// src/components/help-center-home/HelpCenterHome.tsx
import * as React20 from "react";

// src/components/help-search/HelpSearch.tsx
import * as React19 from "react";

// src/components/help-center-home/help-home-styles.tsx
import * as React18 from "react";
import { jsx as jsx16, jsxs as jsxs14 } from "react/jsx-runtime";
var BRAND2 = "var(--brand-primary, #3B5998)";
var ON_BRAND2 = "var(--brand-primary-foreground, #FFFFFF)";
var TEXT2 = "var(--foreground, #111827)";
var MUTED2 = "var(--secondary-text, var(--muted-foreground, #6B7280))";
var CARD2 = "var(--card-background, #FFFFFF)";
var BORDER2 = "var(--card-border, #E5E7EB)";
var SOFT2 = "var(--row-background, #F9FAFB)";
var HEAD2 = "var(--font-heading, Montserrat), system-ui, sans-serif";
var TINT = "var(--help-tint, #EEF4FB)";
var DONE = "var(--success, #16A34A)";
var HELP_HOME_CSS = `
/* search (M1 hero, M3 panel) */
.rhs{position:relative}
.rhs-box{position:relative}
.rhs-box>.rha-ic{position:absolute;left:16px;top:22px;transform:translateY(-50%);font-size:20px;color:${MUTED2};pointer-events:none}
.rhs-box input{display:block;width:100%;min-height:44px;height:56px;padding:0 16px 0 48px;border:1px solid ${BORDER2};border-radius:10px;background:${CARD2};color:${TEXT2};font:inherit;font-size:17px;-webkit-appearance:none;appearance:none}
.rhs-box input::placeholder{color:${MUTED2}}
.rhs-box input:focus-visible{outline:2px solid ${BRAND2};outline-offset:2px}
.rhs-box input::-webkit-search-cancel-button{cursor:pointer}
.rhs--popup .rhs-box>.rha-ic{top:28px}
.rhs--inline .rhs-box input{height:44px;font-size:15px;padding-left:40px;border-radius:8px}
.rhs--inline .rhs-box>.rha-ic{left:14px;top:22px;font-size:17px}
.rhs-results--popup{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:var(--z-dropdown, 30);padding:6px;border:1px solid ${BORDER2};border-radius:10px;background:${CARD2};color:${TEXT2};box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1));max-height:min(420px, 60vh);overflow:auto}
.rhs-results[hidden]{display:none}
.rhs-results--inline{margin-top:12px}
.rhs-results-h{margin:0 0 4px;font-size:13px;font-weight:700;color:${TEXT2}}
.rhs-list{margin:0;padding:0;list-style:none}
.rhs-list[hidden]{display:none}
.rhs-opt{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:8px 10px;border-radius:8px;cursor:pointer}
.rhs-results--inline .rhs-opt{border-radius:0;border-top:1px solid ${BORDER2};padding:8px 2px}
.rhs-opt:hover,.rhs-opt[data-active]{background:${SOFT2}}
.rhs-opt[data-active]{outline:2px solid ${BRAND2};outline-offset:-2px}
.rhs-opt-text{display:flex;flex-direction:column;min-width:0}
.rhs-opt-title{font-size:16px;font-weight:600;line-height:1.35;color:${TEXT2}}
.rhs-results--inline .rhs-opt-title{font-size:14px;color:${BRAND2}}
.rhs-opt-topic{font-size:13px;color:${MUTED2};line-height:1.3}
.rhs-opt mark{background:var(--help-mark, #FDE68A);color:inherit;border-radius:3px;padding:0 1px}
.rhs-opt>.rha-ic{color:${MUTED2};font-size:14px}
.rhs-zero{margin:0;padding:10px;font-size:15px;line-height:1.5;color:${TEXT2}}
.rhs-results--inline .rhs-zero{padding:8px 0}
.rhs-try{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px;font-size:15px}
.rhs-chip{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid ${BORDER2};border-radius:999px;background:${CARD2};color:${BRAND2};font:inherit;font-size:15px;font-weight:600;cursor:pointer}
.rhs-chip:hover{background:${TINT}}
/* home (M1) */
.rhh{max-width:1040px;margin:0 auto;font-size:16px;line-height:1.5}
.rhh-hero{padding:28px 28px 24px;border-radius:14px;background:${BRAND2};color:${ON_BRAND2}}
.rhh-hero h1{margin:0;font:700 32px/1.2 ${HEAD2};color:${ON_BRAND2}}
.rhh-hero>p{margin:6px 0 18px;font-size:17px;color:${ON_BRAND2};opacity:.9}
.rhh-hero .rhs-try>span{color:${ON_BRAND2}}
.rhh-hero .rhs-chip{border-color:transparent}
.rhh-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;margin-top:20px;align-items:start}
.rhh-row--wide{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)}
.rhh-card{padding:20px;border:1px solid ${BORDER2};border-radius:14px;background:${CARD2};color:${TEXT2}}
.rhh-card h2,.rhh-h2{margin:0;font:700 19px/1.3 ${HEAD2};color:${TEXT2}}
.rhh-h2{margin:28px 0 12px}
.rhh-sh{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
.rhh-pill{display:inline-flex;align-items:center;font-size:13px;font-weight:600;border-radius:999px;padding:3px 10px;background:${TINT};color:${BRAND2}}
.rhh-intro{margin:8px 0 10px;font-size:15px;color:${MUTED2}}
.rhh-bar{height:8px;border-radius:999px;background:var(--neutral-100, #E5E7EB);overflow:hidden;margin-bottom:8px}
.rhh-bar>i{display:block;height:100%;border-radius:999px;background:${DONE}}
.rhh-steps{margin:0;padding:0;list-style:none}
.rhh-step a,.rhh-step>span{display:flex;align-items:center;gap:12px;min-height:48px;padding:4px 8px;border-radius:8px;color:${TEXT2};text-decoration:none;font-size:16px}
.rhh-step a:hover{background:${SOFT2};text-decoration:underline}
.rhh-dot{flex:none;display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;border:2px solid var(--neutral-200, #CBD5E1);font-size:12px;font-weight:700;color:${MUTED2}}
.rhh-step[data-done] .rhh-dot{border-color:${DONE};background:${DONE};color:#FFFFFF}
.rhh-dot svg{width:14px;height:14px;stroke-width:3}
.rhh-guide{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-top:6px;color:${BRAND2};font-weight:600;text-decoration:none}
.rhh-guide:hover{text-decoration:underline}
.rhh-links{margin:8px 0 0;padding:0;list-style:none}
.rhh-links li{border-top:1px solid ${BORDER2}}
.rhh-links a{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:4px 0;color:${TEXT2};text-decoration:none;font-size:16px}
.rhh-links a:hover{color:${BRAND2};text-decoration:underline}
.rhh-links .rha-ic{color:${MUTED2};font-size:14px}
.rhh-links small{flex:none;font-size:13px;color:${MUTED2}}
.rhh-topics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.rhh-topic{display:flex;flex-direction:column;padding:18px}
.rhh-topic h3{margin:0;font:700 18px/1.3 ${HEAD2};color:${TEXT2}}
.rhh-topic>p{margin:2px 0 6px;font-size:14px;color:${MUTED2}}
.rhh-topic .rhh-links{margin-bottom:8px}
.rhh-topic .rhh-links a{font-size:15px;color:var(--neutral-800, #1F2937)}
.rhh-all{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;min-height:44px;margin-top:auto;padding:0;border:0;background:none;color:${TEXT2};font:inherit;font-size:14px;font-weight:700;text-decoration:none;cursor:pointer}
.rhh-all:hover{color:${BRAND2};text-decoration:underline}
.rhh-words{margin:8px 0 0;display:grid;grid-template-columns:minmax(90px,auto) minmax(0,1fr);gap:0 16px}
.rhh-words dt,.rhh-words dd{margin:0;padding:10px 0;border-top:1px solid ${BORDER2};font-size:15px}
.rhh-words dd{color:${MUTED2};font-size:14px}
.rhh-stuck{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:20px;padding:18px 20px;border-radius:14px;background:var(--help-soft, #EEF1F6)}
.rhh-stuck h2{margin:0;font:700 19px/1.3 ${HEAD2};color:${TEXT2}}
.rhh-stuck p{margin:4px 0 0;font-size:15px;color:${MUTED2}}
.rhh-stuck a{color:${BRAND2}}
.rhh-foot{margin:20px 0 0;font-size:13px;color:${MUTED2};text-align:center}
@container rha (max-width: 860px){.rhh-topics{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container rha (max-width: 639.98px){
 .rhh-row,.rhh-row--wide,.rhh-topics{grid-template-columns:minmax(0,1fr)}
 .rhh-hero{padding:20px 16px}
 .rhh-hero h1{font-size:26px}
 .rhh-words{grid-template-columns:minmax(0,1fr)}
 .rhh-words dd{border-top:0;padding-top:0}
}
/* the bubble's Help tab (M3) */
.rht{display:flex;flex-direction:column;min-height:100%;padding:12px 16px 0;font-size:14px;line-height:1.5}
.rht-h{margin:16px 0 4px;font-size:13px;font-weight:700;color:${TEXT2}}
.rht-list{margin:0;padding:0;list-style:none}
.rht-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:52px;padding:8px 2px;border:0;border-top:1px solid ${BORDER2};background:none;color:${TEXT2};font:inherit;text-align:left;cursor:pointer}
.rht-item:hover{background:${SOFT2}}
.rht-item b{display:block;font-size:14px;font-weight:600;line-height:1.35;color:${BRAND2}}
.rht-item small{display:block;font-size:12px;color:${MUTED2}}
.rht-item .rha-ic{color:${MUTED2};font-size:14px}
.rht-browse{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin:12px 0;color:${TEXT2};font-weight:600;text-decoration:none}
.rht-browse:hover{color:${BRAND2};text-decoration:underline}
.rht-msg{position:sticky;bottom:0;margin:auto -16px 0;padding:10px 16px;background:${CARD2};border-top:1px solid ${BORDER2}}
.rht-msg .rha-btn{width:100%}
`;
var HelpHomeStyleContext = React18.createContext(false);
function HelpHomeStyles() {
  const inside = React18.useContext(HelpHomeStyleContext);
  if (inside) return null;
  return /* @__PURE__ */ jsx16("style", { "data-rello-help-home-css": "", children: HELP_HOME_CSS });
}
function HelpHomeStyleScope({ children }) {
  return /* @__PURE__ */ jsx16(HelpHomeStyleContext.Provider, { value: true, children });
}
var P2 = { viewBox: "0 0 24 24", "aria-hidden": true, focusable: false, className: "rha-ic" };
var SearchIcon = () => /* @__PURE__ */ jsxs14("svg", { ...P2, children: [
  /* @__PURE__ */ jsx16("circle", { cx: "11", cy: "11", r: "7" }),
  /* @__PURE__ */ jsx16("path", { d: "M20 20l-3.5-3.5" })
] });
var CheckIcon = () => /* @__PURE__ */ jsx16("svg", { ...P2, children: /* @__PURE__ */ jsx16("path", { d: "M5 13l4 4L19 7" }) });

// src/components/help-search/HelpSearch.tsx
import { jsx as jsx17, jsxs as jsxs15 } from "react/jsx-runtime";
function setRef(ref, value) {
  if (typeof ref === "function") ref(value);
  else if (ref && typeof ref === "object") ref.current = value;
}
function HelpSearch({
  search,
  onPick,
  topicTitle,
  onZeroResults,
  suggestions,
  layout = "popup",
  onQueryChange,
  copy: copyIn,
  className,
  inputRef
}) {
  const copy = resolveHelpCopy(HELP_SEARCH_DEFAULT_COPY, copyIn);
  const id = React19.useId();
  const listId = `${id}-list`;
  const inline = layout === "inline";
  const [query, setQuery] = React19.useState("");
  const [open, setOpen] = React19.useState(false);
  const [inlineClosed, setInlineClosed] = React19.useState(false);
  const [active, setActive] = React19.useState(-1);
  const rootRef = React19.useRef(null);
  const boxRef = React19.useRef(null);
  const reported = React19.useRef(/* @__PURE__ */ new Set());
  const found = React19.useMemo(() => {
    if (!helpSearchCanRun(query)) return { hits: [], reason: "too-short" };
    if (typeof search !== "function") {
      console.error("[rello-ui.help-search] no search function; nothing can be searched");
      return { hits: [], reason: "unavailable" };
    }
    try {
      const raw = search(query.trim());
      return { hits: readHelpHits(raw), reason: helpSearchReason(raw) };
    } catch (err) {
      console.error("[rello-ui.help-search] search threw", { query, err });
      return { hits: [], reason: "unavailable" };
    }
  }, [search, query]);
  const canRun = helpSearchCanRun(query);
  const hits = found.hits;
  const showing = canRun && (inline ? !inlineClosed : open);
  const expanded = showing && hits.length > 0;
  const activeId = expanded && active >= 0 && active < hits.length ? `${id}-opt-${active}` : void 0;
  const change = (q) => {
    setQuery(q);
    setActive(-1);
    setOpen(true);
    setInlineClosed(false);
    try {
      onQueryChange?.(q);
    } catch (err) {
      console.error("[rello-ui.help-search] onQueryChange threw", { err });
    }
  };
  const reportMiss = () => {
    if (typeof onZeroResults !== "function") return;
    if (!(canRun && found.reason === "no-match")) return;
    const key = helpSearchQueryKey(query);
    if (key === "" || reported.current.has(key)) return;
    reported.current.add(key);
    try {
      onZeroResults(key, { clientEventId: mintHelpClientEventId() });
    } catch (err) {
      console.error("[rello-ui.help-search] onZeroResults threw", { query: key, err });
    }
  };
  const pick = (hit) => {
    setOpen(false);
    setActive(-1);
    try {
      onPick(hit.slug);
    } catch (err) {
      console.error("[rello-ui.help-search] onPick threw", { slug: hit.slug, err });
    }
  };
  const onKeyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!canRun || hits.length === 0) return;
      e.preventDefault();
      setOpen(true);
      setInlineClosed(false);
      const n = hits.length;
      setActive((a) => e.key === "ArrowDown" ? (a + 1 + n) % n : a <= 0 ? n - 1 : a - 1);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (expanded && active >= 0 && hits[active]) {
        pick(hits[active]);
        return;
      }
      reportMiss();
      return;
    }
    if (e.key === "Escape") {
      if (showing) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        setInlineClosed(true);
        setActive(-1);
      } else if (query !== "") {
        e.preventDefault();
        e.stopPropagation();
        change("");
        setOpen(false);
      }
    }
  };
  const onBlur = (e) => {
    reportMiss();
    const next = e.relatedTarget;
    if (!next || !rootRef.current?.contains(next)) {
      setOpen(false);
      setActive(-1);
    }
  };
  const live = !canRun ? "" : found.reason === "unavailable" ? copy.unavailable : hits.length > 0 ? copy.resultsCount(hits.length) : copy.zeroResults(query.trim());
  const list2 = /* @__PURE__ */ jsxs15("div", { className: cn("rhs-results", inline ? "rhs-results--inline" : "rhs-results--popup"), hidden: !showing, children: [
    inline && hits.length > 0 ? /* @__PURE__ */ jsx17("p", { className: "rhs-results-h", id: `${id}-h`, children: copy.resultsHeading }) : null,
    /* @__PURE__ */ jsx17("ul", { id: listId, role: "listbox", "aria-label": copy.resultsHeading, className: "rhs-list", hidden: !expanded, children: hits.map((h, i) => {
      const topic = (() => {
        try {
          const t = topicTitle(h.topic);
          return typeof t === "string" && t.trim() !== "" ? t : null;
        } catch (err) {
          console.error("[rello-ui.help-search] topicTitle threw", { topic: h.topic, err });
          return null;
        }
      })();
      return /* @__PURE__ */ jsxs15(
        "li",
        {
          id: `${id}-opt-${i}`,
          role: "option",
          "aria-selected": i === active,
          className: "rhs-opt",
          "data-active": i === active ? "" : void 0,
          onMouseDown: (e) => e.preventDefault(),
          onClick: () => pick(h),
          children: [
            /* @__PURE__ */ jsxs15("span", { className: "rhs-opt-text", children: [
              /* @__PURE__ */ jsx17("span", { className: "rhs-opt-title", children: helpHighlight(h.title, h.matchedTerms).map((piece, k) => piece.mark ? /* @__PURE__ */ jsx17("mark", { children: piece.text }, k) : /* @__PURE__ */ jsx17(React19.Fragment, { children: piece.text }, k)) }),
              topic ? /* @__PURE__ */ jsx17("span", { className: "rhs-opt-topic", children: topic }) : null
            ] }),
            inline ? /* @__PURE__ */ jsx17(ChevronRight, {}) : null
          ]
        },
        h.slug
      );
    }) }),
    showing && hits.length === 0 ? /* @__PURE__ */ jsx17("p", { className: "rhs-zero", "data-reason": found.reason, children: found.reason === "unavailable" ? copy.unavailable : copy.zeroResults(query.trim()) }) : null
  ] });
  const chips = (Array.isArray(suggestions) ? suggestions : []).filter((s) => typeof s === "string" && s.trim() !== "");
  return /* @__PURE__ */ jsxs15("div", { ref: rootRef, className: cn("rha-root rhs", inline ? "rhs--inline" : "rhs--popup", className), children: [
    /* @__PURE__ */ jsx17(HelpStyles, {}),
    /* @__PURE__ */ jsx17(HelpHomeStyles, {}),
    /* @__PURE__ */ jsxs15("div", { className: "rhs-box", children: [
      /* @__PURE__ */ jsx17("label", { className: "rha-sr", htmlFor: `${id}-q`, children: copy.label }),
      /* @__PURE__ */ jsx17(SearchIcon, {}),
      /* @__PURE__ */ jsx17(
        "input",
        {
          ref: (el) => {
            boxRef.current = el;
            setRef(inputRef, el);
          },
          id: `${id}-q`,
          type: "search",
          role: "combobox",
          "aria-expanded": expanded,
          "aria-controls": listId,
          "aria-autocomplete": "list",
          "aria-activedescendant": activeId,
          autoComplete: "off",
          spellCheck: false,
          placeholder: copy.placeholder,
          value: query,
          onChange: (e) => change(e.target.value),
          onKeyDown,
          onFocus: () => setOpen(true),
          onBlur
        }
      ),
      list2
    ] }),
    chips.length > 0 ? /* @__PURE__ */ jsxs15("div", { className: "rhs-try", children: [
      /* @__PURE__ */ jsx17("span", { children: copy.tryLabel }),
      chips.map((s) => /* @__PURE__ */ jsx17(
        "button",
        {
          type: "button",
          className: "rhs-chip",
          onClick: () => {
            change(s);
            boxRef.current?.focus();
          },
          children: s
        },
        s
      ))
    ] }) : null,
    /* @__PURE__ */ jsx17("p", { className: "rha-sr", role: "status", "aria-live": "polite", children: live })
  ] });
}
HelpSearch.displayName = "HelpSearch";

// src/components/help-center-home/HelpCenterHome.tsx
import { Fragment as Fragment12, jsx as jsx18, jsxs as jsxs16 } from "react/jsx-runtime";
var isArticle2 = (a) => !!a && typeof a === "object" && typeof a.slug === "string" && typeof a.title === "string";
function HelpCenterHome(props) {
  const {
    bundle,
    search,
    startHere,
    popular,
    articleHref,
    onMessageUs,
    footer,
    onOpenArticle,
    onZeroResults,
    suggestions,
    topicHref,
    now,
    copy: copyIn,
    searchCopy,
    className
  } = props;
  const copy = resolveHelpCopy(HELP_CENTER_HOME_DEFAULT_COPY, copyIn);
  const uid = React20.useId();
  const [openTopics, setOpenTopics] = React20.useState(() => /* @__PURE__ */ new Set());
  const names = bundle && typeof bundle === "object" && bundle.names && typeof bundle.names === "object" ? bundle.names : null;
  const articles = React20.useMemo(() => Array.isArray(bundle?.articles) ? bundle.articles.filter(isArticle2) : [], [bundle]);
  const bySlug = React20.useMemo(() => new Map(articles.map((a) => [a.slug, a])), [articles]);
  const topics = React20.useMemo(
    () => (Array.isArray(bundle?.topics) ? bundle.topics : []).filter((t) => !!t && typeof t.key === "string" && typeof t.title === "string").sort((a, b) => (Number.isFinite(a.order) ? a.order : 0) - (Number.isFinite(b.order) ? b.order : 0)),
    [bundle]
  );
  const topicTitle = React20.useCallback((key) => topics.find((t) => t.key === key)?.title ?? null, [topics]);
  const href = (slug) => {
    try {
      return safeHelpHref(articleHref(slug));
    } catch (err) {
      console.error("[rello-ui.help-center-home] articleHref threw", { slug, err });
      return null;
    }
  };
  const open = (slug) => {
    if (typeof onOpenArticle === "function") {
      onOpenArticle(slug);
      return;
    }
    const to = href(slug);
    if (to && typeof window !== "undefined") window.location.assign(to);
    else console.error("[rello-ui.help-center-home] no link for a chosen search result", { slug });
  };
  const messageUs = () => {
    try {
      onMessageUs();
    } catch (err) {
      console.error("[rello-ui.help-center-home] onMessageUs threw", { err });
    }
  };
  const steps = startHere && Array.isArray(startHere.steps) ? startHere.steps.filter((s) => !!s && typeof s.label === "string" && s.label.trim() !== "") : [];
  const doneCount = steps.filter((s) => s.done === true).length;
  const guideHref = startHere && typeof startHere.guideSlug === "string" && startHere.guideSlug !== "" ? href(startHere.guideSlug) : null;
  const startCard = startHere && steps.length > 0 ? /* @__PURE__ */ jsxs16("section", { className: "rhh-card", "aria-labelledby": `${uid}-start`, children: [
    /* @__PURE__ */ jsxs16("div", { className: "rhh-sh", children: [
      /* @__PURE__ */ jsx18("h2", { id: `${uid}-start`, children: copy.startHereTitle }),
      typeof startHere.planName === "string" && startHere.planName.trim() !== "" ? /* @__PURE__ */ jsx18("span", { className: "rhh-pill", children: copy.yourPlan(startHere.planName) }) : null
    ] }),
    /* @__PURE__ */ jsxs16("p", { className: "rhh-intro", children: [
      copy.startHereIntro,
      " ",
      copy.stepsDone(doneCount, steps.length)
    ] }),
    /* @__PURE__ */ jsx18("div", { className: "rhh-bar", role: "progressbar", "aria-label": copy.startHereTitle, "aria-valuemin": 0, "aria-valuemax": steps.length, "aria-valuenow": doneCount, "aria-valuetext": copy.stepsDone(doneCount, steps.length), children: /* @__PURE__ */ jsx18("i", { style: { width: `${steps.length ? Math.round(doneCount / steps.length * 100) : 0}%` } }) }),
    /* @__PURE__ */ jsx18("ol", { className: "rhh-steps", children: steps.map((s, i) => {
      const to = typeof s.articleSlug === "string" && s.articleSlug !== "" ? href(s.articleSlug) : null;
      const inner = /* @__PURE__ */ jsxs16(Fragment12, { children: [
        /* @__PURE__ */ jsx18("span", { className: "rhh-dot", "aria-hidden": "true", children: s.done === true ? /* @__PURE__ */ jsx18(CheckIcon, {}) : i + 1 }),
        /* @__PURE__ */ jsxs16("span", { children: [
          s.label,
          s.done === true ? /* @__PURE__ */ jsxs16("span", { className: "rha-sr", children: [
            " ",
            copy.stepDone
          ] }) : null
        ] })
      ] });
      return /* @__PURE__ */ jsx18("li", { className: "rhh-step", "data-done": s.done === true ? "" : void 0, children: to ? /* @__PURE__ */ jsx18("a", { href: to, children: inner }) : /* @__PURE__ */ jsx18("span", { children: inner }) }, `${i}-${s.label}`);
    }) }),
    guideHref ? /* @__PURE__ */ jsxs16("a", { className: "rhh-guide", href: guideHref, children: [
      copy.readFullGuide,
      /* @__PURE__ */ jsx18(ChevronRight, {})
    ] }) : null
  ] }) : null;
  const popularList = helpPopularArticles(popular, articles, 5);
  const popularCard = popularList && popularList.length > 0 ? /* @__PURE__ */ jsxs16("section", { className: "rhh-card", "aria-labelledby": `${uid}-pop`, children: [
    /* @__PURE__ */ jsx18("h2", { id: `${uid}-pop`, children: copy.popularTitle }),
    /* @__PURE__ */ jsx18("ul", { className: "rhh-links", children: popularList.map((a) => {
      const to = href(a.slug);
      return to ? /* @__PURE__ */ jsx18("li", { children: /* @__PURE__ */ jsxs16("a", { href: to, children: [
        a.title,
        /* @__PURE__ */ jsx18(ChevronRight, {})
      ] }) }, a.slug) : null;
    }) })
  ] }) : null;
  const topicCards = topics.map((t) => {
    const inTopic = articles.filter((a) => a.topic === t.key);
    const featured = (Array.isArray(t.featured) ? t.featured : []).map((s) => bySlug.get(s)).filter((a) => !!a && a.topic === t.key);
    const shortList = (featured.length > 0 ? featured : inTopic).slice(0, 3);
    const expanded = openTopics.has(t.key);
    const shown = expanded ? [...shortList, ...inTopic.filter((a) => !shortList.includes(a))] : shortList;
    if (shown.length === 0) return null;
    let topicLink = null;
    if (typeof topicHref === "function") {
      try {
        topicLink = safeHelpHref(topicHref(t.key));
      } catch (err) {
        console.error("[rello-ui.help-center-home] topicHref threw", { topic: t.key, err });
      }
    }
    const listId = `${uid}-t-${t.key}`;
    return /* @__PURE__ */ jsxs16("section", { className: "rhh-card rhh-topic", "aria-labelledby": `${listId}-h`, children: [
      /* @__PURE__ */ jsx18("h3", { id: `${listId}-h`, children: t.title }),
      typeof t.blurb === "string" && t.blurb.trim() !== "" ? /* @__PURE__ */ jsx18("p", { children: t.blurb }) : null,
      /* @__PURE__ */ jsx18("ul", { className: "rhh-links", id: listId, children: shown.map((a) => {
        const to = href(a.slug);
        return to ? /* @__PURE__ */ jsx18("li", { children: /* @__PURE__ */ jsx18("a", { href: to, children: a.title }) }, a.slug) : null;
      }) }),
      topicLink ? /* @__PURE__ */ jsxs16("a", { className: "rhh-all", href: topicLink, children: [
        copy.allArticles,
        /* @__PURE__ */ jsx18(ChevronRight, {})
      ] }) : inTopic.length > shortList.length ? /* @__PURE__ */ jsxs16(
        "button",
        {
          type: "button",
          className: "rhh-all",
          "aria-expanded": expanded,
          "aria-controls": listId,
          onClick: () => setOpenTopics((prev) => {
            const next = new Set(prev);
            if (next.has(t.key)) next.delete(t.key);
            else next.add(t.key);
            return next;
          }),
          children: [
            expanded ? copy.fewerArticles : copy.allArticles,
            /* @__PURE__ */ jsx18(ChevronRight, {})
          ]
        }
      ) : null
    ] }, t.key);
  });
  const anyTopic = topicCards.some((c) => c !== null);
  const recent = helpRecentArticles(articles, 5);
  const words = (Array.isArray(bundle?.glossary) ? bundle.glossary : []).filter((g) => !!g && typeof g.term === "string" && typeof g.meaning === "string").slice(0, 4);
  const supportName = names && typeof names.supportName === "string" && names.supportName.trim() !== "" ? names.supportName : null;
  const supportEmail = helpSupportEmail(names?.supportEmail);
  React20.useEffect(() => {
    if (!supportEmail) console.error("[rello-ui.help-center-home] the bundle's names.supportEmail is not an address; it is left out", { supportEmail: names?.supportEmail });
  }, [supportEmail, names?.supportEmail]);
  const sha7 = helpSha7(footer?.commit);
  let nowMs = Date.now();
  try {
    if (typeof now === "function") nowMs = now();
  } catch (err) {
    console.error("[rello-ui.help-center-home] now threw", { err });
  }
  const minutes = helpAgeMinutes(footer?.builtAt, nowMs);
  const footerLine = sha7 ? copy.footer(sha7, minutes === null ? null : copy.age(minutes)) : null;
  const appName = names && typeof names.app === "string" && names.app.trim() !== "" ? names.app : null;
  return /* @__PURE__ */ jsxs16("div", { className: cn("rha-root rhh", className), children: [
    /* @__PURE__ */ jsx18(HelpStyles, {}),
    /* @__PURE__ */ jsx18(HelpHomeStyles, {}),
    /* @__PURE__ */ jsx18(HelpStyleScope, { children: /* @__PURE__ */ jsxs16(HelpHomeStyleScope, { children: [
      /* @__PURE__ */ jsxs16("header", { className: "rhh-hero", children: [
        /* @__PURE__ */ jsx18("h1", { children: copy.title }),
        appName ? /* @__PURE__ */ jsx18("p", { children: copy.subtitle(appName) }) : null,
        /* @__PURE__ */ jsx18(HelpSearch, { search, onPick: open, topicTitle, onZeroResults, suggestions, copy: searchCopy })
      ] }),
      startCard || popularCard ? /* @__PURE__ */ jsxs16("div", { className: cn("rhh-row", startCard && popularCard ? "rhh-row--wide" : ""), children: [
        startCard,
        popularCard
      ] }) : null,
      anyTopic ? /* @__PURE__ */ jsxs16("section", { "aria-labelledby": `${uid}-topics`, children: [
        /* @__PURE__ */ jsx18("h2", { className: "rhh-h2", id: `${uid}-topics`, children: copy.topicsTitle }),
        /* @__PURE__ */ jsx18("div", { className: "rhh-topics", children: topicCards })
      ] }) : null,
      recent.length > 0 || words.length > 0 ? /* @__PURE__ */ jsxs16("div", { className: "rhh-row", children: [
        recent.length > 0 ? /* @__PURE__ */ jsxs16("section", { className: "rhh-card", "aria-labelledby": `${uid}-recent`, children: [
          /* @__PURE__ */ jsx18("h2", { id: `${uid}-recent`, children: copy.recentTitle }),
          /* @__PURE__ */ jsx18("ul", { className: "rhh-links", children: recent.map((a) => {
            const to = href(a.slug);
            const date = formatHelpShortDate(a.updatedAt);
            return to ? /* @__PURE__ */ jsx18("li", { children: /* @__PURE__ */ jsxs16("a", { href: to, children: [
              /* @__PURE__ */ jsx18("span", { children: a.title }),
              date ? /* @__PURE__ */ jsx18("small", { children: copy.updated(date) }) : null
            ] }) }, a.slug) : null;
          }) })
        ] }) : null,
        words.length > 0 ? /* @__PURE__ */ jsxs16("section", { className: "rhh-card", "aria-labelledby": `${uid}-words`, children: [
          /* @__PURE__ */ jsx18("h2", { id: `${uid}-words`, children: copy.wordsTitle }),
          /* @__PURE__ */ jsx18("dl", { className: "rhh-words", children: words.map((g) => /* @__PURE__ */ jsxs16(React20.Fragment, { children: [
            /* @__PURE__ */ jsx18("dt", { children: g.term }),
            /* @__PURE__ */ jsx18("dd", { children: g.meaning })
          ] }, g.term)) })
        ] }) : null
      ] }) : null,
      /* @__PURE__ */ jsxs16("section", { className: "rhh-stuck", "aria-labelledby": `${uid}-stuck`, children: [
        /* @__PURE__ */ jsxs16("div", { children: [
          /* @__PURE__ */ jsx18("h2", { id: `${uid}-stuck`, children: copy.stuckTitle }),
          /* @__PURE__ */ jsxs16("p", { children: [
            supportName ? copy.stuckText(supportName) : null,
            supportEmail ? /* @__PURE__ */ jsxs16(Fragment12, { children: [
              supportName ? " " : null,
              copy.writeTo,
              " ",
              /* @__PURE__ */ jsx18("a", { href: `mailto:${supportEmail}`, children: supportEmail }),
              "."
            ] }) : null
          ] })
        ] }),
        /* @__PURE__ */ jsx18("button", { type: "button", className: "rha-btn rha-btn--primary", onClick: messageUs, children: copy.messageUs })
      ] }),
      footerLine ? /* @__PURE__ */ jsxs16("p", { className: "rhh-foot", "data-stale": footer?.stale === true ? "" : void 0, children: [
        footerLine,
        footer?.stale === true ? ` ${copy.footerStale}` : null
      ] }) : null
    ] }) })
  ] });
}
HelpCenterHome.displayName = "HelpCenterHome";

// src/components/help-tab/HelpTab.tsx
import * as React21 from "react";
import { jsx as jsx19, jsxs as jsxs17 } from "react/jsx-runtime";
var isArticle3 = (a) => !!a && typeof a === "object" && typeof a.slug === "string" && typeof a.title === "string";
function HelpTab(props) {
  const {
    api,
    articles,
    allArticles,
    images,
    glossary,
    plans,
    userPlanKeys,
    seePlansHref,
    search,
    fullPageHref,
    centerHref,
    topics,
    onArticleOpen,
    onHandoff,
    openSlug,
    onOpenSlugChange,
    onGoTo,
    onZeroResults,
    copy: copyIn,
    searchCopy,
    articleCopy,
    quickAnswerCopy,
    planBadgeCopy,
    stepCopy,
    videoCopy,
    glossaryCopy,
    className
  } = props;
  const copy = resolveHelpCopy(HELP_TAB_DEFAULT_COPY, copyIn);
  const uid = React21.useId();
  const controlled = openSlug !== void 0;
  const [ownSlug, setOwnSlug] = React21.useState(null);
  const [searching, setSearching] = React21.useState(false);
  const rootRef = React21.useRef(null);
  const searchRef = React21.useRef(null);
  const pressed = React21.useRef(null);
  const openedFrom = React21.useRef(null);
  const settledView = React21.useRef(void 0);
  const warned = React21.useRef(/* @__PURE__ */ new Set());
  const pageList = React21.useMemo(() => Array.isArray(articles) ? articles.filter(isArticle3) : [], [articles]);
  const all = React21.useMemo(() => {
    const m = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(allArticles) ? allArticles : []) if (isArticle3(a)) m.set(a.slug, a);
    for (const a of pageList) if (!m.has(a.slug)) m.set(a.slug, a);
    return m;
  }, [allArticles, pageList]);
  const topicTitle = React21.useCallback(
    (key) => Array.isArray(topics) ? topics.find((t) => t && t.key === key)?.title ?? null : null,
    [topics]
  );
  const wanted = controlled ? typeof openSlug === "string" && openSlug !== "" ? openSlug : null : ownSlug;
  const shown = wanted ? all.get(wanted) ?? null : null;
  React21.useEffect(() => {
    if (wanted && !shown && !warned.current.has(wanted)) {
      warned.current.add(wanted);
      console.warn("[rello-ui.help-tab] no article has this slug; showing the list", { slug: wanted });
    }
  }, [wanted, shown]);
  const setOpen = (slug) => {
    if (controlled) {
      if (typeof onOpenSlugChange !== "function") {
        console.warn("[rello-ui.help-tab] openSlug is set but onOpenSlugChange is missing; nothing changes", { slug });
        return;
      }
      try {
        onOpenSlugChange(slug);
      } catch (err) {
        console.error("[rello-ui.help-tab] onOpenSlugChange threw", { slug, err });
      }
      return;
    }
    setOwnSlug(slug);
  };
  const open = (slug, from) => {
    pressed.current = { view: slug };
    openedFrom.current = { slug, from };
    setSearching(false);
    setOpen(slug);
    try {
      onArticleOpen?.(slug);
    } catch (err) {
      console.error("[rello-ui.help-tab] onArticleOpen threw", { slug, err });
    }
  };
  const back = () => {
    pressed.current = { view: null };
    setOpen(null);
  };
  const handoff = (a) => {
    try {
      onHandoff({ slug: a.slug, title: a.title });
    } catch (err) {
      console.error("[rello-ui.help-tab] onHandoff threw", { slug: a.slug, err });
    }
    try {
      api.openComposer(copy.handoff(a.title));
    } catch (err) {
      console.error("[rello-ui.help-tab] openComposer threw", { slug: a.slug, err });
    }
  };
  const messageUs = () => {
    try {
      api.openComposer();
    } catch (err) {
      console.error("[rello-ui.help-tab] openComposer threw", { err });
    }
  };
  const view = shown ? shown.slug : null;
  React21.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const before = settledView.current;
    settledView.current = view;
    if (before === void 0 ? view === null : before === view) return;
    const ours = pressed.current !== null && pressed.current.view === view;
    pressed.current = null;
    const from = view === null && openedFrom.current && openedFrom.current.slug === before ? openedFrom.current.from : null;
    if (view !== null) {
      if (!openedFrom.current || openedFrom.current.slug !== view) openedFrom.current = null;
    } else {
      openedFrom.current = null;
    }
    if (typeof document === "undefined") return;
    const at = document.activeElement;
    const lost = !at || at === document.body || !at.isConnected;
    if (!ours && !lost && !root.contains(at)) return;
    if (view !== null) {
      root.querySelector(".rha-title")?.focus();
      return;
    }
    const item = from !== "search" && typeof before === "string" ? root.querySelector(`[data-help-tab-slug="${before.replace(/["\\]/g, "\\$&")}"]`) : null;
    if (item) item.focus();
    else searchRef.current?.focus();
  });
  const fullPage = (slug) => {
    try {
      return fullPageHref(slug);
    } catch (err) {
      console.error("[rello-ui.help-tab] fullPageHref threw", { slug, err });
      return "";
    }
  };
  if (shown) {
    return /* @__PURE__ */ jsx19("div", { ref: rootRef, className: cn("rht-open", className), "data-help-tab": "article", children: /* @__PURE__ */ jsx19(
      HelpArticle,
      {
        article: shown,
        images,
        glossary,
        plans,
        userPlanKeys,
        seePlansHref,
        articleHref: fullPage,
        onFeedback: () => void 0,
        onMessageUs: () => handoff(shown),
        variant: "panel",
        onBack: back,
        onGoTo,
        copy: articleCopy,
        quickAnswerCopy,
        planBadgeCopy,
        stepCopy,
        videoCopy,
        glossaryCopy
      }
    ) });
  }
  const browse = safeHelpHref(centerHref);
  return /* @__PURE__ */ jsxs17("div", { ref: rootRef, className: cn("rha-root rht", className), "data-help-tab": "list", children: [
    /* @__PURE__ */ jsx19(HelpStyles, {}),
    /* @__PURE__ */ jsx19(HelpHomeStyles, {}),
    !searching && pageList.length > 0 ? /* @__PURE__ */ jsxs17("section", { "aria-labelledby": `${uid}-h`, children: [
      /* @__PURE__ */ jsx19("h3", { className: "rht-h", id: `${uid}-h`, children: copy.listHeading }),
      /* @__PURE__ */ jsx19("ul", { className: "rht-list", children: pageList.map((a) => {
        const topic = topicTitle(a.topic);
        return /* @__PURE__ */ jsx19("li", { children: /* @__PURE__ */ jsxs17("button", { type: "button", className: "rht-item", "data-help-tab-slug": a.slug, onClick: () => open(a.slug, "item"), children: [
          /* @__PURE__ */ jsxs17("span", { children: [
            /* @__PURE__ */ jsx19("b", { children: a.title }),
            topic ? /* @__PURE__ */ jsx19("small", { children: topic }) : null
          ] }),
          /* @__PURE__ */ jsx19(ChevronRight, {})
        ] }) }, a.slug);
      }) })
    ] }) : null,
    /* @__PURE__ */ jsx19(
      HelpSearch,
      {
        search,
        onPick: (slug) => open(slug, "search"),
        topicTitle,
        onZeroResults,
        layout: "inline",
        onQueryChange: (q) => setSearching(q.trim() !== ""),
        inputRef: searchRef,
        copy: { label: copy.searchLabel, placeholder: copy.searchPlaceholder, ...searchCopy }
      }
    ),
    browse ? /* @__PURE__ */ jsxs17("a", { className: "rht-browse", href: browse, target: "_blank", rel: "noopener", children: [
      copy.browse,
      /* @__PURE__ */ jsx19(ExternalIcon, {}),
      /* @__PURE__ */ jsxs17("span", { className: "rha-sr", children: [
        " ",
        copy.opensInNewTab
      ] })
    ] }) : null,
    /* @__PURE__ */ jsx19("div", { className: "rht-msg", children: /* @__PURE__ */ jsx19("button", { type: "button", className: "rha-btn", onClick: messageUs, children: copy.messageUs }) })
  ] });
}
HelpTab.displayName = "HelpTab";

// src/components/help-unavailable/HelpUnavailable.tsx
import * as React22 from "react";
import { jsx as jsx20, jsxs as jsxs18 } from "react/jsx-runtime";
function HelpUnavailable({ onRetry, onMessageUs, supportEmail, copy: copyIn, className }) {
  const copy = resolveHelpCopy(HELP_UNAVAILABLE_DEFAULT_COPY, copyIn);
  const [retrying, setRetrying] = React22.useState(false);
  const busy = React22.useRef(false);
  const mounted = React22.useRef(true);
  React22.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const address = typeof onMessageUs === "function" ? null : helpSupportEmail(supportEmail);
  const noWayToWrite = typeof onMessageUs !== "function" && address === null;
  React22.useEffect(() => {
    if (noWayToWrite) console.error("[rello-ui.help-unavailable] neither onMessageUs nor a valid supportEmail; only Try again shows", { supportEmail });
  }, [noWayToWrite, supportEmail]);
  const retry = () => {
    if (busy.current) return;
    let result;
    try {
      result = onRetry();
    } catch (err) {
      console.error("[rello-ui.help-unavailable] onRetry threw", { err });
      return;
    }
    if (result && typeof result.then === "function") {
      busy.current = true;
      setRetrying(true);
      result.catch((err) => console.error("[rello-ui.help-unavailable] onRetry failed", { err })).finally(() => {
        busy.current = false;
        if (mounted.current) setRetrying(false);
      });
    }
  };
  const messageUs = () => {
    try {
      onMessageUs?.();
    } catch (err) {
      console.error("[rello-ui.help-unavailable] onMessageUs threw", { err });
    }
  };
  return /* @__PURE__ */ jsxs18("div", { className: cn("rha-root rha-unavail", className), role: "status", children: [
    /* @__PURE__ */ jsx20(HelpStyles, {}),
    /* @__PURE__ */ jsx20("p", { children: copy.message }),
    /* @__PURE__ */ jsxs18("div", { className: "rha-unavail-row", children: [
      /* @__PURE__ */ jsx20("button", { type: "button", className: "rha-btn rha-btn--primary", onClick: retry, disabled: retrying, "aria-busy": retrying || void 0, children: retrying ? copy.retrying : copy.retry }),
      typeof onMessageUs === "function" ? /* @__PURE__ */ jsx20("button", { type: "button", className: "rha-btn", onClick: messageUs, children: copy.messageUs }) : address ? /* @__PURE__ */ jsx20("a", { className: "rha-btn", href: `mailto:${address}`, children: address }) : null
    ] })
  ] });
}

// src/components/was-this-helpful/WasThisHelpful.tsx
import * as React23 from "react";
import { jsx as jsx21, jsxs as jsxs19 } from "react/jsx-runtime";
function ThumbsUpIcon({ className }) {
  return /* @__PURE__ */ jsxs19("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", strokeWidth: "1.5", className, children: [
    /* @__PURE__ */ jsx21(
      "path",
      {
        d: "M16.472 20H4.1a.6.6 0 0 1-.6-.6V9.6a.6.6 0 0 1 .6-.6h2.768a2 2 0 0 0 1.715-.971l2.71-4.517a1.631 1.631 0 0 1 2.961.974v3.014a.6.6 0 0 0 .6.6h3.404c1.263 0 2.164 1.222 1.771 2.402l-1.904 5.711c-.26.782-.985 1.308-1.803 1.308Z",
        stroke: "currentColor",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx21("path", { d: "M7 20V9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" })
  ] });
}
function ThumbsDownIcon({ className }) {
  return /* @__PURE__ */ jsxs19("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", strokeWidth: "1.5", className, children: [
    /* @__PURE__ */ jsx21(
      "path",
      {
        d: "M7.528 4H19.9a.6.6 0 0 1 .6.6v9.8a.6.6 0 0 1-.6.6h-2.768a2 2 0 0 0-1.715.971l-2.71 4.517a1.631 1.631 0 0 1-2.961-.974v-3.014a.6.6 0 0 0-.6-.6H5.742c-1.263 0-2.164-1.222-1.771-2.402l1.904-5.711C6.135 6.005 6.86 5.479 7.678 5.479",
        stroke: "currentColor",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx21("path", { d: "M17 4v11", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" })
  ] });
}
function CheckIcon2() {
  return /* @__PURE__ */ jsx21("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", strokeWidth: "2", children: /* @__PURE__ */ jsx21("path", { d: "M5 13l4 4L19 7", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
function WasThisHelpful({ onNote, noteCopy, ...rest }) {
  if (typeof onNote === "function") {
    const { onFeedback, label = "Was this helpful?", variant: _variant, className, ...props } = rest;
    return /* @__PURE__ */ jsx21("div", { className: cn("rha-root", className), ...props, children: /* @__PURE__ */ jsx21(
      HelpFeedback,
      {
        onFeedback,
        onNote,
        copy: noteCopy,
        heading: /* @__PURE__ */ jsx21("p", { className: "rha-fbk-label", style: { marginTop: 0 }, children: label })
      }
    ) });
  }
  return /* @__PURE__ */ jsx21(LegacyWasThisHelpful, { ...rest });
}
function LegacyWasThisHelpful({
  onFeedback,
  label = "Was this helpful?",
  variant = "default",
  className,
  ...props
}) {
  const [state, setState] = React23.useState("idle");
  const timer = React23.useRef(null);
  React23.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const handleFeedback = (helpful) => {
    setState(helpful ? "selected-yes" : "selected-no");
    onFeedback(helpful);
    timer.current = setTimeout(() => setState("thanked"), 1200);
  };
  const isCompact = variant === "compact";
  if (state === "thanked") {
    return /* @__PURE__ */ jsxs19(
      "div",
      {
        className: cn(
          "flex items-center gap-1.5 text-[var(--success)]",
          variant === "inline" && "border-t border-[var(--card-border)] mt-4 pt-3",
          className
        ),
        ...props,
        children: [
          /* @__PURE__ */ jsx21(CheckIcon2, {}),
          /* @__PURE__ */ jsx21("span", { className: "text-sm font-medium", children: "Thanks for your feedback!" })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs19(
    "div",
    {
      className: cn(
        "flex items-center gap-2",
        variant === "inline" && "border-t border-[var(--card-border)] mt-4 pt-3",
        className
      ),
      ...props,
      children: [
        !isCompact && /* @__PURE__ */ jsx21("span", { className: "text-sm text-[var(--neutral-500)] mr-1", children: label }),
        /* @__PURE__ */ jsxs19(
          "button",
          {
            type: "button",
            onClick: () => handleFeedback(true),
            disabled: state !== "idle",
            className: cn(
              "inline-flex items-center justify-center gap-1.5 rounded-md border text-sm font-medium transition-all duration-200",
              isCompact ? "size-8" : "h-8 px-3",
              state === "idle" && "border-[var(--neutral-200)] bg-white text-[var(--neutral-700)] hover:bg-[var(--neutral-50)]",
              state === "selected-yes" && "bg-[var(--success-light)] border-[var(--success)] text-[var(--success)]",
              state === "selected-no" && "opacity-[0.35] border-[var(--neutral-200)] bg-white text-[var(--neutral-700)]"
            ),
            "aria-label": isCompact ? "Helpful" : void 0,
            children: [
              /* @__PURE__ */ jsx21(ThumbsUpIcon, {}),
              !isCompact && "Yes"
            ]
          }
        ),
        /* @__PURE__ */ jsxs19(
          "button",
          {
            type: "button",
            onClick: () => handleFeedback(false),
            disabled: state !== "idle",
            className: cn(
              "inline-flex items-center justify-center gap-1.5 rounded-md border text-sm font-medium transition-all duration-200",
              isCompact ? "size-8" : "h-8 px-3",
              state === "idle" && "border-[var(--neutral-200)] bg-white text-[var(--neutral-700)] hover:bg-[var(--neutral-50)]",
              state === "selected-no" && "bg-[var(--error-light)] border-[var(--error)] text-[var(--error)]",
              state === "selected-yes" && "opacity-[0.35] border-[var(--neutral-200)] bg-white text-[var(--neutral-700)]"
            ),
            "aria-label": isCompact ? "Not helpful" : void 0,
            children: [
              /* @__PURE__ */ jsx21(ThumbsDownIcon, {}),
              !isCompact && "No"
            ]
          }
        )
      ]
    }
  );
}
export {
  GlossaryTerm,
  HelpArticle,
  HelpCenterHome,
  HelpSearch,
  HelpTab,
  HelpUnavailable,
  PlanBadge,
  QuickAnswer,
  ScreenshotLightbox,
  StepScreenshot,
  VideoSlot,
  WasThisHelpful
};
//# sourceMappingURL=help.js.map