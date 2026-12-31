import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { HelpImage, HelpMarker } from "@rello-platform/help-content";
import { HelpPicture } from "./help-picture";
import { StepScreenshot } from "./StepScreenshot";
import { ScreenshotLightbox } from "./ScreenshotLightbox";
import { HELP_ARTICLE_CSS } from "../help-article/help-styles";

/*
 * R-105 (Kelly 2026-12-11): picture highlight numbers.
 *   (a) a picture with one marker draws it with no number: the box outline alone, or the circle alone;
 *   (b) a picture with two or more markers numbers them (1, 2, …);
 *   (c) each number sits OUTSIDE its own box (never over what the box holds) and INSIDE the picture's edges, also for
 *       a box touching the top-left corner, at the panel's, the article's and the full-screen view's widths.
 * Markers stay aria-hidden.
 *
 * R-105b (KA, 2026-12-11): numbers only in the full-screen view. R-105d (same day): no numbers in any view; the badge
 * machinery stays, switched off (HELP_PICTURE_NUMBERS_ON). The placement tests below draw it with `numbers`.
 *
 * jsdom does no layout, so (c) evaluates the badge's position the way the browser does: the badge's --rha-x/--rha-y
 * (CSS math over the picture's percent and the sheet's px sizes) at a given picture width and height, and compares the
 * rectangle with the box's own percent rectangle. The badge's size and the panel's sizes are read from HELP_ARTICLE_CSS
 * itself, so a change to the sheet is what is measured.
 */

afterEach(cleanup);

function picture(markers: HelpMarker[], w = 1280, h = 800): HelpImage {
  return {
    id: "pfp.test.shot",
    alt: "Screen for the test",
    desktop: { src: "https://help.example/pathfinder-pro/pfp.test.shot.png", w, h },
    markers,
    standIn: false,
    shotAt: "2026-12-09T20:00:00.000Z",
  } as HelpImage;
}

/** The picture with the badge machinery on (`numbers`), as the full-screen view would draw it (R-105d: switched off). */
const draw = (image: HelpImage) =>
  render(<HelpPicture image={image} numbers />).container.querySelector(".rha-iw") as HTMLElement;

// ---------- a small evaluator for the CSS math the badge uses: calc / max / min / clamp, %, px, var(--x, fallback) ----

type Vars = Record<string, string>;

function evalCss(src: string, basis: number, vars: Vars): number {
  let s = src.trim();
  // Substitute var() innermost-first, so a fallback may itself hold a var().
  for (let guard = 0; guard < 50 && s.includes("var("); guard++) {
    s = s.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\)[^()]*)*))?\)/, (_all, name: string, fb?: string) => {
      const v = vars[name] ?? fb;
      if (v === undefined) throw new Error(`no value for ${name}`);
      return v.trim();
    });
  }
  let i = 0;
  const peek = () => s[i];
  const ws = () => {
    while (i < s.length && /\s/.test(s[i])) i++;
  };
  function args(): number[] {
    const out: number[] = [];
    ws();
    out.push(sum());
    ws();
    while (peek() === ",") {
      i++;
      out.push(sum());
      ws();
    }
    if (peek() !== ")") throw new Error(`expected ) at ${i} in ${s}`);
    i++;
    return out;
  }
  function atom(): number {
    ws();
    if (peek() === "(") {
      i++;
      const v = sum();
      ws();
      if (peek() !== ")") throw new Error(`expected ) at ${i} in ${s}`);
      i++;
      return v;
    }
    const fn = /^(calc|max|min|clamp)\(/.exec(s.slice(i));
    if (fn) {
      i += fn[0].length;
      const a = args();
      if (fn[1] === "calc") return a[0];
      if (fn[1] === "max") return Math.max(...a);
      if (fn[1] === "min") return Math.min(...a);
      return Math.max(a[0], Math.min(a[1], a[2]));
    }
    const num = /^-?\d+(?:\.\d+)?(px|%)?/.exec(s.slice(i));
    if (!num) throw new Error(`unexpected "${s.slice(i)}" in ${s}`);
    i += num[0].length;
    const v = parseFloat(num[0]);
    return num[1] === "%" ? (v / 100) * basis : v;
  }
  function product(): number {
    let v = atom();
    ws();
    while (peek() === "*" || peek() === "/") {
      const op = s[i++];
      const r = atom();
      v = op === "*" ? v * r : v / r;
      ws();
    }
    return v;
  }
  function sum(): number {
    let v = product();
    ws();
    while (peek() === "+" || peek() === "-") {
      const op = s[i++];
      const r = product();
      v = op === "+" ? v + r : v - r;
      ws();
    }
    return v;
  }
  const v = sum();
  ws();
  if (i !== s.length) throw new Error(`trailing "${s.slice(i)}" in ${s}`);
  if (!Number.isFinite(v)) throw new Error(`not finite: ${src}`);
  return v;
}

