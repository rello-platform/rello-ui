"use client";

import * as React from "react";

/*
 * The stylesheet for HelpSearch, HelpCenterHome and HelpTab (v2.66.0, HELP PAGES P-7), built to approved M1 (home)
 * and M3 (the bubble's Help tab). It sits beside the article sheet (help-styles.tsx, which these pieces also print for
 * the shared button and focus rules). Tokens only, every var() with a fallback; touch targets ≥ 44 px; the layout
 * follows the component's own width (container queries), so the same home fits a computer and a 390 px phone.
 */

const BRAND = "var(--brand-primary, #3B5998)";
const ON_BRAND = "var(--brand-primary-foreground, #FFFFFF)";
const TEXT = "var(--foreground, #111827)";
const MUTED = "var(--secondary-text, var(--muted-foreground, #6B7280))";
const CARD = "var(--card-background, #FFFFFF)";
const BORDER = "var(--card-border, #E5E7EB)";
const SOFT = "var(--row-background, #F9FAFB)";
const HEAD = "var(--font-heading, Montserrat), system-ui, sans-serif";
const TINT = "var(--help-tint, #EEF4FB)";
const DONE = "var(--success, #16A34A)";

export const HELP_HOME_CSS = `
/* search (M1 hero, M3 panel) */
.rhs{position:relative}
.rhs-box{position:relative}
.rhs-box>.rha-ic{position:absolute;left:16px;top:22px;transform:translateY(-50%);font-size:20px;color:${MUTED};pointer-events:none}
.rhs-box input{display:block;width:100%;min-height:44px;height:56px;padding:0 16px 0 48px;border:1px solid ${BORDER};border-radius:10px;background:${CARD};color:${TEXT};font:inherit;font-size:17px;-webkit-appearance:none;appearance:none}
.rhs-box input::placeholder{color:${MUTED}}
.rhs-box input:focus-visible{outline:2px solid ${BRAND};outline-offset:2px}
.rhs-box input::-webkit-search-cancel-button{cursor:pointer}
.rhs--popup .rhs-box>.rha-ic{top:28px}
.rhs--inline .rhs-box input{height:44px;font-size:15px;padding-left:40px;border-radius:8px}
.rhs--inline .rhs-box>.rha-ic{left:14px;top:22px;font-size:17px}
.rhs-results--popup{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:var(--z-dropdown, 30);padding:6px;border:1px solid ${BORDER};border-radius:10px;background:${CARD};color:${TEXT};box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1));max-height:min(420px, 60vh);overflow:auto}
.rhs-results[hidden]{display:none}
.rhs-results--inline{margin-top:12px}
.rhs-results-h{margin:0 0 4px;font-size:13px;font-weight:700;color:${TEXT}}
.rhs-list{margin:0;padding:0;list-style:none}
.rhs-list[hidden]{display:none}
.rhs-opt{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:8px 10px;border-radius:8px;cursor:pointer}
.rhs-results--inline .rhs-opt{border-radius:0;border-top:1px solid ${BORDER};padding:8px 2px}
.rhs-opt:hover,.rhs-opt[data-active]{background:${SOFT}}
.rhs-opt[data-active]{outline:2px solid ${BRAND};outline-offset:-2px}
.rhs-opt-text{display:flex;flex-direction:column;min-width:0}
.rhs-opt-title{font-size:16px;font-weight:600;line-height:1.35;color:${TEXT}}
.rhs-results--inline .rhs-opt-title{font-size:14px;color:${BRAND}}
.rhs-opt-topic{font-size:13px;color:${MUTED};line-height:1.3}
.rhs-opt mark{background:var(--help-mark, #FDE68A);color:inherit;border-radius:3px;padding:0 1px}
.rhs-opt>.rha-ic{color:${MUTED};font-size:14px}
.rhs-zero{margin:0;padding:10px;font-size:15px;line-height:1.5;color:${TEXT}}
.rhs-results--inline .rhs-zero{padding:8px 0}
.rhs-try{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px;font-size:15px}
.rhs-chip{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid ${BORDER};border-radius:999px;background:${CARD};color:${BRAND};font:inherit;font-size:15px;font-weight:600;cursor:pointer}
.rhs-chip:hover{background:${TINT}}
/* home (M1) */
.rhh{max-width:1040px;margin:0 auto;font-size:16px;line-height:1.5}
.rhh-hero{padding:28px 28px 24px;border-radius:14px;background:${BRAND};color:${ON_BRAND}}
.rhh-hero h1{margin:0;font:700 32px/1.2 ${HEAD};color:${ON_BRAND}}
.rhh-hero>p{margin:6px 0 18px;font-size:17px;color:${ON_BRAND};opacity:.9}
.rhh-hero .rhs-try>span{color:${ON_BRAND}}
.rhh-hero .rhs-chip{border-color:transparent}
.rhh-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;margin-top:20px;align-items:start}
.rhh-row--wide{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)}
.rhh-card{padding:20px;border:1px solid ${BORDER};border-radius:14px;background:${CARD};color:${TEXT}}
.rhh-card h2,.rhh-h2{margin:0;font:700 19px/1.3 ${HEAD};color:${TEXT}}
.rhh-h2{margin:28px 0 12px}
.rhh-sh{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
.rhh-pill{display:inline-flex;align-items:center;font-size:13px;font-weight:600;border-radius:999px;padding:3px 10px;background:${TINT};color:${BRAND}}
.rhh-intro{margin:8px 0 10px;font-size:15px;color:${MUTED}}
.rhh-bar{height:8px;border-radius:999px;background:var(--neutral-100, #E5E7EB);overflow:hidden;margin-bottom:8px}
.rhh-bar>i{display:block;height:100%;border-radius:999px;background:${DONE}}
.rhh-steps{margin:0;padding:0;list-style:none}
.rhh-step a,.rhh-step>span{display:flex;align-items:center;gap:12px;min-height:48px;padding:4px 8px;border-radius:8px;color:${TEXT};text-decoration:none;font-size:16px}
.rhh-step a:hover{background:${SOFT};text-decoration:underline}
.rhh-dot{flex:none;display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;border:2px solid var(--neutral-200, #CBD5E1);font-size:12px;font-weight:700;color:${MUTED}}
.rhh-step[data-done] .rhh-dot{border-color:${DONE};background:${DONE};color:#FFFFFF}
.rhh-dot svg{width:14px;height:14px;stroke-width:3}
.rhh-guide{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-top:6px;color:${BRAND};font-weight:600;text-decoration:none}
.rhh-guide:hover{text-decoration:underline}
.rhh-links{margin:8px 0 0;padding:0;list-style:none}
.rhh-links li{border-top:1px solid ${BORDER}}
.rhh-links a{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:4px 0;color:${TEXT};text-decoration:none;font-size:16px}
.rhh-links a:hover{color:${BRAND};text-decoration:underline}
.rhh-links .rha-ic{color:${MUTED};font-size:14px}
.rhh-links small{flex:none;font-size:13px;color:${MUTED}}
.rhh-topics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.rhh-topic{display:flex;flex-direction:column;padding:18px}
.rhh-topic h3{margin:0;font:700 18px/1.3 ${HEAD};color:${TEXT}}
.rhh-topic>p{margin:2px 0 6px;font-size:14px;color:${MUTED}}
.rhh-topic .rhh-links{margin-bottom:8px}
.rhh-topic .rhh-links a{font-size:15px;color:var(--neutral-800, #1F2937)}
.rhh-all{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;min-height:44px;margin-top:auto;padding:0;border:0;background:none;color:${TEXT};font:inherit;font-size:14px;font-weight:700;text-decoration:none;cursor:pointer}
.rhh-all:hover{color:${BRAND};text-decoration:underline}
.rhh-words{margin:8px 0 0;display:grid;grid-template-columns:minmax(90px,auto) minmax(0,1fr);gap:0 16px}
.rhh-words dt,.rhh-words dd{margin:0;padding:10px 0;border-top:1px solid ${BORDER};font-size:15px}
.rhh-words dd{color:${MUTED};font-size:14px}
.rhh-stuck{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:20px;padding:18px 20px;border-radius:14px;background:var(--help-soft, #EEF1F6)}
.rhh-stuck h2{margin:0;font:700 19px/1.3 ${HEAD};color:${TEXT}}
.rhh-stuck p{margin:4px 0 0;font-size:15px;color:${MUTED}}
.rhh-stuck a{color:${BRAND}}
.rhh-foot{margin:20px 0 0;font-size:13px;color:${MUTED};text-align:center}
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
.rht-h{margin:16px 0 4px;font-size:13px;font-weight:700;color:${TEXT}}
.rht-list{margin:0;padding:0;list-style:none}
.rht-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:52px;padding:8px 2px;border:0;border-top:1px solid ${BORDER};background:none;color:${TEXT};font:inherit;text-align:left;cursor:pointer}
.rht-item:hover{background:${SOFT}}
.rht-item b{display:block;font-size:14px;font-weight:600;line-height:1.35;color:${BRAND}}
.rht-item small{display:block;font-size:12px;color:${MUTED}}
.rht-item .rha-ic{color:${MUTED};font-size:14px}
.rht-browse{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin:12px 0;color:${TEXT};font-weight:600;text-decoration:none}
.rht-browse:hover{color:${BRAND};text-decoration:underline}
.rht-msg{position:sticky;bottom:0;margin:auto -16px 0;padding:10px 16px;background:${CARD};border-top:1px solid ${BORDER}}
.rht-msg .rha-btn{width:100%}
`;

const HelpHomeStyleContext = React.createContext(false);

/** Prints the home/search/tab sheet unless an enclosing piece already did. */
export function HelpHomeStyles() {
  const inside = React.useContext(HelpHomeStyleContext);
  if (inside) return null;
  return <style data-rello-help-home-css="">{HELP_HOME_CSS}</style>;
}

/** Inside this, pieces skip the home sheet (the enclosing one printed it). */
export function HelpHomeStyleScope({ children }: { children: React.ReactNode }) {
  return <HelpHomeStyleContext.Provider value={true}>{children}</HelpHomeStyleContext.Provider>;
}

const P = { viewBox: "0 0 24 24", "aria-hidden": true, focusable: false, className: "rha-ic" } as const;

export const SearchIcon = () => (
  <svg {...P}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);

export const CheckIcon = () => (
  <svg {...P}>
    <path d="M5 13l4 4L19 7" />
  </svg>
);
