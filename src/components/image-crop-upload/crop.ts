/**
 * The crop arithmetic, ported from PathfinderPro's email-signature crop dialog (ImageUpload.tsx `cropGeometry`,
 * `clampOffset`, `choiceFrom`) and its normaliser (normalise-image.ts `cropRect`, `destRect`). PFP's two fixed kinds
 * (headshot 400 × 400 JPEG, logo 320 × 80 PNG) become the caller's output size; for those two sizes every number below
 * is PFP's (crop.test.ts carries PFP's own cases).
 *
 * Cropping changes the shape only: it never stretches (one scale for both axes) and adds no detail.
 *
 * Internal to <ImageCropUpload>: exported from neither package entry.
 */
import type { ImageCropFacts, ImageCropType } from "./image-facts";

/** The size and kind of image the caller stores. */
export interface ImageCropOutput {
  /** Stored width in pixels (a whole number, 1–4096). */
  width: number;
  /** Stored height in pixels (a whole number, 1–4096). */
  height: number;
  /** The shape's word in the window's output line, e.g. "horizontal" → "Output: 320×80px (horizontal)". */
  shape: string;
  /**
   * The stored type. "image/png" (default) keeps transparency and places the crop left-aligned, centred vertically
   * (PFP's logo). "image/jpeg" draws on white at quality 0.9, centred (PFP's headshot).
   */
  type?: ImageCropType;
  /** Draw the crop window as a circle (a headshot shown round). The stored image is still the full rectangle. */
  round?: boolean;
}

export interface CropChoice {
  /** Width ÷ height of the crop: the output's shape. */
  aspect: number;
  /**
   * 1 = the largest crop of that shape that fits; up to 3 = a third of that, closer in. Below 1 (only with the window's
   * `allowFitWhole`): the crop is larger than the image on one axis, down to the zoom at which the whole image fits
   * (`fitWholeZoom`); the part of the output the image doesn't cover is left empty.
   */
  zoom: number;
  /**
   * 2688: set (true) by `choiceFrom` only for the window's `allowFitWhole`. It makes the crop use the TRUE output shape
   * (the one the window, the floor and the geometry use), not the [1:4, 8:1] clamp, and allows zoom below 1. Absent →
   * every helper is exactly v2.54.0's.
   */
  fitWhole?: boolean;
  /** The crop's centre as a fraction of the image (0–1 each). */
  centerX: number;
  centerY: number;
}

export interface SourceRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export interface DestRect {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
  width: number;
  height: number;
}

export const ZOOM_MIN = 1;
export const ZOOM_MAX = 3;
export const VIEW_HEIGHT = 300;
export const OUTPUT_MAX_SIDE = 4096;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

/** The output size as whole pixels in 1–4096 (a NaN, negative or fractional prop never reaches a canvas). */
export function outputSize(o: Pick<ImageCropOutput, "width" | "height">): { width: number; height: number } {
  const side = (v: number) => Math.round(clamp(v, 1, OUTPUT_MAX_SIDE));
  return { width: side(o.width), height: side(o.height) };
}

export function outputAspect(o: Pick<ImageCropOutput, "width" | "height">): number {
  const s = outputSize(o);
  return s.width / s.height;
}

/** The zoom at which the whole image fits inside a crop of `aspect` ("contain"), as a fraction of cover; at most 1. */
function fitWholeFor(aspect: number, facts: Pick<ImageCropFacts, "width" | "height">): number {
  const { width, height } = facts;
  const ok = (v: number) => Number.isFinite(v) && v > 0;
  if (!ok(width) || !ok(height) || !ok(aspect)) return ZOOM_MIN;
  const r = width / height;
  return Math.min(ZOOM_MIN, aspect / r, r / aspect);
}

/**
 * 2686 (A5-1243-1): the lowest zoom the window allows with `allowFitWhole`: the zoom at which the WHOLE image fits
 * inside the output's shape ("contain"), as a fraction of zoom 1 ("cover"). Exactly 1 when the image already has the
 * output's shape (contain is cover); never above 1. E.g. a square logo into a 3:1 space → 1/3; an 8:1 logo → 3/8.
 */