/** One declaration's value from the first rule whose selector is exactly `selector`. */
function sheetDecl(selector: string, prop: string): string | undefined {
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const m of HELP_ARTICLE_CSS.matchAll(new RegExp(`(?:^|\\n|\\})\\s*${esc}\\{([^}]*)\\}`, "g"))) {
    const d = new RegExp(`(?:^|;)\\s*${prop.replace(/[-]/g, "\\-")}\\s*:\\s*([^;]+)`).exec(m[1]);
    if (d) return d[1].trim();
  }
  return undefined;
}

/** The custom properties a context sets (the article sets none: the fallbacks; the panel sets its own on .rha-panel). */
function contextVars(selector: string | null): Vars {
  if (!selector) return {};
  const out: Vars = {};
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const m of HELP_ARTICLE_CSS.matchAll(new RegExp(`(?:^|\\n|\\})\\s*${esc}\\{([^}]*)\\}`, "g"))) {
    for (const d of m[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) out[d[1]] = d[2].trim();
  }
  return out;
}

const CONTEXTS: { name: string; vars: Vars; widths: number[] }[] = [
  { name: "Help tab panel", vars: contextVars(".rha-panel"), widths: [320, 348, 380] },
  { name: "article page", vars: contextVars(null), widths: [358, 700, 760] },
  { name: "full-screen view", vars: contextVars(null), widths: [1000, 1400] },
];

interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

function badgeRect(el: HTMLElement, W: number, H: number, vars: Vars): Rect {
  const x = el.style.getPropertyValue("--rha-x");
  const y = el.style.getPropertyValue("--rha-y");
  if (!x || !y) throw new Error("the badge carries no --rha-x/--rha-y position");
  const size = sheetDecl(".rha-mk", "width");
  if (!size) throw new Error("the sheet gives .rha-mk no width");
  const s = evalCss(size, W, vars);
  const x0 = evalCss(x, W, vars);
  const y0 = evalCss(y, H, vars);
  return { x0, y0, x1: x0 + s, y1: y0 + s };
}

function markRect(el: HTMLElement, W: number, H: number, vars: Vars): Rect {
  const pct = (v: string, basis: number) => (parseFloat(v) / 100) * basis;
  if (el.classList.contains("rha-hl")) {
    const x0 = pct(el.style.left, W);
    const y0 = pct(el.style.top, H);
    return { x0, y0, x1: x0 + pct(el.style.width, W), y1: y0 + pct(el.style.height, H) };
  }
  // A circle: its ring around the point, as wide as the sheet draws it.
  const ringW = sheetDecl(".rha-ring", "width");
  if (!ringW) throw new Error("the sheet gives .rha-ring no width");
  const r = evalCss(ringW, W, vars) / 2;
  const cx = pct(el.style.left, W);
  const cy = pct(el.style.top, H);
  return { x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r };
}

const overlaps = (a: Rect, b: Rect) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const inside = (a: Rect, W: number, H: number) => a.x0 >= -1e-6 && a.y0 >= -1e-6 && a.x1 <= W + 1e-6 && a.y1 <= H + 1e-6;
const fmt = (r: Rect) => `[${r.x0.toFixed(1)},${r.y0.toFixed(1)} → ${r.x1.toFixed(1)},${r.y1.toFixed(1)}]`;

