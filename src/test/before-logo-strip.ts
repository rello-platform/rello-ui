/**
 * v2.52.0 (TRANS-EMAIL 746) moved a brand's logo out of the coloured header band
 * onto a white strip above it, and changed nothing else. The older frozen
 * fixtures and hash baselines were captured with the logo on the band, so a test
 * that pins an older render maps the strip back to the band form before comparing:
 * equality then proves the strip is the ONLY difference. The fixtures stay
 * untouched, as the record of what those versions rendered.
 *
 * The mapping matches only the exact markup the shell writes for the strip and the
 * band under it (caller text is escaped, so it cannot write these tags), and is a
 * no-op on any render without a brand logo. src/email/logo-strip.test.ts pins both
 * sides.
 */
const STRIP =
  /<tr><td align="center" bgcolor="#ffffff" style="background:#ffffff;padding:24px 32px 20px;border-radius:10px 10px 0 0;">(<img src="[^"]*" width="200" alt="[^"]*" style="display:block;margin:0 auto;)(max-width:200px;max-height:64px;height:auto;border:0;outline:none;text-decoration:none;">)<\/td><\/tr>(?:<tr><td align="center" bgcolor="(#[0-9a-f]{6})" style="background:\3;padding:26px 32px;color:#ffffff;">((?:<div style="font-size:12px;letter-spacing:\.1em;text-transform:uppercase;color:#ffffff;">(?:(?!<\/div>).)*<\/div>)?)(?:<div style="font-size:25px;font-weight:700;margin-top:(?:10px|0);line-height:1\.25;color:#ffffff;">((?:(?!<\/div>).)*)<\/div>)?<\/td><\/tr>|<tr><td align="center" bgcolor="(#[0-9a-f]{6})" height="6" style="background:\6;height:6px;line-height:6px;font-size:0;">&nbsp;<\/td><\/tr>)/;

export function asBeforeLogoStrip(html: string): string {
  if (typeof html !== "string") throw new TypeError("asBeforeLogoStrip: expected a string");
  return html.replace(
    STRIP,
    (_m, imgHead: string, imgTail: string, bandColor: string | undefined, kickerDiv: string | undefined, headline: string | undefined, ruleColor: string | undefined) => {
      const color = bandColor ?? ruleColor!;
      return (
        `<tr><td align="center" bgcolor="${color}" style="background:${color};padding:30px 32px 26px;color:#ffffff;border-radius:10px 10px 0 0;">` +
        `${imgHead.replace("margin:0 auto;", "margin:0 auto 12px;")}${imgTail}` +
        (kickerDiv ?? "") +
        (headline !== undefined
          ? `<div style="font-size:25px;font-weight:700;margin-top:10px;line-height:1.25;color:#ffffff;">${headline}</div>`
          : "") +
        `</td></tr>`
      );
    },
  );
}