export function fitWholeZoom(output: Pick<ImageCropOutput, "width" | "height">, facts: Pick<ImageCropFacts, "width" | "height">): number {
  return fitWholeFor(outputAspect(output), facts);
}

/**
 * The crop's shape. Default (v2.54.0): clamped to 1:4–8:1. Fit-whole: the true output shape, so the saved crop is the
 * window the person saw; an aspect that isn't a positive number still falls back through the clamp, as before.
 */
function choiceAspect(choice: CropChoice): number {
  if (choice.fitWhole === true && Number.isFinite(choice.aspect) && choice.aspect > 0) return choice.aspect;
  return clamp(choice.aspect, 0.25, 8);
}

/** The choice's zoom: 1–3 (v2.54.0), or, fit-whole only, down to the fit-whole zoom. A zoom that isn't a number is 1. */
function choiceZoom(facts: Pick<ImageCropFacts, "width" | "height">, choice: CropChoice, aspect: number): number {
  if (!Number.isFinite(choice.zoom)) return ZOOM_MIN;
  return clamp(choice.zoom, choice.fitWhole === true ? fitWholeFor(aspect, facts) : ZOOM_MIN, ZOOM_MAX);
}

/**
 * The source rectangle for a crop choice: the requested shape, never stretched (PFP `cropRect`). At zoom 1 and above it
 * lies inside the image (PFP's rule, unchanged). Below 1 it is the crop WINDOW in image pixels: on the axis where the
 * window is larger than the image it holds the whole image (sx ≤ 0 and sx + sw ≥ width), so it reaches past the
 * image; `placeCrop` draws only the image's part of it.
 */
export function cropRect(facts: Pick<ImageCropFacts, "width" | "height">, choice: CropChoice): SourceRect {
  const aspect = choiceAspect(choice);
  const zoom = choiceZoom(facts, choice, aspect);
  let sw: number;
  let sh: number;
  if (facts.width / facts.height > aspect) {
    sh = facts.height;
    sw = facts.height * aspect;
  } else {
    sw = facts.width;
    sh = facts.width / aspect;
  }
  sw /= zoom;
  sh /= zoom;
  if (zoom < ZOOM_MIN) {
    // Below cover: on each axis the window either fits inside the image (kept inside, as above) or is larger than it
    // (it must hold the whole image). Both are one clamp between 0 and size − span, whichever way round they fall.
    const along = (centre: number, size: number, span: number) =>
      clamp((Number.isFinite(centre) ? centre : 0.5) * size - span / 2, Math.min(0, size - span), Math.max(0, size - span));
    return { sx: along(choice.centerX, facts.width, sw), sy: along(choice.centerY, facts.height, sh), sw, sh };
  }
  const cx = clamp(choice.centerX, 0, 1) * facts.width;
  const cy = clamp(choice.centerY, 0, 1) * facts.height;
  const sx = clamp(cx - sw / 2, 0, facts.width - sw);
  const sy = clamp(cy - sh / 2, 0, facts.height - sh);
  return { sx, sy, sw, sh };
}

/**
 * Where the crop lands in the stored image (PFP `destRect`): fitted inside the output with one scale. A PNG sits
 * left-aligned and centred vertically (PFP's logo box); a JPEG is centred. When the crop has the output's shape (the
 * window always asks for that) it fills the output exactly, as PFP's headshot and logo do.
 */
export function destRect(output: ImageCropOutput, src: SourceRect): DestRect {
  const { width, height } = outputSize(output);
  const scale = Math.min(width / src.sw, height / src.sh);
  const dw = src.sw * scale;
  const dh = src.sh * scale;
  const dx = (output.type ?? "image/png") === "image/png" ? 0 : (width - dw) / 2;
  return { dx, dy: (height - dh) / 2, dw, dh, width, height };
}

/**
 * What the normaliser draws: the source rectangle `s` of the image and where it lands, `d`. At zoom 1 and above this is
 * exactly `cropRect` + `destRect` (PFP's). Below 1 (`allowFitWhole`) the crop window reaches past the image: `s` is the
 * part of the image inside the window, and `d` puts it where it sits in the window, at the window's one scale. The rest
 * of the output is left empty: transparent in a PNG, white in a JPEG (the normaliser paints a JPEG white first).
 */
