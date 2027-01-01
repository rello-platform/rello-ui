"use client";

import * as React from "react";
import type { HelpArticle as HelpArticleData, HelpBundle, HelpGlossaryTerm, HelpGoTo, HelpPlan } from "@rello-platform/help-content";
import {
  HELP_ARTICLE_DEFAULT_COPY,
  VIDEO_SLOT_DEFAULT_COPY,
  collectHelpSteps,
  formatHelpUpdated,
  helpArticlePlans,
  helpReadMinutes,
  helpStepAnchorId,
  resolveHelpCopy,
  safeHelpHref,
  type GlossaryTermCopy,
  type HelpArticleCopy,
  type HelpNoteResult,
  type PlanBadgeCopy,
  type QuickAnswerCopy,
  type StepScreenshotCopy,
  type VideoSlotCopy,
  type WasThisHelpfulNoteCopy,
} from "../../lib/help-article";
import type { HelpEventMeta, HelpGoToStep } from "../../lib/help-home";
import { cn } from "../../lib/cn";
import { PlanBadge } from "../plan-badge/PlanBadge";
import { QuickAnswer } from "../quick-answer/QuickAnswer";
import { VideoSlot } from "../video-slot/VideoSlot";
import { HelpFeedback } from "../was-this-helpful/help-feedback";
import { HelpBlocks, numberHelpSteps, type HelpBlocksSettings } from "./help-blocks";
import { HelpHeading } from "./help-heading";
import { ChevronLeft, ChevronRight, ExternalIcon, LinkIcon } from "./help-icons";
import { HelpInlineProvider, articleLink, useWarnOnce, type HelpInlineSettings } from "./help-inline";
import { HelpStyleScope, HelpStyles } from "./help-styles";
import { WatchInstead } from "./help-watch";

/*
 * HelpArticle (v2.65.0, HELP PAGES P-6; platform spec §4.5, built to the approved M2 page and M3 panel, R-2).
 *
 * variant "page" (M2): h1, "4-minute read · Updated …" and the plan pill, Quick answer, the body (steps with pictures,
 *   the video after the steps, the folds), "Was this helpful?", Related; beside it "On this page" (from the steps),
 *   "Copy link" and "Still need help? Message us". Narrow (phone): one column, the step list beside it is dropped.
 *   v3.8.0 (R-242): a guide with a video says so beside the reading time, "Watch the video instead (1:34)"; one press
 *   brings the video into view and plays it. The steps stay first, the video stays after them.
 * variant "panel" (M3, inside the bubble): "‹ Back" and "Open full page ↗" on top, h4 title, the plan pill, Quick
 *   answer, the body, then "See the full article, with large pictures ↗" and a "Still need help? Message us" bar.
 *   Both ↗ links open a new tab (target="_blank" rel="noopener", plus "(opens in a new tab)" for screen readers, R-6).
 *
 * R-19: a step with `goTo` shows "Take me there" only when the app passes `onGoTo`; it calls `onGoTo(goTo)`.
 * R-20 item 2: the reader without the article's plan still gets the whole article; PlanBadge adds the plan line.
 * v3.0.0: `showFeedback={false}` leaves "Was this helpful?" out of the page, for an app that records no answers.
 * R-5: takes everything as props; fetches nothing, reads no env, decides no plan.
 * R-15: no brand word here; every word is a copy key.
 */

export interface HelpArticleProps {
  article: HelpArticleData;
  images: HelpBundle["images"];
  glossary: HelpGlossaryTerm[];
  /** Every plan (the bundle's `plans`): names the article's plans and the reader's. */
  plans: HelpPlan[];
  /** The reader's plan keys, decided by the app; null when it doesn't know (no plan line, never a guess). */
  userPlanKeys: string[] | null;
  seePlansHref: string;
  /** The app's link for an article (the full page). Also the target of the panel's two new-tab links. */
  articleHref: (slug: string) => string;
  /** v2.66.0 (R-34): the second argument carries the answer's `clientEventId`, minted here. */
  onFeedback: (helpful: boolean, meta: HelpEventMeta) => void;
  /** After "No": send "What were you looking for?". Omitted: "No" just thanks the person. v2.66.0: `meta` as above. */
  onNote?: (note: string, meta: HelpEventMeta) => Promise<HelpNoteResult>;
  /**
   * v3.0.0. Page: `false` leaves "Was this helpful?" out (the heading, the buttons, the note box and the status line are
   * not rendered), for an app that records no answers; `onFeedback` and `onNote` are then never called. Default: shown.
   * The panel never shows it.
   */
  showFeedback?: boolean;
  onMessageUs: () => void;
  variant: "page" | "panel";
  /**
   * R-19: "Take me there" on a step with `goTo`. Omitted: no such button anywhere. v2.66.0: the second argument is the
   * step (`{ title, stepNumber }`). After navigating, the app hands `goTo.guide` and the step's title to `<WayThere>`,
   * which outlines `[data-guide="<key>"]` as the Setup Guide does.
   */
  onGoTo?: (goTo: HelpGoTo, step: HelpGoToStep) => void;
  /** Panel: "‹ Back" (to the list). Omitted: no Back button. */
  onBack?: () => void;
  /** Page: titles for `article.related` (slug → title). A related article with no title is left out. */
  articleTitle?: (slug: string) => string | null | undefined;
  /** Page: the breadcrumb above the title (M2: "Help Center › Rates"). */
  crumbs?: { label: string; href?: string }[];
  /** Page: what "Copy link" copies. Default: the article's own link, made absolute against this page. */
  shareUrl?: string;
  copy?: Partial<HelpArticleCopy>;
  quickAnswerCopy?: Partial<QuickAnswerCopy>;
  planBadgeCopy?: Partial<PlanBadgeCopy>;
  stepCopy?: Partial<StepScreenshotCopy>;
  videoCopy?: Partial<VideoSlotCopy>;
  glossaryCopy?: Partial<GlossaryTermCopy>;
  noteCopy?: Partial<WasThisHelpfulNoteCopy>;
  className?: string;
}

