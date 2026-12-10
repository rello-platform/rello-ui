"use client";

import * as React from "react";
import type {
  HelpArticle as HelpArticleData,
  HelpArticleRef,
  HelpBundle,
  HelpGlossaryTerm,
  HelpGoTo,
  HelpPlan,
  HelpSearchHit,
  HelpTopic,
} from "@rello-platform/help-content";
import { resolveHelpCopy, safeHelpHref, type HelpArticleCopy, type PlanBadgeCopy, type QuickAnswerCopy, type StepScreenshotCopy, type VideoSlotCopy, type GlossaryTermCopy } from "../../lib/help-article";
import { HELP_TAB_DEFAULT_COPY, type HelpEventMeta, type HelpGoToStep, type HelpSearchCopy, type HelpTabCopy } from "../../lib/help-home";
import { cn } from "../../lib/cn";
import type { HelpBubbleTabApi } from "../help-bubble/HelpBubble";
import { HelpArticle } from "../help-article/HelpArticle";
import { ChevronRight, ExternalIcon } from "../help-article/help-icons";
import { HelpStyles } from "../help-article/help-styles";
import { HelpHomeStyles } from "../help-center-home/help-home-styles";
import { HelpSearch } from "../help-search/HelpSearch";

/*
 * HelpTab (v2.66.0, HELP PAGES P-7): the bubble's Help tab, built to approved M3 (platform spec §4.5; R-6, R-14 D-6).
 *
 * The list: "Help for this page" (the app's `articlesForPath` result), then the search, then "Browse the Help Center ↗"
 * (a new tab), and "Message us" at the bottom (opens the composer). No articles for this page: the search and "Browse"
 * only, never an error (spec §4.4). A search result or a list item opens the article in the panel (HelpArticle
 * variant="panel": "‹ Back", "Open full page ↗", "See the full article, with large pictures ↗", "Still need help?
 * Message us").
 *   - Every new-tab link has target="_blank", rel="noopener" and "(opens in a new tab)" for screen readers (R-6).
 *   - Focus (HA-320, HA-321): whenever the tab switches between the list and an article, however the switch came
 *     about (a press here, the app changing `openSlug`, a shown article that stops existing, a remount on an open
 *     article), focus lands in the tab, never on the page body:
 *       - an article on screen → its heading;
 *       - back at the list → where the article was opened from: the search box when it was opened from the search
 *         (even when the page list has the same article), else that article's list item, else the search box.
 *     Focus is only moved when the switch was pressed here, or focus was inside the tab or lost (on the body). Focus
 *     the person put somewhere else (a link on the page that opened the article) stays where it is.
 *   - "Still need help? Message us" calls `onHandoff({ slug, title })` and then
 *     `api.openComposer("I read '<title>' and still need help: ")` (M3); the app's `send` attaches the slug (R-6).
 *   - Controlled (R-14 D-6): with `openSlug` supplied, the tab shows that article (or the list for null) and opening
 *     or "Back" calls `onOpenSlugChange` instead of switching itself, so the open article lives in the app (the tab
 *     body unmounts on a tab switch) and links outside the bubble can open one. A slug no article has shows the list
 *     and console.warns it. `openSlug` omitted: the tab keeps the open article itself.
 *
 * R-5: takes everything as props; fetches nothing, reads no env, decides no plan.
 */

