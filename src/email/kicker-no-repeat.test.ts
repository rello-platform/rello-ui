import { describe, expect, it } from "vitest";
import { PLATFORM_BRAND, type PlatformSlug } from "@rello-platform/slugs";
import { renderRelloEmail, type RelloEmailAudience, type RelloEmailBrand, type RelloEmailInput } from "./index";
import { baselineInput } from "../test/email-logo-baseline";

/**
 * v2.50.0 (TRANS-EMAIL 731). Kelly, going through his inbox, called the
 * platform's emails "not good" one by one; one cause was a header that says
 * the sender's name twice: the name as header text, then a default kicker
 * built from the same name ("Rello · Summit Peak Lending", "From Summit Peak
 * Lending"). When the header prints a name as TEXT (a brand with no usable
 * logo), the default kicker never contains that name. A header with a logo,
 * a caller's own kicker, and mail with no brand are exactly as before.
 */

const LOGO = "https://cdn.example-mortgage.com/brand/logo.png";
const NAME = "Summit Peak Lending";

/** The kicker div's inner HTML, or null when the header has none. */
function kickerHtml(html: string): string | null {
  const m = html.match(/<div style="font-size:12px;letter-spacing:\.1em;text-transform:uppercase;color:#ffffff;">(.*?)<\/div>/);
  return m ? m[1] : null;
}

/** The header's name printed as text (no logo), or null. */
function headerTextName(html: string): string | null {
  const m = html.match(/<div style="font-size:22px;font-weight:700;color:#ffffff;margin:0 0 10px;">(.*?)<\/div>/);
  return m ? m[1] : null;
}

function make(
  app: PlatformSlug,
  audience: RelloEmailAudience,
  brand: RelloEmailBrand | null,
  extra: Partial<RelloEmailInput> = {},
): RelloEmailInput {
  return { ...baselineInput(app, audience), brand, ...extra };
}

describe("default kicker never repeats the name the header prints as text", () => {
  it("pro, PathfinderPro-style (companyName = brand name, no logo): no \"<platform> · <name>\"; the platform word alone", () => {
    const r = renderRelloEmail(make("pathfinder-pro", "pro", { name: NAME }, { companyName: NAME }));
    expect(headerTextName(r.html)).toBe(NAME);
    expect(kickerHtml(r.html)).toBe(PLATFORM_BRAND.name);
    expect(r.html).not.toContain(`${PLATFORM_BRAND.name} · ${NAME}`);
    expect(r.text.split("\n").slice(0, 2)).toEqual([NAME, PLATFORM_BRAND.name]);
  });

  it("consumer, company = brand name, no logo: no \"From <name>\" kicker at all, in HTML or text", () => {
    const r = renderRelloEmail(make("open-house-hub", "consumer", { name: NAME }, { companyName: NAME }));
    expect(headerTextName(r.html)).toBe(NAME);
    expect(kickerHtml(r.html)).toBeNull();
    expect(r.text).not.toContain(`From ${NAME}`);
    expect(r.text.split("\n").slice(0, 3)).toEqual([NAME, "", "Your plan is ready, Sarah."]);
  });

  it("consumer, brand and no company, no logo: no \"From <brand>\" kicker", () => {
    const r = renderRelloEmail(make("home-scout", "consumer", { name: NAME }, { companyName: null }));
    expect(headerTextName(r.html)).toBe(NAME);
    expect(kickerHtml(r.html)).toBeNull();
    expect(r.text).not.toContain(`From ${NAME}`);
  });

  it("a company that merely CONTAINS the header's name as whole words also counts (\"Summit Peak\" over \"From Summit Peak Mortgage\")", () => {
    const r = renderRelloEmail(make("home-scout", "consumer", { name: "Summit Peak" }, { companyName: "Summit Peak Mortgage" }));
    expect(kickerHtml(r.html)).toBeNull();
    const pro = renderRelloEmail(make("pathfinder-pro", "pro", { name: "Summit Peak" }, { companyName: "Summit Peak Mortgage" }));
    expect(kickerHtml(pro.html)).toBe(PLATFORM_BRAND.name);
  });

  it("matches across case, spacing and control characters", () => {
    const r = renderRelloEmail(make("home-scout", "consumer", { name: NAME }, { companyName: "  summit\u0000 PEAK   lending " }));
    expect(kickerHtml(r.html)).toBeNull();
  });

  it("a different company still shows: header \"Dana Reyes\", kicker \"From Reyes Home Loans\" / \"<platform> · Reyes Home Loans\"", () => {
    const c = renderRelloEmail(make("home-scout", "consumer", { name: "Dana Reyes" }, { companyName: "Reyes Home Loans" }));
    expect(kickerHtml(c.html)).toBe("From Reyes Home Loans");
    const p = renderRelloEmail(make("pathfinder-pro", "pro", { name: "Dana Reyes" }, { companyName: "Reyes Home Loans" }));
    expect(kickerHtml(p.html)).toBe(`${PLATFORM_BRAND.name} · Reyes Home Loans`);
  });

  it("only whole words: header \"Ann\" does not swallow \"From Annex Homes\"", () => {
    const r = renderRelloEmail(make("home-scout", "consumer", { name: "Ann" }, { companyName: "Annex Homes" }));
    expect(kickerHtml(r.html)).toBe("From Annex Homes");
  });

  it("a header with a LOGO keeps today's defaults exactly", () => {
    const c = renderRelloEmail(make("home-scout", "consumer", { name: NAME, logoUrl: LOGO }, { companyName: NAME }));
    expect(kickerHtml(c.html)).toBe(`From ${NAME}`);
    const p = renderRelloEmail(make("pathfinder-pro", "pro", { name: NAME, logoUrl: LOGO }, { companyName: NAME }));
    expect(kickerHtml(p.html)).toBe(`${PLATFORM_BRAND.name} · ${NAME}`);
  });

  it("a logo the shell can't draw (an SVG) puts the name in the header as text, so the rule applies", () => {
    const r = renderRelloEmail(make("home-scout", "consumer", { name: NAME, logoUrl: "https://cdn.example.com/a.svg" }, { companyName: NAME }));
    expect(headerTextName(r.html)).toBe(NAME);
    expect(kickerHtml(r.html)).toBeNull();
  });

  it("a caller's own kicker is printed as given, even when it repeats the header's name", () => {
    const r = renderRelloEmail(make("prequal-pro", "pro", { name: NAME }, { kicker: `PreQual Pro · from ${NAME}` }));
    expect(kickerHtml(r.html)).toBe(`PreQual Pro · from ${NAME}`);
  });

  it("no brand: the app logo heads the email and every default is as before", () => {
    expect(kickerHtml(renderRelloEmail(make("home-scout", "pro", null)).html)).toBe("Home Scout · ClearPath Utah Mortgage");
    expect(kickerHtml(renderRelloEmail(make("home-scout", "consumer", null)).html)).toBe("From ClearPath Utah Mortgage");
    expect(kickerHtml(renderRelloEmail(make("home-scout", "admin", null)).html)).toBe("Home Scout · Platform alert");
  });
});