export function HelpArticle(props: HelpArticleProps) {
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
    className,
  } = props;
  const copy = resolveHelpCopy(HELP_ARTICLE_DEFAULT_COPY, copyIn);
  const panel = variant === "panel";
  const uid = React.useId();
  const titleId = `${uid}-title`;
  const warnOnce = useWarnOnce();
  const startVideo = React.useRef<(() => void) | null>(null);

  const inline: HelpInlineSettings = React.useMemo(
    () => ({
      glossary: Array.isArray(glossary) ? glossary : [],
      articleHref: typeof articleHref === "function" ? articleHref : null,
      opensInNewTab: copy.opensInNewTab,
      glossaryCopy,
      warnOnce,
    }),
    [glossary, articleHref, copy.opensInNewTab, glossaryCopy, warnOnce],
  );

  const valid = !!article && typeof article === "object" && typeof article.slug === "string" && typeof article.title === "string";
  React.useEffect(() => {
    if (!valid) console.error("[rello-ui.help-article] article is missing its slug or title; nothing shown", { slug: (article as { slug?: unknown })?.slug });
  }, [valid, article]);

  const [copyStatus, setCopyStatus] = React.useState("");
  const statusTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => {
    if (statusTimer.current) clearTimeout(statusTimer.current);
  }, []);

  if (!valid) return null;

  const body = Array.isArray(article.body) ? article.body : [];
  const selfHref = articleLink(inline, article.slug);
  const articlePlans = helpArticlePlans(article.plans, plans);
  const settings: HelpBlocksSettings = {
    variant,
    images: images && typeof images === "object" ? images : {},
    sectionLevel: panel ? 5 : 2,
    idPrefix: panel ? `${uid}-` : "",
    copy,
    stepCopy,
    onGoTo: typeof onGoTo === "function" ? onGoTo : undefined,
    stepNumbers: numberHelpSteps(body),
  };
  const messageUs = () => {
    try {
      onMessageUs();
    } catch (err) {
      console.error("[rello-ui.help-article] onMessageUs threw", { slug: article.slug, err });
    }
  };
  const feedback = (helpful: boolean, meta: HelpEventMeta) => {
    try {
      onFeedback(helpful, meta);
    } catch (err) {
      console.error("[rello-ui.help-article] onFeedback threw", { slug: article.slug, helpful, err });
    }
  };
  const badge = (
    <PlanBadge plans={articlePlans} allPlans={plans} userPlanKeys={userPlanKeys} seePlansHref={seePlansHref} copy={planBadgeCopy} />
  );
  const newTab = (
    <>
      <ExternalIcon />
      <span className="rha-sr"> {copy.opensInNewTab}</span>
    </>
  );

  if (panel) {
    return (
      <div className={cn("rha-root rha-panel", className)} data-variant="panel">
        <HelpStyles />
        <HelpStyleScope>
          <HelpInlineProvider value={inline}>
            <div className="rha-bar">
              {typeof onBack === "function" ? (
                <button type="button" onClick={onBack}>
                  <ChevronLeft />
                  {copy.back}
                </button>
              ) : null}
              {selfHref ? (
                <a href={selfHref} target="_blank" rel="noopener">
                  {copy.openFullPage}
                  {newTab}
                </a>
              ) : null}
            </div>
            <article className="rha-body" aria-labelledby={titleId}>
              <HelpHeading level={4} id={titleId} className="rha-title" tabIndex={-1}>
                {article.title}
              </HelpHeading>
              {badge}
              <QuickAnswer article={article} copy={quickAnswerCopy} headingLevel={5} />
              <HelpBlocks blocks={body} settings={settings} />
              {selfHref ? (
                <a className="rha-fullart" href={selfHref} target="_blank" rel="noopener">
                  {copy.seeFullArticle}
                  {newTab}
                </a>
              ) : null}
            </article>
            <div className="rha-still">
              <button type="button" className="rha-btn" onClick={messageUs}>
                {copy.messageUs}
              </button>
            </div>
          </HelpInlineProvider>
        </HelpStyleScope>
      </div>
    );
  }

  const steps = collectHelpSteps(body);
  const lastSteps = body.reduce((at, b, i) => (b && b.t === "steps" ? i : at), -1);
  const video = article.video ? <VideoSlot video={article.video} title={article.title} copy={videoCopy} startRef={startVideo} /> : null;
  const related = (Array.isArray(article.related) ? article.related : [])
    .map((slug) => {
      let title: string | null | undefined = null;
      try {
        title = articleTitle?.(slug);
      } catch (err) {
        console.error("[rello-ui.help-article] articleTitle threw", { slug, err });
      }
      const href = articleLink(inline, slug);
      return typeof title === "string" && title.trim() !== "" && href ? { slug, title, href } : null;
    })
    .filter((r): r is { slug: string; title: string; href: string } => r !== null);
  const crumbList = (Array.isArray(crumbs) ? crumbs : []).filter((c) => c && typeof c.label === "string" && c.label.trim() !== "");

  const copyLink = async () => {
    let url = typeof shareUrl === "string" && shareUrl.trim() !== "" ? shareUrl : selfHref ?? "";
    try {
      if (url && typeof window !== "undefined") url = new URL(url, window.location.href).toString();
    } catch {
      /* keep the link as given */
    }
    const say = (words: string) => {
      setCopyStatus(words);
      if (statusTimer.current) clearTimeout(statusTimer.current);
      statusTimer.current = setTimeout(() => setCopyStatus(""), 6000);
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

  return (
    <div className={cn("rha-root rha-page", className)} data-variant="page">
      <HelpStyles />
      <HelpStyleScope>
        <HelpInlineProvider value={inline}>
          {crumbList.length > 0 ? (
            <nav className="rha-crumb" aria-label={copy.breadcrumbLabel}>
              <ol>
                {crumbList.map((c, i) => {
                  const href = c.href ? safeHelpHref(c.href) : null;
                  return (
                    <li key={i}>
                      {href ? <a href={href}>{c.label}</a> : <span>{c.label}</span>}
                      <ChevronRight />
                    </li>
                  );
                })}
                <li aria-current="page">{article.title}</li>
              </ol>
            </nav>
          ) : null}
          <div className="rha-grid">
            <article className="rha-body" aria-labelledby={titleId}>
              <HelpHeading level={1} id={titleId} className="rha-title">
                {article.title}
              </HelpHeading>
              <div className="rha-meta">
                <span>{copy.meta(helpReadMinutes(article.readMinutes), formatHelpUpdated(article.updatedAt))}</span>
                <WatchInstead video={article.video} copy={resolveHelpCopy(VIDEO_SLOT_DEFAULT_COPY, videoCopy)} onPress={() => startVideo.current?.()} />
                {badge}
              </div>
              <QuickAnswer article={article} copy={quickAnswerCopy} headingLevel={2} />
              <HelpBlocks blocks={body} settings={settings} insertAfter={lastSteps >= 0 && video ? { index: lastSteps, node: video } : undefined} />
              {lastSteps < 0 ? video : null}
              {showFeedback !== false ? (
                <section className="rha-fb" aria-labelledby={`${uid}-fb`}>
                  <HelpFeedback
                    onFeedback={feedback}
                    onNote={typeof onNote === "function" ? onNote : undefined}
                    copy={noteCopy}
                    heading={
                      <h2 id={`${uid}-fb`} className="rha-fb-h">
                        {copy.feedbackHeading}
                      </h2>
                    }
                  />
                </section>
              ) : null}
              {related.length > 0 ? (
                <>
                  <h2 className="rha-h2">{copy.related}</h2>
                  <ul className="rha-related">
                    {related.map((r) => (
                      <li key={r.slug}>
                        <a href={r.href}>
                          {r.title}
                          <ChevronRight />
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </article>
            <aside className="rha-rail" aria-label={copy.toolsLabel}>
              {steps.length > 0 ? (
                <nav className="rha-toc" aria-labelledby={`${uid}-toc`}>
                  <p id={`${uid}-toc`} className="rha-toc-h">
                    {copy.onThisPage}
                  </p>
                  <ol>
                    {steps.map((st) => (
                      <li key={st.n}>
                        <a href={`#${helpStepAnchorId(st.n)}`}>{st.title}</a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}
              <button type="button" className="rha-btn" onClick={() => void copyLink()}>
                <LinkIcon />
                {copy.copyLink}
              </button>
              <button type="button" className="rha-btn rha-btn--primary" onClick={messageUs}>
                {copy.messageUs}
              </button>
              <p className="rha-status" role="status" aria-live="polite">
                {copyStatus}
              </p>
            </aside>
          </div>
        </HelpInlineProvider>
      </HelpStyleScope>
    </div>
  );
}

