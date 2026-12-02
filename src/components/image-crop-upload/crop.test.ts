import { describe, expect, it } from "vitest";
import { choiceFrom, clampOffset, cropGeometry, cropRect, destRect, fitWholeZoom, placeCrop } from "./crop";
import { readImageCropFacts } from "./image-facts";

/**
 * The normalisation, ported from PathfinderPro's email-signature normaliser (normalise-image.ts) with PFP's own cases
 * and expected outputs (signature-editor-units.test.ts "crop geometry → the unchanged normaliser's choice").
 * PFP's two kinds become caller sizes: the headshot is { 400 × 400, JPEG }, the logo { 320 × 80, PNG }.
 */
const PHOTO = { width: 400, height: 400, shape: "square", type: "image/jpeg" } as const;
const LOGO = { width: 320, height: 80, shape: "horizontal", type: "image/png" } as const;

describe("ported from PFP: crop geometry → the normaliser's choice", () => {
  it("zoom 1, centred: the largest crop of the stored shape, centred (what cropRect draws)", () => {
    const facts = { width: 1200, height: 800 };
    const g = cropGeometry(PHOTO, facts, 448);
    const c = choiceFrom(PHOTO, facts, g, 1, 0, 0);
    expect(c).toMatchObject({ aspect: 1, zoom: 1 });
    expect(cropRect(facts, c)).toEqual({ sx: 200, sy: 0, sw: 800, sh: 800 });
  });

  it("the window never shows an edge: offsets are clamped to the zoomed image", () => {
    const facts = { width: 800, height: 800 };
    const g = cropGeometry(PHOTO, facts, 448);
    const z1 = clampOffset(g, facts, 1, 50, -50);
    expect(z1.x).toBeCloseTo(0);
    expect(z1.y).toBeCloseTo(0);
    const z2 = clampOffset(g, facts, 2, 9999, -9999);
    expect(z2.x).toBeCloseTo(g.ww / 2);
    expect(z2.y).toBeCloseTo(-g.wh / 2);
    expect(cropRect(facts, choiceFrom(PHOTO, facts, g, 2, z2.x, 0)).sx).toBeCloseTo(0);
  });

  it("the logo's window is the stored box's shape (320 × 80 → 4:1)", () => {
    const g = cropGeometry(LOGO, { width: 1000, height: 300 }, 448);
    expect(g.ww / g.wh).toBeCloseTo(4);
    expect(choiceFrom(LOGO, { width: 1000, height: 300 }, g, 1, 0, 0).aspect).toBe(4);
  });
});

describe("destRect: where the crop lands (PFP's rule, one scale for both axes, never stretched)", () => {
  it("headshot: a square crop fills the 400 × 400 JPEG", () => {
    const d = destRect(PHOTO, { sx: 200, sy: 0, sw: 800, sh: 800 });
    expect(d.width).toBe(400);
    expect(d.height).toBe(400);
    expect(d.dx).toBeCloseTo(0);
    expect(d.dy).toBeCloseTo(0);
    expect(d.dw).toBeCloseTo(400);
    expect(d.dh).toBeCloseTo(400);
  });

  it("logo: a 4:1 crop fills the 320 × 80 PNG box", () => {
    const d = destRect(LOGO, { sx: 0, sy: 25, sw: 1000, sh: 250 });
    expect(d).toMatchObject({ width: 320, height: 80 });
    expect(d.dw).toBeCloseTo(320);
    expect(d.dh).toBeCloseTo(80);
  });

  it("logo: a 2:1 crop is fitted inside the box, left-aligned, centred vertically (PFP's PNG placement)", () => {
    const d = destRect(LOGO, { sx: 0, sy: 0, sw: 400, sh: 200 });
    expect(d).toEqual({ dx: 0, dy: 0, dw: 160, dh: 80, width: 320, height: 80 });
    const wide = destRect(LOGO, { sx: 0, sy: 0, sw: 800, sh: 100 });
    expect(wide.dx).toBe(0);
    expect(wide.dw).toBeCloseTo(320);
    expect(wide.dh).toBeCloseTo(40);
    expect(wide.dy).toBeCloseTo(20);
  });
});

