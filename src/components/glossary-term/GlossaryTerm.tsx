"use client";

import * as React from "react";
import type { HelpGlossaryTerm } from "@rello-platform/help-content";
import { GLOSSARY_TERM_DEFAULT_COPY, resolveHelpCopy, type GlossaryTermCopy } from "../../lib/help-article";
import { HelpStyles } from "../help-article/help-styles";
import { cn } from "../../lib/cn";

/*
 * GlossaryTerm (v2.65.0, HELP PAGES P-6; platform spec §4.5). A word in an article with a dotted underline; pressing it
 * opens a small popover with what the word means.
 *   - The word is a real <button aria-expanded>; the popover is role="dialog" named by the term, and takes focus.
 *   - Esc closes it and puts focus back on the word. Pressing the word again closes it.
 *   - A press outside closes it. If the press landed on something that takes focus (a link, a button, a field), focus
 *     stays there; on plain prose, focus goes back to the word (HA-104), never left on the page body. The return waits
 *     for the browser's own press handling (which moves focus to the body) and runs again after the click a tap sends,
 *     and only ever moves focus off the body, never off something the person chose.
 *   - Esc is stopped here, so a bubble around the article (HelpBubble closes on Esc) stays open.
 *   - Touch target: the word keeps its line height; an invisible 44 px area around it takes the press.
 */

// What a press can move focus to: the press's target or an ancestor of it that takes focus.
const FOCUSABLE =
  'a[href],area[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,iframe,audio[controls],video[controls],[contenteditable]:not([contenteditable="false"]),[tabindex]';

function pressTakesFocus(t: Node | null): boolean {
  const el = t && t.nodeType === 1 ? (t as Element) : (t?.parentElement ?? null);
  return !!el && typeof el.closest === "function" && el.closest(FOCUSABLE) !== null;
}

export interface GlossaryTermProps {
  term: HelpGlossaryTerm;
  children?: React.ReactNode;
  copy?: Partial<GlossaryTermCopy>;
  className?: string;
}

export function GlossaryTerm({ term, children, copy: copyIn, className }: GlossaryTermProps) {
  const copy = resolveHelpCopy(GLOSSARY_TERM_DEFAULT_COPY, copyIn);
  const [open, setOpen] = React.useState(false);
  const [shift, setShift] = React.useState(0);
  const id = React.useId();
  const wrapRef = React.useRef<HTMLSpanElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const popRef = React.useRef<HTMLSpanElement>(null);

  const returnTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingReturn = React.useRef<{ until: number; onClick: () => void } | null>(null);

  const dropPendingReturn = React.useCallback(() => {
    if (returnTimer.current !== null) clearTimeout(returnTimer.current);
    returnTimer.current = null;
    const p = pendingReturn.current;
    if (p) document.removeEventListener("click", p.onClick, true);
    pendingReturn.current = null;
  }, []);

  // Put focus back on the word, but only off the page body: anything else focused is where the person went.
  const returnIfLost = React.useCallback(() => {
    const btn = buttonRef.current;
    if (!btn || !btn.isConnected) return;
    const active = document.activeElement;
    if (active === null || active === document.body || active === document.documentElement) btn.focus();
  }, []);

  // After a press on plain prose: return once the browser has finished the press, and once more after the click
  // that follows (a tap's late mousedown moves focus to the body again). Both are dropped on unmount or a new open.
  const armReturn = React.useCallback(() => {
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

  React.useEffect(() => dropPendingReturn, [dropPendingReturn]);

  const valid = !!term && typeof term.term === "string" && term.term.trim() !== "" && typeof term.meaning === "string";

  const close = React.useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  React.useEffect(() => {
    if (!open) return undefined;
    // Keep the popover on screen: measure once it is laid out and slide it left when it would run past the edge.
    const pop = popRef.current;
    if (pop && typeof window !== "undefined") {
      const r = pop.getBoundingClientRect();
      const over = r.right - (window.innerWidth - 8);
      setShift(over > 0 ? -Math.min(over, Math.max(0, r.left - 8)) : 0);
      pop.focus();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      close(true);
    };
    const onDown = (e: Event) => {
      const t = e.target as Node | null;
      if (t && wrapRef.current?.contains(t)) return;
      close(false);
      if (!pressTakesFocus(t)) armReturn();
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("mousedown", onDown, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("mousedown", onDown, true);
    };
  }, [open, close, armReturn]);

  if (!valid) {
    console.error("[rello-ui.glossary-term] term is missing its name or meaning; showing the words only", { term });
    return <>{children}</>;
  }

  const popId = `${id}-pop`;
  return (
    <span ref={wrapRef} className={cn("rha-term-wrap", className)}>
      <HelpStyles />
      <button
        ref={buttonRef}
        type="button"
        className="rha-term"
        aria-expanded={open}
        aria-controls={open ? popId : undefined}
        onClick={() => {
          dropPendingReturn();
          if (open) close(false);
          else setOpen(true);
        }}
      >
        {children ?? term.term}
      </button>
      {open ? (
        <span
          ref={popRef}
          id={popId}
          role="dialog"
          aria-label={copy.dialogLabel(term.term)}
          tabIndex={-1}
          className="rha-pop"
          style={shift ? { transform: `translateX(${shift}px)` } : undefined}
        >
          <b>{term.term}</b>
          <span>{term.meaning}</span>
        </span>
      ) : null}
    </span>
  );
}
