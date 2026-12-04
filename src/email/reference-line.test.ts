import { describe, expect, it } from "vitest";
import { APP_SLUGS, ENGINE_SLUGS } from "@rello-platform/slugs";
import { renderRelloEmail, type RelloEmailInput } from "./index";
import { BASELINE_AUDIENCES, baselineInput } from "../test/email-logo-baseline";

/**
 * v2.61.0 (TRANS-EMAIL 775, Kelly's approved support look 2026-12-04): an optional `reference` line,
 * e.g. "Ticket #12", drawn where `detail` is drawn, centred and bold. Absent, null or blank: every byte
 * as at v2.60.0 (the byte-pinned fixtures in the other email tests keep holding; the census in the PR
 * compares every case set against v2.60.0 itself).
 */

const ROW =
  `<tr><td align="center" style="padding:24px 32px 0;text-align:center;">` +
  `<div style="font-size:18px;font-weight:700;color:#1f2937;margin-top:0;">Ticket #12</div></td></tr>`;

/** The approved e1 acknowledgement (mockups/support-walk-261204/render1.mjs), with `reference` in place of `detail`. */
function ack(extra: Partial<RelloEmailInput> = {}): RelloEmailInput {
  return {
    audience: "pro",
    app: "rello",
    subject: "We got your message — ticket #12",
    preheader: "Your ticket number is #12.",
    kicker: "Support",
    headline: "We got your message",
    reference: "Ticket #12",
    paragraphs: ["Thanks for writing in.", "We'll get back to you as soon as we can."],
    signer: { name: "Support" },
    ...extra,
  };
}

/** The `<tr>…</tr>` that holds `needle`, or "" (rows are never nested around the reference). */
function rowOf(html: string, needle: string): string {
  const at = html.indexOf(needle);
  if (at < 0) return "";
  const start = html.lastIndexOf("<tr>", at);
  const end = html.indexOf("</tr>", at);
  return html.slice(start, end + "</tr>".length);
}

describe("reference: centred and bold where detail is drawn", () => {
  it("draws its own row: centred for Outlook (align) and for the rest (text-align), 18px bold in the body colour", () => {
    const { html } = renderRelloEmail(ack());
    expect(html).toContain(ROW);
    const row = rowOf(html, "Ticket #12");
    expect(row).toMatch(/<td align="center" style="[^"]*text-align:center;/);
    expect(row).toMatch(/font-size:18px;/);
    expect(row).toMatch(/font-weight:700;/);
    expect(row).toMatch(/color:#1f2937;/);
  });

  it("sits after the header band and before the paragraphs", () => {
    const { html } = renderRelloEmail(ack());
    const ref = html.indexOf(ROW);
    expect(ref).toBeGreaterThan(html.indexOf("We got your message</div></td></tr>"));
    expect(ref).toBeLessThan(html.indexOf("Thanks for writing in."));
  });

  it("with badge and detail too: reference first, then the badge and detail row 8px under it", () => {
    const { html } = renderRelloEmail(ack({ badge: { label: "New" }, detail: "4 minutes ago" }));
    const ref = html.indexOf(ROW);
    const badge = html.indexOf(">New</span>");
    const detail = html.indexOf(">4 minutes ago</div>");
    expect(ref).toBeGreaterThan(0);
    expect(badge).toBeGreaterThan(ref);
    expect(detail).toBeGreaterThan(badge);
    expect(rowOf(html, ">4 minutes ago</div>")).toMatch(/^<tr><td style="padding:8px 32px 0;">/);
  });

  it("without a reference the detail row keeps its 24px top padding", () => {
    const { html } = renderRelloEmail(ack({ reference: null, detail: "4 minutes ago" }));
    expect(rowOf(html, ">4 minutes ago</div>")).toMatch(/^<tr><td style="padding:24px 32px 0;">/);
  });

  it("escapes & \" ' < > like every other text value", () => {
    const raw = `Tom & "Jerry's" <b>#12</b>`;
    const { html, text } = renderRelloEmail(ack({ reference: raw }));
    expect(html).toContain(`>Tom &amp; &quot;Jerry&#39;s&quot; &lt;b&gt;#12&lt;/b&gt;</div>`);
    expect(html).not.toContain("<b>#12</b>");
    expect(html).not.toContain(`"Jerry`);
    expect(text).toContain(`\n\n${raw}\n\n`);
  });

  it("is one line: line breaks flattened, C0/C1 controls removed, trimmed", () => {
    const { html, text } = renderRelloEmail(ack({ reference: "  Ticket\u0000\r\n #12\u0085\u0007 " }));
    expect(html).toContain(ROW);
    expect(text).toContain("\n\nTicket #12\n\n");
  });
});

