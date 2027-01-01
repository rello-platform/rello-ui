"use client";

import * as React from "react";
import { HELP_FULLSCREEN_NUMBERS_MIN_VIEWPORT, HELP_MARKER_SIZES } from "../step-screenshot/help-picture";

/*
 * One stylesheet for every help article piece (v2.65.0, P-6), shipped as a <style> the way HelpBubble ships its own
 * (no Tailwind scan of this package needed). Tokens only, every var() with a fallback; touch targets ≥ 44 px; the
 * layout follows the component's own width (a container query), so the same article fits the page, a 390 px phone
 * and the 380 px bubble panel. Built to the approved mockups M2 (article) and M3 (panel), R-2.
 *
 * HelpArticle prints the sheet once and tells the pieces inside it not to print their own (HelpStyleScope). A piece
 * used on its own prints it itself.
 */

const BRAND = "var(--brand-primary, #3B5998)";
const ON_BRAND = "var(--brand-primary-foreground, #FFFFFF)";
const TEXT = "var(--foreground, #111827)";
const MUTED = "var(--secondary-text, var(--muted-foreground, #6B7280))";
const CARD = "var(--card-background, #FFFFFF)";
const BORDER = "var(--card-border, #E5E7EB)";
const SOFT = "var(--row-background, #F9FAFB)";
const HEAD = "var(--font-heading, Montserrat), system-ui, sans-serif";
const MARK = "var(--help-marker, #E4572E)";
/* The number badge (R-105): white with the marker's colour as a thin ring and a darker ink for the digit, 5.7:1 on the
 * white (the old white-on-#E4572E digit was 3.7:1). */
const MARK_BG = "var(--help-marker-badge, #FFFFFF)";
const MARK_INK = "var(--help-marker-ink, #B3401C)";
/* Badge and ring sizes come from the placement code's own numbers, so the sheet and the placement cannot disagree. */
const MK = HELP_MARKER_SIZES.base;
const MK_PANEL = HELP_MARKER_SIZES.panel;
const MK_S = `var(--rha-mk-s, ${MK.badge}px)`;
const RING_D = `calc(var(--rha-ring-r, ${MK.ring}px) * 2)`;
const RING = `outline:2px solid ${BRAND};outline-offset:2px`;
/* Tinted panels (Quick answer, the pill) and the soft feedback box: M2's colours, which an app may override with
 * --help-tint, --help-tint-border and --help-soft. A mix of a dark brand colour into white reads grey, not M2's blue. */
const TINT_BG = "background:var(--help-tint, #EEF4FB)";
const TINT_BORDER = "border-color:var(--help-tint-border, #CFE0F5)";

export const HELP_ARTICLE_CSS = `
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

/*
 * The video player's running time and chapters (v2.69.0, R-111 point 4). A sheet of its own, printed by VideoSlot only
 * when a ready video has a running time or chapters, so a video from a bundle built before R-111 (and the coming-soon
 * card) render byte for byte as before. Chapter buttons are 44 px tall; focus shows a ring on the button and the video.
 */
export const HELP_VIDEO_PLAYER_CSS = `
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

/*
 * The strip under a ready video, with the caption that is due and its two buttons (v3.1.0). A dark strip in light and
 * dark alike, as a part of the player; an app may set --help-strip-*. The reserve (min-height, in lines) holds 113
 * characters at every width, so the strip has its height before the caption file is in; a file with a longer caption
 * makes it as tall as that one needs (.rha-vcap-room, laid out in the same cell and never seen). Sizes follow the
 * player's own width.
 */
const STRIP_BG = "var(--help-strip-bg, #111827)";
const STRIP_TEXT = "var(--help-strip-text, #FFFFFF)";
export const HELP_VIDEO_STRIP_CSS = `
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

/*
 * The room of a phone film (v3.4.0), from its measured size: by the screen's width until the script has made its choice,
 * then for as long as the phone film is the one shown. No higher than the screen, so that a phone held sideways shows all
 * of it. Printed only while a slot needs it.
 */
export function helpVideoPhoneCss({ width, height }: { width: number; height: number }): string {
  const room = `aspect-ratio:${width} / ${height};max-height:100vh;max-height:100svh`;
  return `
@media screen and (max-width: 639.98px){.rha-vstage[data-phone-film="by-width"] video{${room}}}
.rha-vstage[data-phone-film="on"] video{${room}}
`;
}

const HelpStyleContext = React.createContext(false);

/** Prints the help stylesheet unless an enclosing HelpArticle already did. */
export function HelpStyles() {
  const inside = React.useContext(HelpStyleContext);
  if (inside) return null;
  return <style data-rello-help-css="">{HELP_ARTICLE_CSS}</style>;
}

/** Inside this, pieces skip their own stylesheet (the enclosing HelpArticle printed it). */
export function HelpStyleScope({ children }: { children: React.ReactNode }) {
  return <HelpStyleContext.Provider value={true}>{children}</HelpStyleContext.Provider>;
}
