import { describe, expect, it } from "vitest";
import { renderRelloEmail, type RelloEmailAudience, type RelloEmailBrand, type RelloEmailInput } from "./index";
import { baselineInput } from "../test/email-logo-baseline";
import { drawsBrandLogo, groupDigests } from "../test/email-logo-strip-matrix";
import before from "./fixtures/v2.51.0-before-logo-strip.json";
import { asBeforeLogoStrip } from "../test/before-logo-strip";

/**
 * v2.52.0 (TRANS-EMAIL 746): a brand's logo sits on a white strip at the top of
 * the email, above the coloured band, instead of on the band itself. Kelly
 * (2026-11-30): "I like when the logo is at the top". Most lender logos are a
 * dark mark on a clear background, which reads badly on a dark brand colour.
 * The band keeps the kicker and headline. With no usable logo, and with no
 * brand at all (the app's own logo), every byte is as at v2.51.0.
 */

const LOGO = "https://cdn.example-mortgage.com/brand/logo.png";
const BRAND: RelloEmailBrand = { name: "ClearPath Utah Mortgage", logoUrl: LOGO, primary: "#0f766e" };
const BRANDED_AUDIENCES: readonly RelloEmailAudience[] = ["consumer", "pro"];

function branded(audience: RelloEmailAudience, brand: RelloEmailBrand | null, extra: Partial<RelloEmailInput> = {}): RelloEmailInput {
  return { ...baselineInput("prequal-pro", audience), brand, ...extra };
}

/** The <tr> rows of the outer table, in order. */
function topRows(html: string): string[] {
  const inner = html.slice(html.indexOf("max-width:600px"));
  return [...inner.matchAll(/<tr><td align="center" bgcolor="[^"]+"[^>]*>.*?<\/td><\/tr>/g)].map((m) => m[0]);
}

describe("brand logo on a white strip at the top", () => {
  for (const audience of BRANDED_AUDIENCES) {
    it(`${audience}: the first row is a white strip holding only the logo, then the coloured band`, () => {
      const { html } = renderRelloEmail(branded(audience, BRAND));
      const [strip, band] = topRows(html);
      expect(strip).toMatch(/^<tr><td align="center" bgcolor="#ffffff" style="background:#ffffff;/);
      expect(strip).toContain(`<img src="${LOGO}" width="200" alt="ClearPath Utah Mortgage"`);
      expect(strip).toContain("max-width:200px;max-height:64px;height:auto;");
      // Only the logo: no kicker, no headline, no text on the strip.
      expect(strip.replace(/<img [^>]*>/, "").replace(/<[^>]+>/g, "")).toBe("");
      // The strip carries the card's rounded top; the band below it does not.
      expect(strip).toContain("border-radius:10px 10px 0 0;");
      expect(band).toMatch(/^<tr><td align="center" bgcolor="#[0-9a-f]{6}"/);
      expect(band).not.toContain("bgcolor=\"#ffffff\"");
      expect(band).not.toContain("border-radius");
      expect(band).not.toContain("<img");
      expect(band).toContain(">Your plan is ready, Sarah.</div>");
    });

    it(`${audience}: the logo appears exactly once, before the kicker and headline`, () => {
      const { html } = renderRelloEmail(branded(audience, BRAND));
      expect(html.split(`src="${LOGO}"`).length - 1).toBe(1);
      expect(html.indexOf(`src="${LOGO}"`)).toBeLessThan(html.indexOf("Your plan is ready, Sarah.</div>"));
    });

    it(`${audience}: the white is a fixed bgcolor and style, never transparent`, () => {
      const [strip] = topRows(renderRelloEmail(branded(audience, BRAND)).html);
      expect(strip).toContain('bgcolor="#ffffff"');
      expect(strip).toContain("background:#ffffff;");
      expect(strip).not.toMatch(/transparent/);
    });

  }

  it("consumer, nameless brand with a logo, no company, no headline: the band shrinks to a thin colour rule under the strip", () => {
    const { html } = renderRelloEmail(branded("consumer", { name: "", logoUrl: LOGO, primary: "#0f766e" }, { companyName: null, headline: "" }));
    const rows = topRows(html);
    expect(rows[0]).toContain(`src="${LOGO}"`);
    expect(rows[1]).toMatch(/^<tr><td align="center" bgcolor="#[0-9a-f]{6}" height="6" style="background:#[0-9a-f]{6};height:6px;line-height:6px;font-size:0;">&nbsp;<\/td><\/tr>$/);
  });

  it("a usable logo follows the same rule as before (https .png/.jpg/.jpeg/.gif): anything else stays name-as-text on the band", () => {
    for (const logoUrl of ["https://cdn.example.com/a.svg", "http://cdn.example.com/a.png", "https://cdn.example.com/a.webp", "", null]) {
      const { html } = renderRelloEmail(branded("pro", { ...BRAND, logoUrl }));
      expect(html).not.toContain('bgcolor="#ffffff" style="background:#ffffff;padding');
      expect(html).not.toContain("<img src=\"https://cdn.example.com");
      const [band] = topRows(html);
      expect(band).toContain(">ClearPath Utah Mortgage</div>");
      expect(band).toContain("border-radius:10px 10px 0 0;");
    }
  });
});

describe("everything else is byte-identical to v2.51.0", () => {
  const now = groupDigests(renderRelloEmail);
  const was = before as Record<string, { html: string; text: string }>;

  it("covers every group the v2.51.0 fixture has", () => {
    expect(Object.keys(now).sort()).toEqual(Object.keys(was).sort());
    expect(Object.keys(now)).toHaveLength(108);
  });

  it("every text part, in every group, is unchanged (the move is html-only)", () => {
    const changed = Object.keys(was).filter((g) => now[g].text !== was[g].text);
    expect(changed).toEqual([]);
  });

  it("no brand, the app's own logo, admin mail, and a brand with no usable logo: html unchanged", () => {
    const changed = Object.keys(was).filter((g) => {
      const [audience, brandKey] = g.split("|");
      return !drawsBrandLogo(brandKey, audience as RelloEmailAudience) && now[g].html !== was[g].html;
    });
    expect(changed).toEqual([]);
  });

  it("every group that draws a brand logo changed its html (the strip reaches all of them)", () => {
    const logoGroups = Object.keys(was).filter((g) => {
      const [audience, brandKey] = g.split("|");
      return drawsBrandLogo(brandKey, audience as RelloEmailAudience);
    });
    expect(logoGroups).toHaveLength(32);
    expect(logoGroups.filter((g) => now[g].html === was[g].html)).toEqual([]);
  });

  it("mapping the strip back to the band form gives v2.51.0's html for EVERY group: the strip is the only difference", () => {
    const mapped = groupDigests((input) => {
      const r = renderRelloEmail(input);
      return { html: asBeforeLogoStrip(r.html), text: r.text };
    });
    expect(Object.keys(was).filter((g) => mapped[g].html !== was[g].html)).toEqual([]);
  });

  it("the mapping is a no-op on a render with no brand logo, and does change a render with one", () => {
    const noLogo = renderRelloEmail(branded("pro", { ...BRAND, logoUrl: null })).html;
    expect(asBeforeLogoStrip(noLogo)).toBe(noLogo);
    const appLogo = renderRelloEmail(branded("consumer", null)).html;
    expect(asBeforeLogoStrip(appLogo)).toBe(appLogo);
    const withLogo = renderRelloEmail(branded("pro", BRAND)).html;
    expect(asBeforeLogoStrip(withLogo)).not.toBe(withLogo);
  });
});