describe("readImageCropFacts (PFP's header reader: magic bytes, never the name)", () => {
  it("PNG width, height and transparency from IHDR", () => {
    const b = new Uint8Array(45);
    b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
    const v = new DataView(b.buffer);
    v.setUint32(8, 13);
    b.set([0x49, 0x48, 0x44, 0x52], 12);
    v.setUint32(16, 640);
    v.setUint32(20, 160);
    b[25] = 6;
    b.set([0x49, 0x45, 0x4e, 0x44], 37);
    expect(readImageCropFacts(b)).toEqual({ type: "image/png", width: 640, height: 160, hasAlpha: true });
  });

  it("JPEG width and height from the first SOF; never transparent", () => {
    const b = new Uint8Array(32);
    b.set([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x01, 0x90, 0x03, 0x20], 0);
    expect(readImageCropFacts(b)).toEqual({ type: "image/jpeg", width: 800, height: 400, hasAlpha: false });
  });

  it("anything else (GIF, SVG, empty) → null", () => {
    expect(readImageCropFacts(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]))).toBeNull();
    expect(readImageCropFacts(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'/>"))).toBeNull();
    expect(readImageCropFacts(new Uint8Array())).toBeNull();
  });
});

/**
 * A5-1243-1 (Platform 2686): `allowFitWhole` lets the zoom go below 1.00 ("cover") down to the zoom at which the WHOLE
 * image fits inside the window ("contain"), so a square or 8:1 logo can be saved whole into a 3:1 space.
 */
const HS = { width: 600, height: 200, shape: "horizontal", type: "image/png" } as const;
const BANNER = { width: 800, height: 100, shape: "horizontal", type: "image/png" } as const;
const SQUARE_OUT = { width: 400, height: 400, shape: "square", type: "image/jpeg" } as const;

describe("fit whole (2686): the zoom floor is the zoom at which the whole image fits", () => {
  it("square image → 8:1 space: the whole image fits at 1/8", () => {
    expect(fitWholeZoom(BANNER, { width: 1000, height: 1000 })).toBeCloseTo(1 / 8, 10);
  });

  it("8:1 image → square space: the whole image fits at 1/8", () => {
    expect(fitWholeZoom(SQUARE_OUT, { width: 1600, height: 200 })).toBeCloseTo(1 / 8, 10);
  });

  it("Home Scout's 3:1 space: a square logo fits at 1/3, an 8:1 logo at 3/8", () => {
    expect(fitWholeZoom(HS, { width: 1000, height: 1000 })).toBeCloseTo(1 / 3, 10);
    expect(fitWholeZoom(HS, { width: 1600, height: 200 })).toBeCloseTo(3 / 8, 10);
  });

  it("same shape as the space: contain is cover, so the floor stays exactly 1.00", () => {
    expect(fitWholeZoom(HS, { width: 900, height: 300 })).toBe(1);
    expect(fitWholeZoom(SQUARE_OUT, { width: 512, height: 512 })).toBe(1);
  });

  it("a header that can't give a size (0, NaN) never yields a floor below 1", () => {
    expect(fitWholeZoom(HS, { width: 0, height: 300 })).toBe(1);
    expect(fitWholeZoom(HS, { width: Number.NaN, height: 300 })).toBe(1);
  });
});