describe("reference: absent, null, empty or blank draws nothing", () => {
  const blanks: ReadonlyArray<[string, unknown]> = [
    ["undefined", undefined],
    ["null", null],
    ["empty", ""],
    ["spaces", "   "],
    ["line breaks and tabs", "\r\n\t"],
    ["controls only", "\u0000\u0007\u0085"],
    ["a number (not a string)", 12],
  ];

  it("every slug × audience of the baseline input: html and text exactly as without the field", () => {
    let compared = 0;
    for (const slug of [...APP_SLUGS, ...ENGINE_SLUGS]) {
      for (const audience of BASELINE_AUDIENCES) {
        const base = baselineInput(slug, audience);
        const without = renderRelloEmail(base);
        for (const [name, value] of blanks) {
          const r = renderRelloEmail({ ...base, reference: value as string | null | undefined });
          expect(r, `${slug} ${audience} ${name}`).toEqual(without);
          compared++;
        }
      }
    }
    expect(compared).toBe((APP_SLUGS.length + ENGINE_SLUGS.length) * 3 * blanks.length);
  });

  it("the comparison can fail: a real reference changes both parts", () => {
    const base = baselineInput("home-ready", "pro");
    const r = renderRelloEmail({ ...base, reference: "Ticket #12" });
    const without = renderRelloEmail(base);
    expect(r.html).not.toBe(without.html);
    expect(r.text).not.toBe(without.text);
  });
});

describe("reference: the text part", () => {
  it("alone: its own paragraph where detail would be, after the headline", () => {
    const { text } = renderRelloEmail(ack());
    expect(text).toBe(
      "Support\n\nWe got your message\n\nTicket #12\n\nThanks for writing in.\n\nWe'll get back to you as soon as we can.\n\nSupport\n",
    );
  });

  it("with badge and detail: reference, then badge, then detail, in one block", () => {
    const { text } = renderRelloEmail(ack({ badge: { label: "New" }, detail: "4 minutes ago" }));
    expect(text).toContain("We got your message\n\nTicket #12\nNew\n4 minutes ago\n\nThanks for writing in.");
  });
});

describe("PathfinderPro's acknowledgements carry nothing of the platform's name (KA 778)", () => {
  const PLATFORM = /rello|rallyroo/i;
  const pfp = (extra: Partial<RelloEmailInput> = {}): RelloEmailInput => ({
    audience: "pro",
    app: "pathfinder-pro",
    subject: "We got your message — reference #12",
    preheader: "We'll reply as soon as we can.",
    kicker: "PathfinderPro",
    headline: "We got your message",
    reference: "Reference #12",
    paragraphs: ["We've received your message to PathfinderPro's legal contact.", "We'll reply as soon as we can."],
    signer: { name: "PathfinderPro" },
    ...extra,
  });
  const BRAND = { name: "PathfinderPro", logoUrl: "https://pathfinder-pro.app/brand/logo.png", primary: "#1E3A5F" };

  it("no brand: neither name in the html (attribute values included) or the text", () => {
    const r = renderRelloEmail(pfp());
    expect(r.html).toContain(">Reference #12</div>");
    expect(r.html).not.toMatch(PLATFORM);
    expect(r.text).not.toMatch(PLATFORM);
  });

  it("no brand and no kicker passed: the default kicker is the app's name, still neither", () => {
    const r = renderRelloEmail(pfp({ kicker: undefined }));
    expect(r.html).not.toMatch(PLATFORM);
    expect(r.text).not.toMatch(PLATFORM);
  });

  it("under PathfinderPro's own brand, with the reference: neither name anywhere, and the logo is PathfinderPro's", () => {
    const r = renderRelloEmail(pfp({ brand: BRAND }));
    expect(r.html).toContain(`<img src="${BRAND.logoUrl}" width="200" alt="PathfinderPro"`);
    expect(r.html).toContain(">Reference #12</div>");
    expect(r.html).not.toMatch(PLATFORM);
    expect(r.text).not.toMatch(PLATFORM);
  });

  it("the check can fail: under a brand with no kicker passed, pro mail's default kicker names the platform", () => {
    const r = renderRelloEmail(pfp({ brand: BRAND, kicker: undefined }));
    expect(r.html).toMatch(PLATFORM);
  });
});
