"use client";

import * as React from "react";
import type { HelpSearchHit } from "@rello-platform/help-content";
import { resolveHelpCopy } from "../../lib/help-article";
import {
  HELP_SEARCH_DEFAULT_COPY,
  helpHighlight,
  helpSearchCanRun,
  helpSearchQueryKey,
  helpSearchReason,
  mintHelpClientEventId,
  readHelpHits,
  type HelpEventMeta,
  type HelpSearchCopy,
} from "../../lib/help-home";
import { cn } from "../../lib/cn";
import { ChevronRight } from "../help-article/help-icons";
import { HelpStyles } from "../help-article/help-styles";
import { HelpHomeStyles, SearchIcon } from "../help-center-home/help-home-styles";

/*
 * HelpSearch (v2.66.0, HELP PAGES P-7; platform spec §4.5, built to approved M1 and M3).
 *
 * A combobox (ARIA 1.2): the box is `role="combobox"` with `aria-expanded`, `aria-controls` (the listbox) and
 * `aria-activedescendant`. Results show as you type (2 characters or more; help-content's rule). Arrow keys move through
 * them, Enter opens the one marked, Escape closes the list (a second Escape clears the box). The number of results is
 * said in a polite live region. The words that matched are wrapped in `<mark>`.
 *   - layout "popup" (M1, the Help Center hero): the list opens under the box and closes when focus leaves.
 *   - layout "inline" (M3, inside the bubble): the list sits in place under a "Results" heading and stays when focus
 *     leaves; Escape closes it all the same, and typing or an arrow key brings it back (HA-322).
 *   - In both layouts no Escape leaves the box while it holds words: the one that closes the list and the one that
 *     clears the box stop there, so a bubble around it (HelpBubble closes on Escape) stays open. An empty box lets
 *     Escape through.
 *
 * Found nothing (M3): "Nothing matches "<q>" yet. Try other words, or message us and we'll answer."
 * `onZeroResults(query, { clientEventId })` is the app's zero-result event (R-10, R-34). It fires:
 *   - on Enter or when the box loses focus, never per keystroke;
 *   - only when help-content's search said "no-match" for a query of 2 or more characters (a too-short or empty query
 *     is not a miss; an index that couldn't be read ("unavailable") is not a miss either, R-4);
 *   - once per distinct query (trimmed, lowercased, at most 100 characters, which is also what it is given).
 * `clientEventId` is minted here for that one event (HELP_CLIENT_EVENT_ID_PATTERN).
 *
 * R-5: takes everything as props; fetches nothing, reads no env.
 */

export interface HelpSearchProps {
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

interface Found {
  hits: HelpSearchHit[];
  reason: "ok" | "no-match" | "too-short" | "unavailable" | "unknown";
}

function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref && typeof ref === "object") (ref as React.MutableRefObject<T | null>).current = value;
}

