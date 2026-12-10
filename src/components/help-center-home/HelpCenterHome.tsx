"use client";

import * as React from "react";
import type { HelpBundle, HelpFooterInfo, HelpSearchHit, HelpStartHere } from "@rello-platform/help-content";
import { helpSupportEmail, resolveHelpCopy, safeHelpHref } from "../../lib/help-article";
import {
  HELP_CENTER_HOME_DEFAULT_COPY,
  formatHelpShortDate,
  helpAgeMinutes,
  helpPopularArticles,
  helpRecentArticles,
  helpSha7,
  type HelpCenterHomeCopy,
  type HelpEventMeta,
  type HelpSearchCopy,
} from "../../lib/help-home";
import { cn } from "../../lib/cn";
import { ChevronRight } from "../help-article/help-icons";
import { HelpStyleScope, HelpStyles } from "../help-article/help-styles";
import { HelpSearch } from "../help-search/HelpSearch";
import { CheckIcon, HelpHomeStyleScope, HelpHomeStyles } from "./help-home-styles";

/*
 * HelpCenterHome (v2.66.0, HELP PAGES P-7; platform spec §4.5, built to approved M1), in M1's order:
 *   1. the hero: "Help Center", "Step-by-step guides and quick answers for <app>.", the search (HelpSearch) and the
 *      "Try:" chips;
 *   2. "Start here: Get set up" (left) — the app's Setup Guide steps for the reader's plan (R-14 D-10): "Your plan:
 *      <plan>", "N of M steps done." with a bar, each step a link to its how-to when it has an `articleSlug`, and
 *      "Read the full guide" to `guideSlug` (left out when null). The whole card is left out when `startHere` is absent;
 *      "Popular this week" (right) — the stats' slugs (R-13), left out when `popular` is null, absent or names none of
 *      the bundle's articles; never an invented list;
 *   3. "Browse by topic": the topic cards in their `order`, each with its featured articles and "All articles";
 *   4. "Recently updated" (the 5 newest by `updatedAt`) beside "Words to know" (the glossary's first 4);
 *   5. "Still stuck?": "Send us a message and <supportName> will answer by email. Or write to <supportEmail>." and
 *      "Message us" (R-15: the name and address come from the bundle's `names`, never typed here);
 *   6. the footer (R-3): "Help content <sha7> · updated <age>", plus "· couldn't refresh" when `footer.stale`.
 *
 * R-5: takes everything as props; fetches nothing, reads no env, decides no plan.
 */

export interface HelpCenterHomeProps {
  bundle: Pick<HelpBundle, "names" | "topics" | "articles" | "glossary">;
  /** help-content's `createHelpSearch(bundle)`. */
  search: (query: string) => HelpSearchHit[];
  /** The app's Setup Guide steps for the reader's plan (R-14 D-10). Absent: no "Start here". */
  startHere?: HelpStartHere;
  /** Slugs from the help Worker's stats (R-13), most viewed first. null/absent (or unreadable): no "Popular this week". */
  popular?: string[] | null;
  articleHref: (slug: string) => string;
  /** "Message us" under "Still stuck?": the app opens its bubble's composer. */
  onMessageUs: () => void;
  footer: HelpFooterInfo;
  /** A search result was chosen. Omitted: the browser goes to `articleHref(slug)`. */
  onOpenArticle?: (slug: string) => void;
  /** The zero-result event (HelpSearch). */
  onZeroResults?: (query: string, meta: HelpEventMeta) => void;
  /** "Try:" chips under the search (M1: "website rates", "signature", "change my plan"). */
  suggestions?: string[];
  /** A topic's own page, for "All articles". Omitted: "All articles" opens the full list in the card. */
  topicHref?: (topicKey: string) => string;
  /** For the footer's age; default `Date.now`. */
  now?: () => number;
  copy?: Partial<HelpCenterHomeCopy>;
  searchCopy?: Partial<HelpSearchCopy>;
  className?: string;
}

const isArticle = (a: unknown): a is HelpBundle["articles"][number] =>
  !!a && typeof a === "object" && typeof (a as { slug?: unknown }).slug === "string" && typeof (a as { title?: unknown }).title === "string";