/** Each numbered marker: its badge and the marker it labels, matched by the number. */
function pairs(iw: HTMLElement): { n: string; badge: HTMLElement; mark: HTMLElement }[] {
  const badges = Array.from(iw.querySelectorAll<HTMLElement>(".rha-mk"));
  return badges.map((badge) => {
    const n = badge.textContent ?? "";
    const mark = iw.querySelector<HTMLElement>(`[data-marker="${n}"]`);
    if (!mark) throw new Error(`no marker drawn for badge ${n}`);
    return { n, badge, mark };
  });
}

/** (c): every badge outside every marker (its own included) and other badges, and inside the picture. */
function expectPlaced(image: HelpImage) {
  const iw = draw(image);
  const w = image.desktop!.w;
  const h = image.desktop!.h;
  const badges = Array.from(iw.querySelectorAll<HTMLElement>(".rha-mk"));
  expect(badges.length).toBeGreaterThanOrEqual(2);
  for (const badge of badges) {
    // A badge drawn inside the box element sits over what the box holds (the defect R-105 names).
    expect(badge.closest(".rha-hl, .rha-ring"), `badge ${badge.textContent} is drawn inside its box`).toBeNull();
  }
  const ps = pairs(iw);
  const marks = Array.from(iw.querySelectorAll<HTMLElement>(".rha-hl, .rha-ring"));
  for (const ctx of CONTEXTS) {
    for (const W of ctx.widths) {
      const H = (W * h) / w;
      const rects = ps.map((p) => ({ n: p.n, r: badgeRect(p.badge, W, H, ctx.vars) }));
      for (const { n, r } of rects) {
        expect(inside(r, W, H), `${ctx.name} @${W}px: badge ${n} ${fmt(r)} leaves the ${W}×${H.toFixed(0)} picture`).toBe(true);
        for (const m of marks) {
          const mr = markRect(m, W, H, ctx.vars);
          expect(overlaps(r, mr), `${ctx.name} @${W}px: badge ${n} ${fmt(r)} covers marker ${m.dataset.marker} ${fmt(mr)}`).toBe(false);
        }
      }
      for (let a = 0; a < rects.length; a++)
        for (let b = a + 1; b < rects.length; b++)
          expect(overlaps(rects[a].r, rects[b].r), `${ctx.name} @${W}px: badges ${rects[a].n} and ${rects[b].n} overlap`).toBe(false);
    }
  }
}

const TWO: HelpMarker[] = [
  { n: 1, kind: "circle", x: 0.937, y: 0.0306 },
  { n: 2, kind: "box", x: 0.1611, y: 0.1225, w: 0.6778, h: 0.4925 },
];