export interface HelpTabProps {
  api: HelpBubbleTabApi;
  /** "Help for this page": `articlesForPath(bundle, pathname)`. */
  articles: HelpArticleData[];
  /** Every article (search results and `openSlug` open from here). */
  allArticles: HelpArticleData[];
  images: HelpBundle["images"];
  glossary: HelpGlossaryTerm[];
  plans: HelpPlan[];
  userPlanKeys: string[] | null;
  /** HelpArticle's plan line link. */
  seePlansHref: string;
  search: (query: string) => HelpSearchHit[];
  /** The full article page (the panel's two ↗ links). */
  fullPageHref: (slug: string) => string;
  /** "Browse the Help Center ↗". */
  centerHref: string;
  /** Topic names under the list items and results. */
  topics?: HelpTopic[];
  /** The person opened an article here (a list item or a search result). */
  onArticleOpen?: (slug: string) => void;
  /** "Still need help? Message us" on an open article: called before the composer opens (R-6). */
  onHandoff: (article: HelpArticleRef) => void;
  /** Controlled open article (R-14 D-6). Omitted: uncontrolled. */
  openSlug?: string | null;
  onOpenSlugChange?: (slug: string | null) => void;
  /** R-19: "Take me there" on a step with `goTo`. */
  onGoTo?: (goTo: HelpGoTo, step: HelpGoToStep) => void;
  /** The zero-result event (HelpSearch, surface "bubble"). */
  onZeroResults?: (query: string, meta: HelpEventMeta) => void;
  copy?: Partial<HelpTabCopy>;
  searchCopy?: Partial<HelpSearchCopy>;
  articleCopy?: Partial<HelpArticleCopy>;
  quickAnswerCopy?: Partial<QuickAnswerCopy>;
  planBadgeCopy?: Partial<PlanBadgeCopy>;
  stepCopy?: Partial<StepScreenshotCopy>;
  videoCopy?: Partial<VideoSlotCopy>;
  glossaryCopy?: Partial<GlossaryTermCopy>;
  className?: string;
}

const isArticle = (a: unknown): a is HelpArticleData =>
  !!a && typeof a === "object" && typeof (a as HelpArticleData).slug === "string" && typeof (a as HelpArticleData).title === "string";

