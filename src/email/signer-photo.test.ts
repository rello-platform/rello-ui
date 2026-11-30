import { describe, expect, it } from "vitest";
import { renderRelloEmail, type RelloEmailInput } from "./index";
import { baselineInput } from "../test/email-logo-baseline";

/**
 * v2.50.0 (TRANS-EMAIL 731): the signer's photo. Before, the signer always
 * showed initials ("KS"), even when the loan officer had a photo. `signer.photoUrl`
 * is drawn only when it passes the shell's logo rule (a clean https URL whose
 * path ends .png/.jpg/.jpeg/.gif), as a fixed 48 px round image. Anything else
 * keeps the initials circle byte for byte. The text part never changes.
 */

const PHOTO = "https://cdn.example-mortgage.com/team/kelly.jpg";

function withSigner(signer: Partial<NonNullable<RelloEmailInput["signer"]>>): RelloEmailInput {
  const base = baselineInput("home-scout", "consumer");
  return { ...base, signer: { ...base.signer!, ...signer } };
}

/** The signer row's avatar cell. */
function avatarCell(html: string): string {
  const m = html.match(/<td width="\d+" valign="top">(<(?:div|img) [^>]*>(?:[^<]*<\/div>)?)<\/td>/);
  if (!m) throw new Error("no avatar cell");
  return m[1];
}

describe("signer photo", () => {
  it("an https photo is a 48 px round image with the signer's name as alt, in place of the initials", () => {
    const { html } = renderRelloEmail(withSigner({ photoUrl: PHOTO }));
    const cell = avatarCell(html);
    expect(cell).toMatch(/^<img /);
    expect(cell).toContain(`src="${PHOTO}"`);
    expect(cell).toContain('width="48"');
    expect(cell).toContain('height="48"');
    expect(cell).toContain('alt="Kelly Sansom"');
    expect(cell).toContain("border-radius:24px");
    expect(html).not.toContain(">KS</div>");
  });

  it("sits on the avatar colour, so a transparent photo is never white on white", () => {
    const cell = avatarCell(renderRelloEmail(withSigner({ photoUrl: PHOTO })).html);
    const initials = avatarCell(renderRelloEmail(withSigner({})).html);
    const bg = (s: string) => (s.match(/background:(#[0-9a-f]{6})/) || [])[1];
    expect(bg(cell)).toBeDefined();
    expect(bg(cell)).toBe(bg(initials));
  });

  it("escapes the name in alt", () => {
    const { html } = renderRelloEmail(withSigner({ name: `Kelly "KS" <Sansom>`, photoUrl: PHOTO }));
    expect(avatarCell(html)).toContain('alt="Kelly &quot;KS&quot; &lt;Sansom&gt;"');
  });

  it("a photo the shell won't draw keeps the initials circle, byte for byte", () => {
    const plain = renderRelloEmail(withSigner({}));
    for (const photoUrl of [
      "http://cdn.example.com/k.jpg",
      "https://cdn.example.com/k.svg",
      "https://cdn.example.com/k.webp",
      "https://user:pw@cdn.example.com/k.jpg",
      "https://cdn.example.com/k j.jpg",
      "javascript:alert(1)//.png",
      "data:image/png;base64,AAAA",
      "",
      null,
      undefined,
    ]) {
      const r = renderRelloEmail(withSigner({ photoUrl }));
      expect(r.html, String(photoUrl)).toBe(plain.html);
      expect(r.text, String(photoUrl)).toBe(plain.text);
    }
  });

  it("the text part is the same with or without a photo", () => {
    expect(renderRelloEmail(withSigner({ photoUrl: PHOTO })).text).toBe(renderRelloEmail(withSigner({})).text);
  });

  it("pro mail draws the photo too", () => {
    const base = baselineInput("pathfinder-pro", "pro");
    const { html } = renderRelloEmail({ ...base, signer: { ...base.signer!, photoUrl: PHOTO } });
    expect(avatarCell(html)).toContain(`src="${PHOTO}"`);
  });
});