describe("no numbers in any view (R-105b, R-105d)", () => {
  it("a two-marker picture in the article shows its outline and ring, and no number", () => {
    const { container } = render(
      <div className="rha-root">
        <StepScreenshot image={picture(TWO)} stepNumber={1} />
      </div>,
    );
    const iw = container.querySelector(".rha-iw") as HTMLElement;
    expect(iw.querySelectorAll(".rha-hl")).toHaveLength(1);
    expect(iw.querySelectorAll(".rha-ring")).toHaveLength(1);
    expect(iw.querySelectorAll(".rha-mk")).toHaveLength(0);
    expect(iw.textContent).toBe("");
  });

  it("a two-marker picture in the Help tab panel shows its outline and ring, and no number", () => {
    const { container } = render(
      <div className="rha-root rha-panel">
        <StepScreenshot image={picture(TWO)} stepNumber={1} />
      </div>,
    );
    const iw = container.querySelector(".rha-iw") as HTMLElement;
    expect(iw.querySelectorAll(".rha-hl")).toHaveLength(1);
    expect(iw.querySelectorAll(".rha-ring")).toHaveLength(1);
    expect(iw.querySelectorAll(".rha-mk")).toHaveLength(0);
    expect(iw.textContent).toBe("");
  });

  it("an article figure (HelpPicture as the article draws it) shows no number", () => {
    const iw = render(<HelpPicture image={picture(TWO)} />).container.querySelector(".rha-iw") as HTMLElement;
    expect(iw.querySelectorAll(".rha-hl, .rha-ring")).toHaveLength(2);
    expect(iw.querySelectorAll(".rha-mk")).toHaveLength(0);
  });

  it("R-105d: a two-marker picture in the full-screen view shows its outline and ring, and no number", () => {
    render(<ScreenshotLightbox image={picture(TWO)} open onClose={() => undefined} />);
    const lb = document.querySelector(".rha-lb") as HTMLElement;
    const iw = lb.querySelector(".rha-iw") as HTMLElement;
    expect(iw.querySelectorAll(".rha-hl")).toHaveLength(1);
    expect(iw.querySelectorAll(".rha-ring")).toHaveLength(1);
    expect(iw.querySelectorAll(".rha-mk")).toHaveLength(0);
    expect(iw.textContent).toBe("");
  });

  it("the badge machinery, when asked for numbers, still draws 1 and 2, aria-hidden, outside their markers", () => {
    const iw = render(<HelpPicture image={picture(TWO)} numbers />).container.querySelector(".rha-iw") as HTMLElement;
    const badges = Array.from(iw.querySelectorAll<HTMLElement>(".rha-mk"));
    expect(badges.map((b) => b.textContent)).toEqual(["1", "2"]);
    for (const b of badges) {
      expect(b).toHaveAttribute("aria-hidden", "true");
      expect(b.closest(".rha-hl, .rha-ring")).toBeNull();
    }
  });

  it("R-105c: the full-screen view hides its numbers below a 1280 px viewport, and only there", () => {
    // jsdom applies no media queries, so this reads the sheet: exactly one @media (max-width: X) block must hide the
    // full-screen badges, with X just under 1280 (1279 hides, 1280 shows). No other rule may hide them.
    const blocks = Array.from(HELP_ARTICLE_CSS.matchAll(/@media \(max-width: ([0-9.]+)px\)\{([^{}]*\{[^{}]*\})*\}/g));
    const hiding = blocks.filter((m) => /\.rha-lb \.rha-mk\{display:none\}/.test(m[0]));
    expect(hiding, "no @media rule hides .rha-lb .rha-mk").toHaveLength(1);
    const max = parseFloat(hiding[0][1]);
    expect(max).toBeGreaterThanOrEqual(1279);
    expect(max).toBeLessThan(1280);
    const outside = HELP_ARTICLE_CSS.replace(hiding[0][0], "");
    expect(outside).not.toMatch(/\.rha-lb \.rha-mk\{[^}]*display:none/);
  });

  it("a one-marker picture shows no number in the full-screen view either", () => {
    render(<ScreenshotLightbox image={picture([TWO[1]])} open onClose={() => undefined} />);
    const lb = document.querySelector(".rha-lb") as HTMLElement;
    expect(lb.querySelectorAll(".rha-hl")).toHaveLength(1);
    expect(lb.querySelectorAll(".rha-mk")).toHaveLength(0);
  });
});

