import { createHash } from "node:crypto";
import type { PlatformSlug } from "@rello-platform/slugs";
import { RELLO_EMAIL_APP_NAMES, type RelloEmailAudience, type RelloEmailBrand, type RelloEmailInput } from "../email";
import { baselineInput } from "./email-logo-baseline";

/**
 * Shared by src/email/logo-strip.test.ts and the one-off run that wrote
 * src/email/fixtures/v2.51.0-before-logo-strip.json from the v2.51.0 source
 * (rello-ui 89bf813). v2.52.0 moved a usable brand logo onto a white strip
 * above the band, so for every case below the text part must hash as it did at
 * v2.51.0, and the html too unless the case draws a brand logo.
 */

export const STRIP_LOGO = "https://cdn.example-mortgage.com/brand/logo.png";

export const STRIP_BRANDS: ReadonlyArray<readonly [string, RelloEmailBrand | null]> = [
  ["none", null],
  ["logo", { name: "ClearPath Utah Mortgage", logoUrl: STRIP_LOGO, primary: "#0f766e" }],
  ["logo-jpg-dark", { name: "Summit Peak Lending", logoUrl: "https://cdn.example.com/a/logo.JPG?v=2", primary: "#111827" }],
  ["logo-no-color", { name: "Cedar Hollow Home Loans", logoUrl: STRIP_LOGO }],
  ["logo-nameless", { name: "", logoUrl: STRIP_LOGO }],
  ["svg", { name: "ClearPath Utah Mortgage", logoUrl: "https://cdn.example.com/a.svg", primary: "#0f766e" }],
  ["http", { name: "ClearPath Utah Mortgage", logoUrl: "http://cdn.example.com/a.png" }],
  ["no-logo", { name: "ClearPath Utah Mortgage", primary: "#0f766e" }],
  ["nameless", { name: "" }],
];

export const STRIP_AUDIENCES: readonly RelloEmailAudience[] = ["consumer", "pro", "admin"];
export const STRIP_KICKERS: ReadonlyArray<string | undefined> = [undefined, "PreQual Pro"];
export const STRIP_HEADLINES: readonly string[] = ["Your plan is ready, Sarah.", ""];

/** True when v2.52.0 draws this brand's logo (consumer and pro mail, a usable https png/jpg/gif). */
export function drawsBrandLogo(brandKey: string, audience: RelloEmailAudience): boolean {
  return audience !== "admin" && brandKey.startsWith("logo");
}

export interface StripCase {
  key: string;
  brandKey: string;
  audience: RelloEmailAudience;
  input: RelloEmailInput;
}

export function stripCases(): StripCase[] {
  const out: StripCase[] = [];
  for (const app of Object.keys(RELLO_EMAIL_APP_NAMES) as PlatformSlug[])
    for (const audience of STRIP_AUDIENCES)
      for (const [brandKey, brand] of STRIP_BRANDS)
        for (const kicker of STRIP_KICKERS)
          for (const headline of STRIP_HEADLINES) {
            const input: RelloEmailInput = { ...baselineInput(app, audience), brand, headline, ...(kicker ? { kicker } : {}) };
            out.push({ key: `${app}|${audience}|${brandKey}|${kicker ?? "-"}|${headline ? "h" : "-"}`, brandKey, audience, input });
          }
  return out;
}

/**
 * One digest per (audience, brand, kicker, headline) group, over every app in
 * RELLO_EMAIL_APP_NAMES order: the html digests and the text digests apart.
 */
export function groupDigests(render: (input: RelloEmailInput) => { html: string; text: string }): Record<string, { html: string; text: string }> {
  const acc = new Map<string, { html: ReturnType<typeof createHash>; text: ReturnType<typeof createHash> }>();
  for (const c of stripCases()) {
    const group = c.key.slice(c.key.indexOf("|") + 1);
    if (!acc.has(group)) acc.set(group, { html: createHash("sha256"), text: createHash("sha256") });
    const r = render(c.input);
    const h = acc.get(group)!;
    h.html.update(r.html).update("\0");
    h.text.update(r.text).update("\0");
  }
  const out: Record<string, { html: string; text: string }> = {};
  for (const [group, h] of acc) out[group] = { html: h.html.digest("hex"), text: h.text.digest("hex") };
  return out;
}