export function placeCrop(
  facts: Pick<ImageCropFacts, "width" | "height">,
  choice: CropChoice,
  output: ImageCropOutput,
): { s: SourceRect; d: DestRect } {
  const win = cropRect(facts, choice);
  if (choiceZoom(facts, choice, choiceAspect(choice)) >= ZOOM_MIN) return { s: win, d: destRect(output, win) };
  const { width, height } = outputSize(output);
  const k = Math.min(width / win.sw, height / win.sh);
  // The window has the output's shape, so it fills the output; any leftover (an output beyond 8:1) is shared evenly.
  const ox = (width - win.sw * k) / 2;
  const oy = (height - win.sh * k) / 2;
  const x0 = Math.max(0, win.sx);
  const y0 = Math.max(0, win.sy);
  const x1 = Math.min(facts.width, win.sx + win.sw);
  const y1 = Math.min(facts.height, win.sy + win.sh);
  const s = { sx: x0, sy: y0, sw: Math.max(0, x1 - x0), sh: Math.max(0, y1 - y0) };
  return { s, d: { dx: ox + (x0 - win.sx) * k, dy: oy + (y0 - win.sy) * k, dw: s.sw * k, dh: s.sh * k, width, height } };
}

export interface CropGeometry {
  /** The crop window drawn over the image (CSS px). */
  ww: number;
  wh: number;
  /** The image's scale at zoom 1: the smallest that covers the window. */
  base: number;
}

/** The window's size in the view and the image's base scale (PFP `cropGeometry`, the output's shape for the kind's). */
export function cropGeometry(output: ImageCropOutput, facts: Pick<ImageCropFacts, "width" | "height">, viewWidth: number): CropGeometry {
  const aspect = outputAspect(output);
  const room = Math.max(120, (Number.isFinite(viewWidth) && viewWidth > 0 ? viewWidth : 400) - 48);
  // PFP: 220 px for the square headshot, 320 px for the wide logo.
  let ww = Math.min(room, aspect <= 1 ? 220 : 320);
  let wh = ww / aspect;
  if (wh > VIEW_HEIGHT - 40) {
    wh = VIEW_HEIGHT - 40;
    ww = wh * aspect;
  }
  const base = Math.max(ww / facts.width, wh / facts.height);
  return { ww, wh, base };
}

/**
 * Keeps the window covered: the image can't be dragged so far that an edge shows inside it (PFP `clampOffset`). Below
 * zoom 1 (`allowFitWhole`), on an axis where the image is smaller than the window it may move anywhere that keeps it
 * wholly inside the window; on an axis where it is larger, the rule above still holds.
 */
export function clampOffset(
  g: CropGeometry,
  facts: Pick<ImageCropFacts, "width" | "height">,
  zoom: number,
  x: number,
  y: number,
  fitWhole = false,
): { x: number; y: number } {
  const room = (shown: number, win: number) => (fitWhole && zoom < ZOOM_MIN ? Math.abs(shown - win) / 2 : Math.max(0, (shown - win) / 2));
  const mx = room(facts.width * g.base * zoom, g.ww);
  const my = room(facts.height * g.base * zoom, g.wh);
  const c = (v: number, m: number) => (Number.isFinite(v) ? Math.max(-m, Math.min(m, v)) : 0);
  return { x: c(x, mx), y: c(y, my) };
}

/**
 * The window's position and zoom as the normaliser's choice (PFP `choiceFrom`). `fitWhole` (the window's
 * `allowFitWhole`) marks the choice so the save uses the window's own true shape; left out, the choice is v2.54.0's.
 */
export function choiceFrom(
  output: ImageCropOutput,
  facts: Pick<ImageCropFacts, "width" | "height">,
  g: CropGeometry,
  zoom: number,
  x: number,
  y: number,
  fitWhole = false,
): CropChoice {
  const s = g.base * zoom;
  const choice: CropChoice = {
    aspect: outputAspect(output),
    zoom,
    centerX: (facts.width / 2 - x / s) / facts.width,
    centerY: (facts.height / 2 - y / s) / facts.height,
  };
  if (fitWhole) choice.fitWhole = true;
  return choice;
}
