/**
 * The browser half of the crop: draw the chosen crop into a canvas at the caller's output size and encode it. Ported
 * from PathfinderPro's `canvasNormalise` (email-signature/normalise-image.ts), with PFP's kinds as caller output:
 *
 *   JPEG output → drawn on white (a transparent PNG gets a white background), quality 0.9 (PFP's headshot).
 *   PNG output  → transparent, the crop fitted left-aligned and centred vertically (PFP's logo).
 *
 * Zoomed out below 1 (`allowFitWhole`), the part of the output the image doesn't cover stays empty: transparent in a
 * PNG (nothing is painted), white in a JPEG (the white is painted before the image).
 *
 * The caller's server should still re-check what it receives; this only prepares it.
 *
 * Internal to <ImageCropUpload>: exported from neither package entry.
 */
import { placeCrop, type CropChoice, type ImageCropOutput } from "./crop";
import type { ImageCropFacts } from "./image-facts";

/**
 * `signal`: the Save's own AbortController, created before this runs. Aborted (the window closed or the field
 * unmounted) → the normaliser stops and rejects with an AbortError; no blob is made for nobody.
 */
export type ImageCropNormalise = (src: string, facts: ImageCropFacts, choice: CropChoice, output: ImageCropOutput, signal?: AbortSignal) => Promise<Blob>;

const abortError = () => new DOMException("The image preparation was cancelled.", "AbortError");

/** The default normaliser: an <img> of the object URL drawn into a canvas. Rejects with a plain message on failure. */
export const canvasNormalise: ImageCropNormalise = (src, facts, choice, output, signal) =>
  new Promise<Blob>((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const jpeg = output.type === "image/jpeg";
    const img = new Image();
    const onAbort = () => {
      img.onload = null;
      img.onerror = null;
      img.removeAttribute("src");
      reject(abortError());
    };
    signal?.addEventListener("abort", onAbort, { once: true });
    const done = () => signal?.removeEventListener("abort", onAbort);
    img.onload = () => {
      done();
      try {
        const { s, d } = placeCrop(facts, choice, output);
        const canvas = document.createElement("canvas");
        canvas.width = d.width;
        canvas.height = d.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("This browser can't prepare the image. Try another browser."));
          return;
        }
        if (jpeg) {
          // A JPEG has no transparency: paint white first so a transparent original doesn't turn black.
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, d.width, d.height);
        }
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, s.sx, s.sy, s.sw, s.sh, d.dx, d.dy, d.dw, d.dh);
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("The image couldn't be prepared. Try another file."))),
          jpeg ? "image/jpeg" : "image/png",
          jpeg ? 0.9 : undefined,
        );
      } catch (e) {
        reject(e instanceof Error ? e : new Error(String(e)));
      }
    };
    img.onerror = () => {
      done();
      reject(new Error("This image couldn't be read. Save it again as a JPEG or PNG and upload that."));
    };
    img.src = src;
  });