describe("fit whole (2686): clampOffset below 1.00 keeps the image inside the window", () => {
  it("square logo at its fit-whole zoom in a 3:1 window: it can move side to side up to the window's edge, not up or down", () => {
    const facts = { width: 1000, height: 1000 };
    const g = cropGeometry(HS, facts, 448);
    const z = fitWholeZoom(HS, facts);
    const shown = facts.width * g.base * z;
    expect(shown).toBeCloseTo(g.wh);
    const far = clampOffset(g, facts, z, 9999, 9999, true);
    expect(far.x).toBeCloseTo((g.ww - shown) / 2);
    expect(far.y).toBeCloseTo(0);
    // Its right edge sits on the window's right edge: wholly inside, never past it.
    expect(far.x + shown / 2).toBeCloseTo(g.ww / 2);
    const left = clampOffset(g, facts, z, -9999, 0, true);
    expect(left.x - shown / 2).toBeCloseTo(-g.ww / 2);
  });

  it("8:1 logo at 0.5 in a 3:1 window: wider than the window (today's clamp), shorter than it (kept inside)", () => {
    const facts = { width: 1600, height: 200 };
    const g = cropGeometry(HS, facts, 448);
    const w = facts.width * g.base * 0.5;
    const h = facts.height * g.base * 0.5;
    expect(w).toBeGreaterThan(g.ww);
    expect(h).toBeLessThan(g.wh);
    const far = clampOffset(g, facts, 0.5, 9999, 9999, true);
    expect(far.x).toBeCloseTo((w - g.ww) / 2);
    expect(far.y).toBeCloseTo((g.wh - h) / 2);
    expect(far.y + h / 2).toBeCloseTo(g.wh / 2);
  });
});

describe("fit whole (2686): below 1.00 the whole image lands inside the output", () => {
  it("square logo, centred, at fit-whole: cropRect is a window holding the whole image; placeCrop draws all of it, centred, 200 × 200 in 600 × 200", () => {
    const facts = { width: 1000, height: 1000 };
    const g = cropGeometry(HS, facts, 448);
    const z = fitWholeZoom(HS, facts);
    const c = choiceFrom(HS, facts, g, z, 0, 0, true);
    const win = cropRect(facts, c);
    expect(win.sx).toBeCloseTo(-1000);
    expect(win.sy).toBeCloseTo(0);
    expect(win.sw).toBeCloseTo(3000);
    expect(win.sh).toBeCloseTo(1000);
    const { s, d } = placeCrop(facts, c, HS);
    expect(s.sx).toBeCloseTo(0);
    expect(s.sy).toBeCloseTo(0);
    expect(s.sw).toBeCloseTo(1000);
    expect(s.sh).toBeCloseTo(1000);
    expect(d.width).toBe(600);
    expect(d.height).toBe(200);
    expect(d.dx).toBeCloseTo(200);
    expect(d.dy).toBeCloseTo(0);
    expect(d.dw).toBeCloseTo(200);
    expect(d.dh).toBeCloseTo(200);
  });

  it("moved to the window's right edge, the whole image lands at the output's right edge", () => {
    const facts = { width: 1000, height: 1000 };
    const g = cropGeometry(HS, facts, 448);
    const z = fitWholeZoom(HS, facts);
    const far = clampOffset(g, facts, z, 9999, 0, true);
    const { s, d } = placeCrop(facts, choiceFrom(HS, facts, g, z, far.x, far.y, true), HS);
    expect(s).toMatchObject({ sx: 0, sy: 0 });
    expect(s.sw).toBeCloseTo(1000);
    expect(d.dx + d.dw).toBeCloseTo(600);
    expect(d.dw).toBeCloseTo(200);
  });

  it("8:1 logo at fit-whole in 3:1: the whole width is drawn, 600 × 75, centred vertically", () => {
    const facts = { width: 1600, height: 200 };
    const g = cropGeometry(HS, facts, 448);
    const z = fitWholeZoom(HS, facts);
    const { s, d } = placeCrop(facts, choiceFrom(HS, facts, g, z, 0, 0, true), HS);
    expect(s.sx).toBeCloseTo(0);
    expect(s.sw).toBeCloseTo(1600);
    expect(s.sh).toBeCloseTo(200);
    expect(d.dx).toBeCloseTo(0);
    expect(d.dw).toBeCloseTo(600);
    expect(d.dh).toBeCloseTo(75);
    expect(d.dy).toBeCloseTo(62.5);
  });

  it("at 1.00 and above, placeCrop is exactly today's cropRect + destRect", () => {
    const facts = { width: 1200, height: 800 };
    for (const [out, zoom, x, y] of [
      [HS, 1, 0, 0],
      [HS, 1.6, 40, -10],
      [SQUARE_OUT, 1, 0, 0],
      [SQUARE_OUT, 2.25, -30, 25],
    ] as const) {
      const g = cropGeometry(out, facts, 448);
      const p = clampOffset(g, facts, zoom, x, y);
      const c = choiceFrom(out, facts, g, zoom, p.x, p.y);
      const s = cropRect(facts, c);
      expect(placeCrop(facts, c, out)).toEqual({ s, d: destRect(out, s) });
    }
  });

  it("a fit-whole choice below the fit-whole zoom is held at fit-whole (the image is never drawn smaller than the whole-fit)", () => {
    const facts = { width: 1000, height: 1000 };
    const c = { aspect: 3, zoom: 0.05, centerX: 0.5, centerY: 0.5, fitWhole: true };
    expect(cropRect(facts, c).sw).toBeCloseTo(3000);
  });
});