export function HelpCenterHome(props: HelpCenterHomeProps) {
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
    className,
  } = props;
  const copy = resolveHelpCopy(HELP_CENTER_HOME_DEFAULT_COPY, copyIn);
  const uid = React.useId();
  const [openTopics, setOpenTopics] = React.useState<Set<string>>(() => new Set());

  const names = bundle && typeof bundle === "object" && bundle.names && typeof bundle.names === "object" ? bundle.names : null;
  const articles = React.useMemo(() => (Array.isArray(bundle?.articles) ? bundle.articles.filter(isArticle) : []), [bundle]);
  const bySlug = React.useMemo(() => new Map(articles.map((a) => [a.slug, a])), [articles]);
  const topics = React.useMemo(
    () =>
      (Array.isArray(bundle?.topics) ? bundle.topics : [])
        .filter((t) => !!t && typeof t.key === "string" && typeof t.title === "string")
        .sort((a, b) => (Number.isFinite(a.order) ? a.order : 0) - (Number.isFinite(b.order) ? b.order : 0)),
    [bundle],
  );
  const topicTitle = React.useCallback((key: string) => topics.find((t) => t.key === key)?.title ?? null, [topics]);

  const href = (slug: string): string | null => {
    try {
      return safeHelpHref(articleHref(slug));
    } catch (err) {
      console.error("[rello-ui.help-center-home] articleHref threw", { slug, err });
      return null;
    }
  };
  const open = (slug: string) => {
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

  /* 2. Start here (R-14 D-10) */
  const steps = startHere && Array.isArray(startHere.steps) ? startHere.steps.filter((s) => !!s && typeof s.label === "string" && s.label.trim() !== "") : [];
  const doneCount = steps.filter((s) => s.done === true).length;
  const guideHref = startHere && typeof startHere.guideSlug === "string" && startHere.guideSlug !== "" ? href(startHere.guideSlug) : null;
  const startCard =
    startHere && steps.length > 0 ? (
      <section className="rhh-card" aria-labelledby={`${uid}-start`}>
        <div className="rhh-sh">
          <h2 id={`${uid}-start`}>{copy.startHereTitle}</h2>
          {typeof startHere.planName === "string" && startHere.planName.trim() !== "" ? <span className="rhh-pill">{copy.yourPlan(startHere.planName)}</span> : null}
        </div>
        <p className="rhh-intro">
          {copy.startHereIntro} {copy.stepsDone(doneCount, steps.length)}
        </p>
        <div className="rhh-bar" role="progressbar" aria-label={copy.startHereTitle} aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={doneCount} aria-valuetext={copy.stepsDone(doneCount, steps.length)}>
          <i style={{ width: `${steps.length ? Math.round((doneCount / steps.length) * 100) : 0}%` }} />
        </div>
        <ol className="rhh-steps">
          {steps.map((s, i) => {
            const to = typeof s.articleSlug === "string" && s.articleSlug !== "" ? href(s.articleSlug) : null;
            const inner = (
              <>
                <span className="rhh-dot" aria-hidden="true">
                  {s.done === true ? <CheckIcon /> : i + 1}
                </span>
                <span>
                  {s.label}
                  {s.done === true ? <span className="rha-sr"> {copy.stepDone}</span> : null}
                </span>
              </>
            );
            return (
              <li key={`${i}-${s.label}`} className="rhh-step" data-done={s.done === true ? "" : undefined}>
                {to ? <a href={to}>{inner}</a> : <span>{inner}</span>}
              </li>
            );
          })}
        </ol>
        {guideHref ? (
          <a className="rhh-guide" href={guideHref}>
            {copy.readFullGuide}
            <ChevronRight />
          </a>
        ) : null}
      </section>
    ) : null;

  /* 2. Popular this week (R-13) */
  const popularList = helpPopularArticles(popular, articles, 5);
  const popularCard =
    popularList && popularList.length > 0 ? (
      <section className="rhh-card" aria-labelledby={`${uid}-pop`}>
        <h2 id={`${uid}-pop`}>{copy.popularTitle}</h2>
        <ul className="rhh-links">
          {popularList.map((a) => {
            const to = href(a.slug);
            return to ? (
              <li key={a.slug}>
                <a href={to}>
                  {a.title}
                  <ChevronRight />
                </a>
              </li>
            ) : null;
          })}
        </ul>
      </section>
    ) : null;

  /* 3. Topics */
  const topicCards = topics.map((t) => {
    const inTopic = articles.filter((a) => a.topic === t.key);
    const featured = (Array.isArray(t.featured) ? t.featured : []).map((s) => bySlug.get(s)).filter((a): a is NonNullable<typeof a> => !!a && a.topic === t.key);
    const shortList = (featured.length > 0 ? featured : inTopic).slice(0, 3);
    const expanded = openTopics.has(t.key);
    const shown = expanded ? [...shortList, ...inTopic.filter((a) => !shortList.includes(a))] : shortList;
    if (shown.length === 0) return null;
    let topicLink: string | null = null;
    if (typeof topicHref === "function") {
      try {
        topicLink = safeHelpHref(topicHref(t.key));
      } catch (err) {
        console.error("[rello-ui.help-center-home] topicHref threw", { topic: t.key, err });
      }
    }
    const listId = `${uid}-t-${t.key}`;
    return (
      <section key={t.key} className="rhh-card rhh-topic" aria-labelledby={`${listId}-h`}>
        <h3 id={`${listId}-h`}>{t.title}</h3>
        {typeof t.blurb === "string" && t.blurb.trim() !== "" ? <p>{t.blurb}</p> : null}
        <ul className="rhh-links" id={listId}>
          {shown.map((a) => {
            const to = href(a.slug);
            return to ? (
              <li key={a.slug}>
                <a href={to}>{a.title}</a>
              </li>
            ) : null;
          })}
        </ul>
        {topicLink ? (
          <a className="rhh-all" href={topicLink}>
            {copy.allArticles}
            <ChevronRight />
          </a>
        ) : inTopic.length > shortList.length ? (
          <button
            type="button"
            className="rhh-all"
            aria-expanded={expanded}
            aria-controls={listId}
            onClick={() =>
              setOpenTopics((prev) => {
                const next = new Set(prev);
                if (next.has(t.key)) next.delete(t.key);
                else next.add(t.key);
                return next;
              })
            }
          >
            {expanded ? copy.fewerArticles : copy.allArticles}
            <ChevronRight />
          </button>
        ) : null}
      </section>
    );
  });
  const anyTopic = topicCards.some((c) => c !== null);

  /* 4. Recently updated, Words to know */
  const recent = helpRecentArticles(articles, 5);
  const words = (Array.isArray(bundle?.glossary) ? bundle.glossary : []).filter((g) => !!g && typeof g.term === "string" && typeof g.meaning === "string").slice(0, 4);

  /* 5. Still stuck (R-15) */
  const supportName = names && typeof names.supportName === "string" && names.supportName.trim() !== "" ? names.supportName : null;
  const supportEmail = helpSupportEmail(names?.supportEmail);
  React.useEffect(() => {
    if (!supportEmail) console.error("[rello-ui.help-center-home] the bundle's names.supportEmail is not an address; it is left out", { supportEmail: names?.supportEmail });
  }, [supportEmail, names?.supportEmail]);

  /* 6. Footer (R-3) */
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

  return (
    <div className={cn("rha-root rhh", className)}>
      <HelpStyles />
      <HelpHomeStyles />
      <HelpStyleScope>
        <HelpHomeStyleScope>
          <header className="rhh-hero">
            <h1>{copy.title}</h1>
            {appName ? <p>{copy.subtitle(appName)}</p> : null}
            <HelpSearch search={search} onPick={open} topicTitle={topicTitle} onZeroResults={onZeroResults} suggestions={suggestions} copy={searchCopy} />
          </header>
          {startCard || popularCard ? (
            <div className={cn("rhh-row", startCard && popularCard ? "rhh-row--wide" : "")}>
              {startCard}
              {popularCard}
            </div>
          ) : null}
          {anyTopic ? (
            <section aria-labelledby={`${uid}-topics`}>
              <h2 className="rhh-h2" id={`${uid}-topics`}>
                {copy.topicsTitle}
              </h2>
              <div className="rhh-topics">{topicCards}</div>
            </section>
          ) : null}
          {recent.length > 0 || words.length > 0 ? (
            <div className="rhh-row">
              {recent.length > 0 ? (
                <section className="rhh-card" aria-labelledby={`${uid}-recent`}>
                  <h2 id={`${uid}-recent`}>{copy.recentTitle}</h2>
                  <ul className="rhh-links">
                    {recent.map((a) => {
                      const to = href(a.slug);
                      const date = formatHelpShortDate(a.updatedAt);
                      return to ? (
                        <li key={a.slug}>
                          <a href={to}>
                            <span>{a.title}</span>
                            {date ? <small>{copy.updated(date)}</small> : null}
                          </a>
                        </li>
                      ) : null;
                    })}
                  </ul>
                </section>
              ) : null}
              {words.length > 0 ? (
                <section className="rhh-card" aria-labelledby={`${uid}-words`}>
                  <h2 id={`${uid}-words`}>{copy.wordsTitle}</h2>
                  <dl className="rhh-words">
                    {words.map((g) => (
                      <React.Fragment key={g.term}>
                        <dt>{g.term}</dt>
                        <dd>{g.meaning}</dd>
                      </React.Fragment>
                    ))}
                  </dl>
                </section>
              ) : null}
            </div>
          ) : null}
          <section className="rhh-stuck" aria-labelledby={`${uid}-stuck`}>
            <div>
              <h2 id={`${uid}-stuck`}>{copy.stuckTitle}</h2>
              <p>
                {supportName ? copy.stuckText(supportName) : null}
                {supportEmail ? (
                  <>
                    {supportName ? " " : null}
                    {copy.writeTo} <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
                  </>
                ) : null}
              </p>
            </div>
            <button type="button" className="rha-btn rha-btn--primary" onClick={messageUs}>
              {copy.messageUs}
            </button>
          </section>
          {footerLine ? (
            <p className="rhh-foot" data-stale={footer?.stale === true ? "" : undefined}>
              {footerLine}
              {footer?.stale === true ? ` ${copy.footerStale}` : null}
            </p>
          ) : null}
        </HelpHomeStyleScope>
      </HelpStyleScope>
    </div>
  );
}
HelpCenterHome.displayName = "HelpCenterHome";