export function HelpTab(props: HelpTabProps) {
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
    className,
  } = props;
  const copy = resolveHelpCopy(HELP_TAB_DEFAULT_COPY, copyIn);
  const uid = React.useId();
  const controlled = openSlug !== undefined;
  const [ownSlug, setOwnSlug] = React.useState<string | null>(null);
  const [searching, setSearching] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const searchRef = React.useRef<HTMLInputElement | null>(null);
  /** The last press here (open or Back) and the view it asked for (controlled: the app may not have followed yet). */
  const pressed = React.useRef<{ view: string | null } | null>(null);
  /** Where the open article was opened from here; null when the app opened it. */
  const openedFrom = React.useRef<{ slug: string; from: "item" | "search" } | null>(null);
  /** The view focus was last settled for: an article's slug, null for the list, undefined before the first mount. */
  const settledView = React.useRef<string | null | undefined>(undefined);
  const warned = React.useRef(new Set<string>());

  const pageList = React.useMemo(() => (Array.isArray(articles) ? articles.filter(isArticle) : []), [articles]);
  const all = React.useMemo(() => {
    const m = new Map<string, HelpArticleData>();
    for (const a of Array.isArray(allArticles) ? allArticles : []) if (isArticle(a)) m.set(a.slug, a);
    for (const a of pageList) if (!m.has(a.slug)) m.set(a.slug, a);
    return m;
  }, [allArticles, pageList]);
  const topicTitle = React.useCallback(
    (key: string) => (Array.isArray(topics) ? topics.find((t) => t && t.key === key)?.title ?? null : null),
    [topics],
  );

  const wanted = controlled ? (typeof openSlug === "string" && openSlug !== "" ? openSlug : null) : ownSlug;
  const shown = wanted ? (all.get(wanted) ?? null) : null;
  React.useEffect(() => {
    if (wanted && !shown && !warned.current.has(wanted)) {
      warned.current.add(wanted);
      console.warn("[rello-ui.help-tab] no article has this slug; showing the list", { slug: wanted });
    }
  }, [wanted, shown]);

  const setOpen = (slug: string | null) => {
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

  const open = (slug: string, from: "item" | "search") => {
    pressed.current = { view: slug };
    openedFrom.current = { slug, from };
    setSearching(false); // the search box goes with the list; Back shows the list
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

  const handoff = (a: HelpArticleData) => {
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

  /* Focus follows every switch between the list and an article (HA-320, HA-321); see the header. */
  const view = shown ? shown.slug : null;
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const before = settledView.current;
    settledView.current = view;
    // Nothing switched (a press the app hasn't followed yet waits here); a first mount on the list moves nothing.
    if (before === undefined ? view === null : before === view) return;
    const ours = pressed.current !== null && pressed.current.view === view;
    pressed.current = null;
    const from = view === null && openedFrom.current && openedFrom.current.slug === before ? openedFrom.current.from : null;
    if (view !== null) {
      if (!openedFrom.current || openedFrom.current.slug !== view) openedFrom.current = null; // the app opened it
    } else {
      openedFrom.current = null;
    }
    if (typeof document === "undefined") return;
    const at = document.activeElement;
    const lost = !at || at === document.body || !at.isConnected;
    if (!ours && !lost && !root.contains(at)) return; // focus is somewhere the person put it: leave it
    if (view !== null) {
      root.querySelector<HTMLElement>(".rha-title")?.focus();
      return;
    }
    const item =
      from !== "search" && typeof before === "string"
        ? root.querySelector<HTMLElement>(`[data-help-tab-slug="${before.replace(/["\\]/g, "\\$&")}"]`)
        : null;
    if (item) item.focus();
    else searchRef.current?.focus();
  });

  const fullPage = (slug: string) => {
    try {
      return fullPageHref(slug);
    } catch (err) {
      console.error("[rello-ui.help-tab] fullPageHref threw", { slug, err });
      return "";
    }
  };

  if (shown) {
    return (
      <div ref={rootRef} className={cn("rht-open", className)} data-help-tab="article">
        <HelpArticle
          article={shown}
          images={images}
          glossary={glossary}
          plans={plans}
          userPlanKeys={userPlanKeys}
          seePlansHref={seePlansHref}
          articleHref={fullPage}
          onFeedback={() => undefined}
          onMessageUs={() => handoff(shown)}
          variant="panel"
          onBack={back}
          onGoTo={onGoTo}
          copy={articleCopy}
          quickAnswerCopy={quickAnswerCopy}
          planBadgeCopy={planBadgeCopy}
          stepCopy={stepCopy}
          videoCopy={videoCopy}
          glossaryCopy={glossaryCopy}
        />
      </div>
    );
  }

  const browse = safeHelpHref(centerHref);
  return (
    <div ref={rootRef} className={cn("rha-root rht", className)} data-help-tab="list">
      <HelpStyles />
      <HelpHomeStyles />
      {!searching && pageList.length > 0 ? (
        <section aria-labelledby={`${uid}-h`}>
          <h3 className="rht-h" id={`${uid}-h`}>
            {copy.listHeading}
          </h3>
          <ul className="rht-list">
            {pageList.map((a) => {
              const topic = topicTitle(a.topic);
              return (
                <li key={a.slug}>
                  <button type="button" className="rht-item" data-help-tab-slug={a.slug} onClick={() => open(a.slug, "item")}>
                    <span>
                      <b>{a.title}</b>
                      {topic ? <small>{topic}</small> : null}
                    </span>
                    <ChevronRight />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      <HelpSearch
        search={search}
        onPick={(slug) => open(slug, "search")}
        topicTitle={topicTitle}
        onZeroResults={onZeroResults}
        layout="inline"
        onQueryChange={(q) => setSearching(q.trim() !== "")}
        inputRef={searchRef}
        copy={{ label: copy.searchLabel, placeholder: copy.searchPlaceholder, ...searchCopy }}
      />
      {browse ? (
        <a className="rht-browse" href={browse} target="_blank" rel="noopener">
          {copy.browse}
          <ExternalIcon />
          <span className="rha-sr"> {copy.opensInNewTab}</span>
        </a>
      ) : null}
      <div className="rht-msg">
        <button type="button" className="rha-btn" onClick={messageUs}>
          {copy.messageUs}
        </button>
      </div>
    </div>
  );
}
HelpTab.displayName = "HelpTab";