/**
 * 2688 (GD-4134): with allowFitWhole the save uses the TRUE output shape, the same one the window and the floor use,
 * also beyond 1:4–8:1. Without it every helper is v2.54.0's, including the [0.25, 8] clamp and the 1.00 zoom floor.
 */
describe("2688 fit whole: outputs beyond 1:4–8:1 place the whole image", () => {
  it("12:1 output (1200 × 100), square source: floor 1/12, the whole 500 × 500 drawn as 100 × 100, centred", () => {
    const out = { width: 1200, height: 100, shape: "banner", type: "image/png" } as const;
    const facts = { width: 500, height: 500 };
    const g = cropGeometry(out, facts, 448);
    const z = fitWholeZoom(out, facts);
    expect(z).toBeCloseTo(1 / 12, 10);
    const c = choiceFrom(out, facts, g, z, 0, 0, true);
    expect(c.aspect).toBe(12);
    const { s, d } = placeCrop(facts, c, out);
    expect([s.sx, s.sy, s.sw, s.sh].map((v) => Math.round(v * 1000) / 1000)).toEqual([0, 0, 500, 500]);
    expect(d.width).toBe(1200);
    expect(d.height).toBe(100);
    expect(d.dx).toBeCloseTo(550);
    expect(d.dy).toBeCloseTo(0);
    expect(d.dw).toBeCloseTo(100);
    expect(d.dh).toBeCloseTo(100);
  });

  it("1:6 output (100 × 600), 2:1 source: floor 1/12, the whole 800 × 400 drawn as 100 × 50, centred", () => {
    const out = { width: 100, height: 600, shape: "tall", type: "image/png" } as const;
    const facts = { width: 800, height: 400 };
    const g = cropGeometry(out, facts, 448);
    const z = fitWholeZoom(out, facts);
    expect(z).toBeCloseTo(1 / 12, 10);
    const { s, d } = placeCrop(facts, choiceFrom(out, facts, g, z, 0, 0, true), out);
    expect([s.sx, s.sy, s.sw, s.sh].map((v) => Math.round(v * 1000) / 1000)).toEqual([0, 0, 800, 400]);
    expect(d.dx).toBeCloseTo(0);
    expect(d.dw).toBeCloseTo(100);
    expect(d.dh).toBeCloseTo(50);
    expect(d.dy).toBeCloseTo(275);
  });

  it("12:1 output, 10:1 source (contain close to cover): the whole 1000 × 100 is drawn, 1000 × 100 centred in 1200 × 100", () => {
    const out = { width: 1200, height: 100, shape: "banner", type: "image/png" } as const;
    const facts = { width: 1000, height: 100 };
    const g = cropGeometry(out, facts, 448);
    const z = fitWholeZoom(out, facts);
    expect(z).toBeCloseTo(10 / 12, 10);
    const { s, d } = placeCrop(facts, choiceFrom(out, facts, g, z, 0, 0, true), out);
    expect([s.sx, s.sy, s.sw, s.sh].map((v) => Math.round(v * 1000) / 1000)).toEqual([0, 0, 1000, 100]);
    expect(d.dw).toBeCloseTo(1000);
    expect(d.dh).toBeCloseTo(100);
    expect(d.dx).toBeCloseTo(100);
  });

  it("1:6 output, 1:5 source (contain close to cover): the whole 100 × 500 is drawn", () => {
    const out = { width: 100, height: 600, shape: "tall", type: "image/png" } as const;
    const facts = { width: 100, height: 500 };
    const g = cropGeometry(out, facts, 448);
    const z = fitWholeZoom(out, facts);
    expect(z).toBeCloseTo(5 / 6, 10);
    const { s, d } = placeCrop(facts, choiceFrom(out, facts, g, z, 0, 0, true), out);
    expect([s.sx, s.sy, s.sw, s.sh].map((v) => Math.round(v * 1000) / 1000)).toEqual([0, 0, 100, 500]);
    expect(d.dh).toBeCloseTo(500);
    expect(d.dy).toBeCloseTo(50);
  });

  it("12:1 output, square source moved to the window's right edge: the file has it at the output's right edge (preview = file)", () => {
    const out = { width: 1200, height: 100, shape: "banner", type: "image/png" } as const;
    const facts = { width: 500, height: 500 };
    const g = cropGeometry(out, facts, 448);
    const z = fitWholeZoom(out, facts);
    const far = clampOffset(g, facts, z, 9999, 0, true);
    const { s, d } = placeCrop(facts, choiceFrom(out, facts, g, z, far.x, far.y, true), out);
    expect(s.sw).toBeCloseTo(500);
    expect(d.dx + d.dw).toBeCloseTo(1200);
  });

  it("same shape beyond 8:1 (1600 × 100 into 1600 × 100): contain is cover (floor 1) and the whole source is drawn", () => {
    const out = { width: 1600, height: 100, shape: "strip", type: "image/png" } as const;
    const facts = { width: 1600, height: 100 };
    const g = cropGeometry(out, facts, 448);
    expect(fitWholeZoom(out, facts)).toBe(1);
    const { s, d } = placeCrop(facts, choiceFrom(out, facts, g, 1, 0, 0, true), out);
    expect(s).toEqual({ sx: 0, sy: 0, sw: 1600, sh: 100 });
    expect(d).toEqual({ dx: 0, dy: 0, dw: 1600, dh: 100, width: 1600, height: 100 });
  });
});

