import { describe, expect, it } from "vitest";
import { choiceFrom, clampOffset, cropGeometry, cropRect, destRect } from "./crop";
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