describe("HelpPicture markers (R-105)", () => {
  it("(a) one box marker: the outline alone, no number", () => {
    const iw = draw(picture([{ n: 1, kind: "box", x: 0.2, y: 0.3, w: 0.4, h: 0.1 }]));
    const box = iw.querySelector(".rha-hl") as HTMLElement;
    expect(box).not.toBeNull();
    expect(box).toHaveAttribute("aria-hidden", "true");
    expect(box.style.width).toBe("40%");
    expect(iw.querySelectorAll(".rha-mk")).toHaveLength(0);
    expect(iw.textContent).toBe("");
  });

  it("(a) one circle marker: the circle alone, no number", () => {
    const iw = draw(picture([{ n: 1, kind: "circle", x: 0.5, y: 0.25 }]));
    const ring = iw.querySelector(".rha-ring") as HTMLElement;
    expect(ring).not.toBeNull();
    expect(ring).toHaveAttribute("aria-hidden", "true");
    expect(ring.style.left).toBe("50%");
    expect(ring.style.top).toBe("25%");
    expect(iw.querySelectorAll(".rha-mk")).toHaveLength(0);
    expect(iw.textContent).toBe("");
  });

  it("(a) the count is of markers actually drawn: one good box and one refused (past the edge) shows no number", () => {
    const iw = draw(
      picture([
        { n: 1, kind: "box", x: 0.2, y: 0.3, w: 0.4, h: 0.1 },
        { n: 2, kind: "box", x: 0.9, y: 0.3, w: 0.4, h: 0.1 },
      ]),
    );
    expect(iw.querySelectorAll(".rha-hl")).toHaveLength(1);
    expect(iw.querySelectorAll(".rha-mk")).toHaveLength(0);
    expect(iw.textContent).toBe("");
  });

  it("(b) two markers show 1 and 2, aria-hidden", () => {
    const iw = draw(
      picture([
        { n: 1, kind: "circle", x: 0.5, y: 0.25 },
        { n: 2, kind: "box", x: 0.1, y: 0.4, w: 0.3, h: 0.2 },
      ]),
    );
    const badges = Array.from(iw.querySelectorAll(".rha-mk"));
    expect(badges.map((b) => b.textContent)).toEqual(["1", "2"]);
    for (const b of badges) expect(b).toHaveAttribute("aria-hidden", "true");
    // Nothing else in the picture is readable: the image's alt carries the meaning.
    for (const el of Array.from(iw.querySelectorAll(".rha-hl, .rha-ring"))) expect(el).toHaveAttribute("aria-hidden", "true");
    expect(iw.querySelector("img")).toHaveAttribute("alt", "Screen for the test");
  });

  it("(c) a box at the top-left corner: its badge sits outside the box and inside the picture", () => {
    expectPlaced(
      picture([
        { n: 1, kind: "box", x: 0, y: 0, w: 0.3, h: 0.2 },
        { n: 2, kind: "box", x: 0.5, y: 0.5, w: 0.3, h: 0.3 },
      ]),
    );
  });

  it("(c) boxes on the other edges and corners, and a circle at the edge", () => {
    expectPlaced(
      picture([
        { n: 1, kind: "box", x: 0.7, y: 0.75, w: 0.3, h: 0.25 }, // bottom-right corner
        { n: 2, kind: "box", x: 0, y: 0.3, w: 1, h: 0.2 }, // full width
        { n: 3, kind: "circle", x: 0.99, y: 0.01 }, // top-right corner
      ]),
    );
    expectPlaced(
      picture([
        { n: 1, kind: "box", x: 0, y: 0, w: 0.5, h: 1 }, // full height, left half
        { n: 2, kind: "box", x: 0.6, y: 0, w: 0.4, h: 0.3 }, // top-right corner
      ]),
    );
  });

  it("(c) the four two-marker pictures of the shoot (help-content #25 manifest, b206432e) place every badge clear", () => {
    const shots: [number, number, HelpMarker[]][] = [
      // pfp.account-menu.cyr
      [2880, 1800, [{ n: 1, kind: "circle", x: 0.937, y: 0.0306 }, { n: 2, kind: "circle", x: 0.9111, y: 0.4578 }]],
      // pfp.account-menu.open
      [2880, 1800, [{ n: 1, kind: "circle", x: 0.937, y: 0.0306 }, { n: 2, kind: "circle", x: 0.9111, y: 0.3078 }]],
      // pfp.my-rates.lenders (box 2 inside box 1)
      [
        2880,
        3200,
        [
          { n: 1, kind: "box", x: 0.1611, y: 0.05, w: 0.6778, h: 0.9475 },
          { n: 2, kind: "box", x: 0.1611, y: 0.1225, w: 0.6778, h: 0.4925 },
        ],
      ],
      // pfp.pipeline.quotes
      [2880, 1800, [{ n: 1, kind: "circle", x: 0.3493, y: 0.15 }, { n: 2, kind: "box", x: 0.0667, y: 0.1933, w: 0.8667, h: 0.7956 }]],
    ];
    for (const [w, h, markers] of shots) {
      expectPlaced(picture(markers, w, h));
      cleanup();
    }
  });

  it("a ring's badge prefers the empty space above or right over the row's own label on its left (R-105 rule 3, prompt 258)", () => {
    // pfp.account-menu.open (help-content #25 manifest, b206432e): ring 2 sits just right of the "Rate Widget" menu
    // label. Above it is clear at every real width, so badge 2 must not land on the label left of the ring.
    const iw = draw(
      picture(
        [
          { n: 1, kind: "circle", x: 0.937, y: 0.0306 },
          { n: 2, kind: "circle", x: 0.9111, y: 0.3078 },
        ],
        2880,
        1800,
      ),
    );
    const ring = iw.querySelector<HTMLElement>('[data-marker="2"]')!;
    const badge = Array.from(iw.querySelectorAll<HTMLElement>(".rha-mk")).find((b) => b.textContent === "2")!;
    for (const ctx of CONTEXTS) {
      for (const W of ctx.widths) {
        const H = (W * 1800) / 2880;
        const b = badgeRect(badge, W, H, ctx.vars);
        const r = markRect(ring, W, H, ctx.vars);
        expect(b.x1 > r.x0, `${ctx.name} @${W}px: badge 2 ${fmt(b)} sits left of its ring ${fmt(r)}, on the row's label`).toBe(true);
      }
    }
  });

  it("the badge is smaller than before (30 px) and its number reads at ≥ 4.5:1 on its own background", () => {
    const vars: Vars = {};
    const size = evalCss(sheetDecl(".rha-mk", "width") ?? "30px", 700, vars);
    expect(size).toBeLessThan(30);
    expect(evalCss(sheetDecl(".rha-mk", "width")!, 340, contextVars(".rha-panel"))).toBeLessThanOrEqual(size);
    const hex = (v: string | undefined) => {
      const m = v ? /#([0-9a-fA-F]{6})\)?\s*$/.exec(v) : null;
      if (!m) throw new Error(`no hex fallback in ${v}`);
      return m[1];
    };
    const lum = (h: string) => {
      const c = [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const fg = lum(hex(sheetDecl(".rha-mk", "color")));
    const bg = lum(hex(sheetDecl(".rha-mk", "background")));
    const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it("a phone picture hides every desktop marker on phones, as before", () => {
    const rule = HELP_ARTICLE_CSS.split("\n").find((l) => l.includes("display:var(--rha-phone-markers, block)"));
    expect(rule).toBeDefined();
    for (const cls of [".rha-mk", ".rha-hl", ".rha-ring"]) expect(rule).toContain(`.rha-iw[data-has-phone] ${cls}`);
  });
});

/* v3.3.0: the phone picture asked for at any width (the opened view, after a phone has been turned). */
describe("onlyPhone", () => {
  const marked = picture([{ kind: "box", x: 0.1, y: 0.2, w: 0.3, h: 0.1 } as HelpMarker]);
  const both = { ...marked, phone: { src: "https://help.example/pathfinder-pro/pfp.test.shot.phone.png", w: 1170, h: 2000 } } as HelpImage;

  it("draws the phone picture alone, with no outlines", () => {
    const { container } = render(<HelpPicture image={both} onlyPhone />);
    expect(Array.from(container.querySelectorAll("img"), (i) => i.getAttribute("src"))).toEqual([both.phone!.src]);
    expect(container.querySelector("source, .rha-hl")).toBeNull();
  });

  it("is ignored for a picture with no phone version: the desktop picture and its outlines", () => {
    const { container } = render(<HelpPicture image={marked} onlyPhone />);
    expect(container.querySelector("img")).toHaveAttribute("src", marked.desktop!.src);
    expect(container.querySelector(".rha-hl")).not.toBeNull();
  });
});
