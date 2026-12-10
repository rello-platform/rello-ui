import type { HelpArticle, HelpBundle, HelpGlossaryTerm, HelpNames, HelpSearchHit, HelpSearchReason, HelpSearchResult, HelpTopic } from "@rello-platform/help-content";
import { FIXTURE_ARTICLE, FIXTURE_GLOSSARY } from "./help-article-fixture";

/*
 * v2.66.0 (HELP PAGES P-7): a small bundle for HelpCenterHome, HelpSearch and HelpTab, and a search function with
 * help-content's contract (createHelpSearch, v0.4.0 src/search.ts @ 1d0e9f01): trimmed query; under 2 characters →
 * [] with reason "too-short"; found nothing → reason "no-match"; at most 8 hits.
 */

export const FIXTURE_NAMES: HelpNames = {
  app: "PathfinderPro",
  helpTitle: "PathfinderPro Help",
  // R-15: the support name and address come from the bundle (PLATFORM_BRAND upstream); a test value here.
  supportName: "Example Support",
  supportEmail: "support@example.com",
};

function article(slug: string, title: string, topic: string, updatedAt: string): HelpArticle {
  return { ...FIXTURE_ARTICLE, slug, title, topic, updatedAt, related: [], routes: [] };
}

export const HOME_ARTICLES: HelpArticle[] = [
  FIXTURE_ARTICLE, // put-your-rates-on-your-website, rates, 2026-12-09
  article("turn-on-your-lenders", "Turn on your lenders and set how you’re paid", "rates", "2026-12-08T10:00:00.000Z"),
  article("set-the-sample-borrower", "Set the sample borrower behind your rates", "rates", "2026-12-05T10:00:00.000Z"),
  article("how-often-do-rates-update", "How often do my rates update?", "rates", "2026-11-20T10:00:00.000Z"),
  article("create-your-signature", "Create and design your email signature", "signature", "2026-12-07T10:00:00.000Z"),
  article("get-started-with-rates", "Get started with Rates", "plan", "2026-12-04T10:00:00.000Z"),
  article("change-your-plan", "Change your plan", "plan", "2026-12-03T10:00:00.000Z"),
];

export const HOME_TOPICS: HelpTopic[] = [
  { key: "signature", title: "Email Signature", blurb: "Your signature with today’s rates in every email", order: 2, featured: ["create-your-signature"] },
  { key: "plan", title: "Your plan & billing", blurb: "Plans, upgrades, your card and cancelling", order: 1, featured: ["get-started-with-rates", "change-your-plan"] },
  { key: "rates", title: "Rates", blurb: "Your lenders, your comp and the rates you show", order: 3, featured: ["put-your-rates-on-your-website", "turn-on-your-lenders", "set-the-sample-borrower"] },
];

export const HOME_GLOSSARY: HelpGlossaryTerm[] = [
  ...FIXTURE_GLOSSARY,
  { term: "Par", meaning: "The rate whose price is closest to zero points", aliases: [], seeAlso: null },
  { term: "Lock period", meaning: "How long the rate is held", aliases: [], seeAlso: null },
  { term: "Rate sheet", meaning: "A lender’s daily price list", aliases: [], seeAlso: null },
  { term: "Fifth term", meaning: "Not shown: Words to know lists four", aliases: [], seeAlso: null },
];

export const HOME_BUNDLE: Pick<HelpBundle, "names" | "topics" | "articles" | "glossary"> = {
  names: FIXTURE_NAMES,
  topics: HOME_TOPICS,
  articles: HOME_ARTICLES,
  glossary: HOME_GLOSSARY,
};

function result(hits: HelpSearchHit[], reason: HelpSearchReason): HelpSearchResult {
  return Object.assign(hits, { reason });
}

const hit = (a: HelpArticle, matchedTerms: string[]): HelpSearchHit => ({ slug: a.slug, title: a.title, topic: a.topic, score: 1, matchedTerms });

/** Queries the fake index answers; anything else of 2+ characters finds nothing. */
export const FIXTURE_HITS: Record<string, HelpSearchHit[]> = {
  "website rates": [hit(HOME_ARTICLES[0]!, ["website", "rates"])],
  rates: [hit(HOME_ARTICLES[0]!, ["rates"]), hit(HOME_ARTICLES[1]!, []), hit(HOME_ARTICLES[2]!, ["rates"])],
  signture: [hit(HOME_ARTICLES[4]!, ["signature"])],
};

/** createHelpSearch's contract over FIXTURE_HITS. Each call is recorded in `calls`. */
export function fixtureSearch(): ((q: string) => HelpSearchResult) & { calls: string[] } {
  const calls: string[] = [];
  const fn = (query: string): HelpSearchResult => {
    calls.push(query);
    const q = [...(typeof query === "string" ? query.trim() : "")];
    if (q.length < 2) return result([], "too-short");
    const hits = FIXTURE_HITS[q.join("").toLowerCase()];
    return hits ? result(hits.map((h) => ({ ...h })), "ok") : result([], "no-match");
  };
  return Object.assign(fn, { calls });
}