export function HelpSearch({
  search,
  onPick,
  topicTitle,
  onZeroResults,
  suggestions,
  layout = "popup",
  onQueryChange,
  copy: copyIn,
  className,
  inputRef,
}: HelpSearchProps) {
  const copy = resolveHelpCopy(HELP_SEARCH_DEFAULT_COPY, copyIn);
  const id = React.useId();
  const listId = `${id}-list`;
  const inline = layout === "inline";
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  /** Inline only: Escape closed the results; typing or an arrow key opens them again. */
  const [inlineClosed, setInlineClosed] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const boxRef = React.useRef<HTMLInputElement | null>(null);
  const reported = React.useRef(new Set<string>());

  const found = React.useMemo<Found>(() => {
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
  const activeId = expanded && active >= 0 && active < hits.length ? `${id}-opt-${active}` : undefined;

  const change = (q: string) => {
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

  /** The zero-result event: Enter or blur only, a real "no-match" of 2+ characters, once per distinct query. */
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

  const pick = (hit: HelpSearchHit) => {
    setOpen(false);
    setActive(-1);
    try {
      onPick(hit.slug);
    } catch (err) {
      console.error("[rello-ui.help-search] onPick threw", { slug: hit.slug, err });
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!canRun || hits.length === 0) return;
      e.preventDefault();
      setOpen(true);
      setInlineClosed(false);
      const n = hits.length;
      setActive((a) => (e.key === "ArrowDown" ? (a + 1 + n) % n : a <= 0 ? n - 1 : a - 1));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (expanded && active >= 0 && hits[active]) {
        pick(hits[active]!);
        return;
      }
      reportMiss();
      return;
    }
    if (e.key === "Escape") {
      // The same rule in both layouts (HA-322): a list on screen closes first; then words in the box are cleared.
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

  const onBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    reportMiss();
    const next = e.relatedTarget as Node | null;
    if (!next || !rootRef.current?.contains(next)) {
      setOpen(false);
      setActive(-1);
    }
  };

  const live = !canRun
    ? ""
    : found.reason === "unavailable"
      ? copy.unavailable
      : hits.length > 0
        ? copy.resultsCount(hits.length)
        : copy.zeroResults(query.trim());

  // The listbox is always in the page (aria-controls names it); it and its box are hidden until there is something to show.
  const list = (
    <div className={cn("rhs-results", inline ? "rhs-results--inline" : "rhs-results--popup")} hidden={!showing}>
      {inline && hits.length > 0 ? (
        <p className="rhs-results-h" id={`${id}-h`}>
          {copy.resultsHeading}
        </p>
      ) : null}
      <ul id={listId} role="listbox" aria-label={copy.resultsHeading} className="rhs-list" hidden={!expanded}>
        {hits.map((h, i) => {
          const topic = (() => {
            try {
              const t = topicTitle(h.topic);
              return typeof t === "string" && t.trim() !== "" ? t : null;
            } catch (err) {
              console.error("[rello-ui.help-search] topicTitle threw", { topic: h.topic, err });
              return null;
            }
          })();
          return (
            <li
              key={h.slug}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={i === active}
              className="rhs-opt"
              data-active={i === active ? "" : undefined}
              // Keep focus in the box while choosing with a pointer (so the list doesn't close under the click).
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(h)}
            >
              <span className="rhs-opt-text">
                <span className="rhs-opt-title">
                  {helpHighlight(h.title, h.matchedTerms).map((piece, k) => (piece.mark ? <mark key={k}>{piece.text}</mark> : <React.Fragment key={k}>{piece.text}</React.Fragment>))}
                </span>
                {topic ? <span className="rhs-opt-topic">{topic}</span> : null}
              </span>
              {inline ? <ChevronRight /> : null}
            </li>
          );
        })}
      </ul>
      {showing && hits.length === 0 ? (
        <p className="rhs-zero" data-reason={found.reason}>
          {found.reason === "unavailable" ? copy.unavailable : copy.zeroResults(query.trim())}
        </p>
      ) : null}
    </div>
  );

  const chips = (Array.isArray(suggestions) ? suggestions : []).filter((s): s is string => typeof s === "string" && s.trim() !== "");

  return (
    <div ref={rootRef} className={cn("rha-root rhs", inline ? "rhs--inline" : "rhs--popup", className)}>
      <HelpStyles />
      <HelpHomeStyles />
      <div className="rhs-box">
        <label className="rha-sr" htmlFor={`${id}-q`}>
          {copy.label}
        </label>
        <SearchIcon />
        <input
          ref={(el) => {
            boxRef.current = el;
            setRef(inputRef, el);
          }}
          id={`${id}-q`}
          type="search"
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          autoComplete="off"
          spellCheck={false}
          placeholder={copy.placeholder}
          value={query}
          onChange={(e) => change(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={onBlur}
        />
        {list}
      </div>
      {chips.length > 0 ? (
        <div className="rhs-try">
          <span>{copy.tryLabel}</span>
          {chips.map((s) => (
            <button
              key={s}
              type="button"
              className="rhs-chip"
              onClick={() => {
                change(s);
                boxRef.current?.focus();
              }}
            >
              {s}
            </button>
          ))}
        </div>
      ) : null}
      <p className="rha-sr" role="status" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
HelpSearch.displayName = "HelpSearch";