describe("2688 default path: exactly v2.54.0, clamp and floor included", () => {
  it("an output beyond 8:1 without fitWhole keeps v2.54.0's clamped crop ([400, 0, 800, 100] for 1600 × 100 → 1600 × 100)", () => {
    const out = { width: 1600, height: 100, shape: "strip", type: "image/png" } as const;
    const facts = { width: 1600, height: 100 };
    const g = cropGeometry(out, facts, 448);
    const c = choiceFrom(out, facts, g, 1, 0, 0);
    expect(c).toEqual({ aspect: 16, zoom: 1, centerX: 0.5, centerY: 0.5 });
    expect("fitWhole" in c).toBe(false);
    expect(cropRect(facts, c)).toEqual({ sx: 400, sy: 0, sw: 800, sh: 100 });
    const s = cropRect(facts, c);
    expect(placeCrop(facts, c, out)).toEqual({ s, d: destRect(out, s) });
  });

  it("a zoom below 1 without fitWhole is held at 1.00 (v2.54.0's floor), and clampOffset below 1 keeps v2.54.0's cover rule", () => {
    const facts = { width: 1000, height: 1000 };
    expect(cropRect(facts, { aspect: 3, zoom: 0.05, centerX: 0.5, centerY: 0.5 })).toEqual(cropRect(facts, { aspect: 3, zoom: 1, centerX: 0.5, centerY: 0.5 }));
    const g = cropGeometry(HS, facts, 448);
    const p = clampOffset(g, facts, 1 / 3, 9999, 9999);
    expect(p.x).toBe(0);
    expect(p.y).toBe(0);
  });
});
