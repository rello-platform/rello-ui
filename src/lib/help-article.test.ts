import { describe, expect, it } from "vitest";
import {
  HELP_ARTICLE_DEFAULT_COPY,
  PLAN_BADGE_DEFAULT_COPY,
  collectHelpSteps,
  findHelpGlossaryTerm,
  formatHelpUpdated,
  helpArticlePlans,
  helpMarkerBox,
  helpOrList,
  helpSupportEmail,
  readHelpPlans,
  resolveHelpCopy,
  safeHelpHref,
} from "./help-article";
import { FIXTURE_ARTICLE, FIXTURE_GLOSSARY, FIXTURE_PLANS, articleWithGoTo } from "../test/help-article-fixture";

/* v2.65.0 (HELP PAGES P-6): the pure contract of the help article pieces (root entry). */

const RATES = FIXTURE_PLANS.filter((p) => p.key === "rates");

describe("readHelpPlans (R-10, R-20 item 2)", () => {
  it("the reader has the article's plan: included, no plan line", () => {
    const r = readHelpPlans(RATES, ["rates"], FIXTURE_PLANS);
    expect(r).toEqual({ status: "included", articlePlanNames: ["Rates"], readerPlanNames: ["Rates"], showPlanLine: false });
  });
  it("the reader is on another plan we can name: not included, the plan line shows with the reader's plan", () => {
    const r = readHelpPlans(RATES, ["signature"], FIXTURE_PLANS);
    expect(r).toEqual({ status: "not-included", articlePlanNames: ["Rates"], readerPlanNames: ["Signature"], showPlanLine: true });
  });
  it("the reader's plan unknown (null): nothing is said about it", () => {
    expect(readHelpPlans(RATES, null, FIXTURE_PLANS)).toEqual({ status: "unknown", articlePlanNames: ["Rates"], readerPlanNames: null, showPlanLine: false });
  });
  it("a reader key no plan has: the line is left out, never a guess", () => {
    const r = readHelpPlans(RATES, ["rates-plus"], FIXTURE_PLANS);
    expect(r.status).toBe("not-included");
    expect(r.readerPlanNames).toBeNull();
    expect(r.showPlanLine).toBe(false);
  });
  it("a list with something unreadable in it counts as unknown", () => {
    expect(readHelpPlans(RATES, ["signature", 7 as unknown as string], FIXTURE_PLANS).status).toBe("unknown");
  });
  it("the reader with no plan at all: the line shows without a 'You're on' part", () => {
    const r = readHelpPlans(RATES, [], FIXTURE_PLANS);
    expect(r).toMatchObject({ status: "not-included", readerPlanNames: [], showPlanLine: true });
    expect(PLAN_BADGE_DEFAULT_COPY.youreOn([])).toBe("");
  });
  it("an article with no plan names: no pill words, no line", () => {
    expect(readHelpPlans([], ["signature"], FIXTURE_PLANS)).toMatchObject({ articlePlanNames: [], showPlanLine: false });
  });
  it("helpArticlePlans keeps the article's order and drops keys the bundle doesn't have", () => {
    expect(helpArticlePlans(["rates", "gone", "signature"], FIXTURE_PLANS).map((p) => p.key)).toEqual(["rates", "signature"]);
  });
  it("the words: 'Part of the Rates plan.', 'You're on Signature.', two plans read 'A or B' / 'A and B'", () => {
    expect(PLAN_BADGE_DEFAULT_COPY.includedIn(["Rates"])).toBe("Included in: Rates");
    expect(PLAN_BADGE_DEFAULT_COPY.partOf(["Rates"])).toBe("Part of the Rates plan.");
    expect(PLAN_BADGE_DEFAULT_COPY.youreOn(["Signature"])).toBe("You're on Signature.");
    expect(PLAN_BADGE_DEFAULT_COPY.partOf(["Signature", "Rates"])).toBe("Part of the Signature or Rates plan.");
    expect(helpOrList(["A", "B", "C"])).toBe("A, B or C");
  });
});

