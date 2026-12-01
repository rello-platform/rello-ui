/**
 * The picked file's type, size and transparency, read from its HEADER BYTES (magic bytes), never from the declared type
 * or the file name. Ported from PathfinderPro's signature image checks (`readImageFacts` in image-checks.ts), JPEG and
 * PNG only: those are the two types both callers accept, and the two whose header gives the size without decoding.
 *
 * Internal to <ImageCropUpload>: exported from neither package entry.
 */

export type ImageCropType = "image/jpeg" | "image/png";

export interface ImageCropFacts {
  type: ImageCropType;
  width: number;
  height: number;
  /** PNG: an alpha colour type (4 or 6) or a tRNS chunk before the image data. JPEG: always false. */
  hasAlpha: boolean;
}

/** JPEG or PNG by magic bytes; null for anything else (GIF, WebP, SVG, unknown). */
export function sniffImageCropType(b: Uint8Array): ImageCropType | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (
    b.length >= 8 &&
    b[0] === 0x89 &&
    b[1] === 0x50 &&
    b[2] === 0x4e &&
    b[3] === 0x47 &&
    b[4] === 0x0d &&
    b[5] === 0x0a &&
    b[6] === 0x1a &&
    b[7] === 0x0a
  ) {
    return "image/png";
  }
  return null;
}

const u32 = (b: Uint8Array, i: number) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
const u16 = (b: Uint8Array, i: number) => (b[i] << 8) | b[i + 1];

/** Width, height and transparency from the header alone; null when it isn't a JPEG/PNG or the header can't be read. */
export function readImageCropFacts(bytes: Uint8Array): ImageCropFacts | null {
  const type = sniffImageCropType(bytes);
  if (type === "image/png") {
    // IHDR is always the first chunk: length(4) "IHDR"(4) width(4) height(4) depth(1) colourType(1).
    if (bytes.length < 33 || String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]) !== "IHDR") return null;
    const width = u32(bytes, 16);
    const height = u32(bytes, 20);
    const colourType = bytes[25];
    let hasAlpha = colourType === 4 || colourType === 6;
    if (!hasAlpha) {
      // A tRNS chunk before IDAT makes a palette or truecolour PNG transparent.
      let i = 8;
      while (i + 8 <= bytes.length) {
        const len = u32(bytes, i);
        const name = String.fromCharCode(bytes[i + 4], bytes[i + 5], bytes[i + 6], bytes[i + 7]);
        if (name === "tRNS") {
          hasAlpha = true;
          break;
        }
        if (name === "IDAT" || name === "IEND") break;
        i += 12 + len;
      }
    }
    if (width === 0 || height === 0) return null;
    return { type, width, height, hasAlpha };
  }
  if (type === "image/jpeg") {
    // Walk the markers to the first SOFn (C0–CF, except C4 DHT, C8 JPG, CC DAC).
    let i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xff) return null;
      const marker = bytes[i + 1];
      if (marker === 0xff) {
        i += 1;
        continue;
      }
      if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
        i += 2;
        continue;
      }
      const len = u16(bytes, i + 2);
      if (len < 2) return null;
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        const height = u16(bytes, i + 5);
        const width = u16(bytes, i + 7);
        if (width === 0 || height === 0) return null;
        return { type, width, height, hasAlpha: false };
      }
      i += 2 + len;
    }
    return null;
  }
  return null;
}
