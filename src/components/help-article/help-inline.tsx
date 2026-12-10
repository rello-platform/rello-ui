"use client";

import * as React from "react";
import type { HelpGlossaryTerm, HelpInline } from "@rello-platform/help-content";
import { findHelpGlossaryTerm, safeHelpHref } from "../../lib/help-article";
import { GlossaryTerm } from "../glossary-term/GlossaryTerm";
import type { GlossaryTermCopy } from "../../lib/help-article";
import { ExternalIcon } from "./help-icons";

/*
 * Inline content of a help article (v2.65.0, P-6). Links are rendered only when safe (http(s), mailto, an in-app
 * path, an anchor); anything else shows its words without a link. A term the glossary has becomes a GlossaryTerm;
 * one it doesn't have shows as plain words and is logged once (never a dead control).
 */

export interface HelpInlineSettings {
  glossary: readonly HelpGlossaryTerm[];
  /** The app's link for an article; without it, article links show as plain words. */
  articleHref: ((slug: string) => string) | null;
  opensInNewTab: string;
  glossaryCopy?: Partial<GlossaryTermCopy>;
  /** Logs a content problem once per key for this article. */
  warnOnce: (key: string, message: string, detail: Record<string, unknown>) => void;
}

/** Outside a HelpArticle (a piece used on its own) problems are still logged once per key. */
const warnedOutside = new Set<string>();
const DEFAULT_SETTINGS: HelpInlineSettings = {
  glossary: [],
  articleHref: null,
  opensInNewTab: "(opens in a new tab)",
  warnOnce: (key, message, detail) => {
    if (warnedOutside.has(key) || warnedOutside.size > 500) return;
    warnedOutside.add(key);
    console.warn(message, detail);
  },
};

const HelpInlineContext = React.createContext<HelpInlineSettings>(DEFAULT_SETTINGS);

export function HelpInlineProvider({ value, children }: { value: HelpInlineSettings; children: React.ReactNode }) {
  return <HelpInlineContext.Provider value={value}>{children}</HelpInlineContext.Provider>;
}

export function useHelpInlineSettings(): HelpInlineSettings {
  return React.useContext(HelpInlineContext);
}

/** A once-per-key logger that lives as long as the component that made it. */
export function useWarnOnce(): HelpInlineSettings["warnOnce"] {
  const seen = React.useRef<Set<string>>(new Set());
  return React.useCallback((key: string, message: string, detail: Record<string, unknown>) => {
    if (seen.current.has(key)) return;
    seen.current.add(key);
    console.warn(message, detail);
  }, []);
}

export function articleLink(settings: HelpInlineSettings, slug: string): string | null {
  if (!settings.articleHref || typeof slug !== "string" || slug.trim() === "") return null;
  try {
    return safeHelpHref(settings.articleHref(slug));
  } catch (err) {
    console.error("[rello-ui.help-article] articleHref threw", { slug, err });
    return null;
  }
}

export function HelpInlines({ nodes }: { nodes: readonly HelpInline[] | null | undefined }) {
  const settings = useHelpInlineSettings();
  if (!Array.isArray(nodes) || nodes.length === 0) return null;
  return <>{nodes.map((n, i) => renderInline(n, i, settings))}</>;
}

function renderInline(n: HelpInline, key: number, s: HelpInlineSettings): React.ReactNode {
  if (!n || typeof n !== "object") return null;
  switch (n.t) {
    case "text":
      return typeof n.v === "string" ? <React.Fragment key={key}>{n.v}</React.Fragment> : null;
    case "code":
      return typeof n.v === "string" ? <code key={key}>{n.v}</code> : null;
    case "ui":
      return typeof n.v === "string" ? (
        <b key={key} className="rha-ui">
          {n.v}
        </b>
      ) : null;
    case "strong":
      return (
        <strong key={key}>
          <HelpInlines nodes={n.c} />
        </strong>
      );
    case "em":
      return (
        <em key={key}>
          <HelpInlines nodes={n.c} />
        </em>
      );
    case "link": {
      const href = safeHelpHref(n.href);
      if (!href) {
        s.warnOnce(`link:${String(n.href)}`, "[rello-ui.help-article] link not shown: not an allowed address", { href: n.href });
        return (
          <React.Fragment key={key}>
            <HelpInlines nodes={n.c} />
          </React.Fragment>
        );
      }
      return n.external ? (
        <a key={key} href={href} target="_blank" rel="noopener">
          <HelpInlines nodes={n.c} />
          <ExternalIcon />
          <span className="rha-sr"> {s.opensInNewTab}</span>
        </a>
      ) : (
        <a key={key} href={href}>
          <HelpInlines nodes={n.c} />
        </a>
      );
    }
    case "article": {
      const href = articleLink(s, n.slug);
      return href ? (
        <a key={key} href={href}>
          <HelpInlines nodes={n.c} />
        </a>
      ) : (
        <React.Fragment key={key}>
          <HelpInlines nodes={n.c} />
        </React.Fragment>
      );
    }
    case "term": {
      const entry = findHelpGlossaryTerm(s.glossary, n.term);
      if (!entry) {
        s.warnOnce(`term:${String(n.term)}`, "[rello-ui.help-article] glossary has no such term; showing the words only", { term: n.term });
        return (
          <React.Fragment key={key}>
            <HelpInlines nodes={n.c} />
          </React.Fragment>
        );
      }
      return (
        <GlossaryTerm key={key} term={entry} copy={s.glossaryCopy}>
          <HelpInlines nodes={n.c} />
        </GlossaryTerm>
      );
    }
    default:
      s.warnOnce(`inline:${String((n as { t?: unknown }).t)}`, "[rello-ui.help-article] unknown inline kind skipped", { t: (n as { t?: unknown }).t });
      return null;
  }
}