describe("resolveHelpCopy", () => {
  it("takes visible strings and functions, keeps the default for blanks and wrong types", () => {
    const out = resolveHelpCopy(HELP_ARTICLE_DEFAULT_COPY, {
      copyLink: "Copy the link",
      back: "   ",
      takeMeThere: 4 as unknown as string,
      meta: (m) => `m=${m}`,
    });
    expect(out.copyLink).toBe("Copy the link");
    expect(out.back).toBe("Back");
    expect(out.takeMeThere).toBe("Take me there");
    expect(out.meta(3, null)).toBe("m=3");
  });
  it("no overrides → the defaults object itself", () => {
    expect(resolveHelpCopy(HELP_ARTICLE_DEFAULT_COPY, undefined)).toBe(HELP_ARTICLE_DEFAULT_COPY);
  });
});

describe("safeHelpHref", () => {
  it.each([
    ["https://help.example/a", "https://help.example/a"],
    ["http://localhost:3006/x", "http://localhost:3006/x"],
    ["mailto:help@example.com", "mailto:help@example.com"],
    ["/dashboard/help/x", "/dashboard/help/x"],
    ["#help-step-2", "#help-step-2"],
  ])("allows %s", (input, out) => {
    expect(safeHelpHref(input)).toBe(out);
  });
  it.each(["javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,x", "//evil.example/x", "/\\evil", "vbscript:x", "", "relative/path", null, 5])(
    "refuses %s",
    (input) => {
      expect(safeHelpHref(input)).toBeNull();
    },
  );
});

describe("other helpers", () => {
  it("findHelpGlossaryTerm matches the name or an alias, any case", () => {
    expect(findHelpGlossaryTerm(FIXTURE_GLOSSARY, "default assumptions")?.term).toBe("Default Assumptions");
    expect(findHelpGlossaryTerm(FIXTURE_GLOSSARY, " Sample Borrower ")?.term).toBe("Default Assumptions");
    expect(findHelpGlossaryTerm(FIXTURE_GLOSSARY, "nothing")).toBeNull();
  });
  it("formatHelpUpdated reads the day in UTC; junk → null", () => {
    expect(formatHelpUpdated(FIXTURE_ARTICLE.updatedAt)).toBe("Dec 9, 2026");
    expect(formatHelpUpdated("2026-12-09T23:59:59-07:00")).toBe("Dec 10, 2026");
    expect(formatHelpUpdated("not a date")).toBeNull();
  });
  it("helpSupportEmail accepts a plain address only", () => {
    expect(helpSupportEmail(" help@example.com ")).toBe("help@example.com");
    expect(helpSupportEmail("help at example")).toBeNull();
    expect(helpSupportEmail('a"<b>@x.com')).toBeNull();
  });
  it("helpMarkerBox: a circle at its centre, a box from its corner; a marker past the edge is not drawn", () => {
    expect(helpMarkerBox({ n: 1, kind: "circle", x: 0.5, y: 0.25 })).toEqual({ kind: "circle", n: 1, left: 50, top: 25, width: null, height: null });
    expect(helpMarkerBox({ kind: "box", x: 0.1, y: 0.2, w: 0.3, h: 0.1 })).toEqual({ kind: "box", n: null, left: 10, top: 20, width: 30, height: 10 });
    expect(helpMarkerBox({ kind: "box", x: 0.9, y: 0.2, w: 0.3, h: 0.1 })).toBeNull();
    expect(helpMarkerBox({ kind: "circle", x: 1.2, y: 0 })).toBeNull();
    expect(helpMarkerBox({ kind: "box", x: 0, y: 0, w: 0, h: 0.1 })).toBeNull();
  });
  it("collectHelpSteps numbers the article's 7 steps in order and reads goTo", () => {
    const steps = collectHelpSteps(articleWithGoTo().body);
    expect(steps.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(steps[0]).toEqual({ n: 1, title: "Open the Rate Widget page", goTo: { path: "/dashboard/account", guide: "account-menu" } });
    expect(steps[1]!.goTo).toBeNull();
  });
});
