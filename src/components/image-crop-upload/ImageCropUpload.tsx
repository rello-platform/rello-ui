"use client";

/**
 * D-16a (PFP Gateway bucket 1, pattern rule L24): ONE image upload window for every app. Choose a file → it is checked
 * (type by its bytes, size) BEFORE anything opens → a window shows the image with a crop you can drag, a Zoom slider and
 * the line "Output: <W>×<H>px (<shape>)" → Save hands the cropped, normalised image to the caller; Cancel hands back
 * nothing. Kelly, PFP walk 2026-12-01, of the window this is ported from: "It brings up a window that allows me to see
 * and zoom and recognize if I have a bad logo".
 *
 * Ported from PathfinderPro's email-signature crop dialog (ImageUpload.tsx) and normaliser (normalise-image.ts). The
 * caller sets the output size and shape, the accepted types, the max size, the guidance words (pattern rule L13: the
 * caller's own words, from the caller's own numbers) and the labels.
 *
 * It uploads nothing and calls no network: `onConfirm` receives the File and its size, and the caller stores it.
 *
 * Object URLs: ONE URL exists at a time, for the picked original (the window's preview). It is revoked on Cancel, on
 * Save, on "Upload a different file", on a failed preparation and on unmount. A Save in progress is aborted on unmount
 * and returns nothing.
 */
import * as React from "react";
import {
  ZOOM_MAX,
  ZOOM_MIN,
  VIEW_HEIGHT,
  choiceFrom,
  clampOffset,
  cropGeometry,
  fitWholeZoom,
  outputSize,
  type CropChoice,
  type ImageCropOutput,
} from "./crop";
import { readImageCropFacts, sniffImageCropType, type ImageCropFacts, type ImageCropType } from "./image-facts";
import { canvasNormalise, type ImageCropNormalise } from "./normalise";

export type { ImageCropOutput, ImageCropFacts, ImageCropType, ImageCropNormalise };

/** What Save hands the caller: the prepared file, exactly the output size. */
export interface ImageCropUploadResult {
  file: File;
  width: number;
  height: number;
  type: ImageCropType;
}

/** Every refusal and failure line. Each has a default; the caller's own words win. */
export interface ImageCropUploadMessages {
  /** The file is over `maxBytes`. Default: "The image must be 1 MB or smaller." (from `maxBytes`). */
  tooLarge: string;
  /** The file has no bytes. */
  empty: string;
  /** Not one of the accepted types, by its bytes. Default names the accepted types. */
  wrongType: string;
  /** The declared type disagrees with the bytes (e.g. a JPEG named .png). */
  typeMismatch: string;
  /** An accepted type whose header can't be read. */
  unreadable: string;
  /** The crop couldn't be prepared and the normaliser gave no words of its own. */
  prepareFailed: string;
}

export interface ImageCropUploadLabels {
  /** The button that opens the file picker. Default "Choose an image". */
  trigger: string;
  /** The window's accessible name. Default "Move and zoom your image". */
  dialog: string;
  /** Default "Save". */
  save: string;
  /** Shown on Save while the crop is prepared. Default "Preparing…". */
  saving: string;
  /** Default "Cancel". */
  cancel: string;
  /** The zoom slider's label. Default "Zoom". */
  zoom: string;
  /** The button beside the caller's advice. Default "Upload a different file". */
  replace: string;
  /** The crop area's accessible name. Default "Image position. Drag to move it, or use the arrow keys." */
  position: string;
  /**
   * 2686: with `allowFitWhole`, the polite line shown when the image's shape differs from the output's by more than
   * 1.25× either way. Advice only: it never disables Save. Default "This image is a different shape from the space.
   * Zooming out keeps all of it." Optional (2688, GD-4135), so a complete v2.54.0 labels object still compiles.
   */
  shapeAdvice?: string;
}

/** Every label resolved to words (the caller's, else the default). */
type ResolvedImageCropLabels = Required<ImageCropUploadLabels>;

export interface ImageCropUploadProps {
  /** The stored size and shape, e.g. { width: 320, height: 80, shape: "horizontal" }. */
  output: ImageCropOutput;
  /** The cropped, normalised image. Called once per Save, after the window has closed. */
  onConfirm: (result: ImageCropUploadResult) => void | Promise<void>;
  /** The window was closed without saving (Cancel, Escape, a click outside). */
  onCancel?: () => void;
  /** Accepted original types, checked by the file's bytes. Default JPEG and PNG. */
  accept?: readonly ImageCropType[];
  /** Largest accepted original in bytes. Default 1 MB (1,048,576). */
  maxBytes?: number;
  /** The caller's guidance words (L13: where it shows, the shape and size that work best, file rules), shown with the trigger. */
  guidance?: React.ReactNode;
  labels?: Partial<ImageCropUploadLabels>;
  messages?: Partial<ImageCropUploadMessages>;
  /**
   * The caller's honest note about an accepted original, shown in the window beside "Upload a different file", e.g.
   * what a crop can't fix (a JPEG has a solid background; a small photo stays soft). Return null for no note.
   */
  advise?: (facts: ImageCropFacts) => string | null;
  /**
   * 2686 (A5-1243-1): let the zoom go below 1.00 ("cover") down to the zoom at which the WHOLE image fits inside the
   * window ("contain"), and start there, so a logo that isn't the output's shape is saved whole unless the person zooms
   * in. On an axis where the image is smaller than the window it can be moved anywhere that keeps it inside the window.
   * The output's empty area is transparent for a PNG and white for a JPEG, and the preview shows it that way. When the
   * image's shape differs from the output's by more than 1.25× either way, a polite line says so (`labels.shapeAdvice`).
   * Default false: the window is exactly as before (zoom 1.00–3.00, starting at 1.00, always covered).
   */
  allowFitWhole?: boolean;
  /** The returned file's name without extension. Default "image". */
  fileName?: string;
  /** The trigger can't be pressed (e.g. while the caller uploads). */
  disabled?: boolean;
  className?: string;
  /** Replaces the canvas normaliser (tests; a caller with its own encoder). */
  normalise?: ImageCropNormalise;
}

const MB = 1024 * 1024;
const ZOOM_STEP = 0.05;
const NUDGE = 4;
const HEAD_BYTES = 256 * 1024;

const TYPE_WORD: Record<ImageCropType, string> = { "image/jpeg": "JPEG", "image/png": "PNG" };

const DEFAULT_LABELS: ResolvedImageCropLabels = {
  trigger: "Choose an image",
  dialog: "Move and zoom your image",
  save: "Save",
  saving: "Preparing…",
  cancel: "Cancel",
  zoom: "Zoom",
  replace: "Upload a different file",
  position: "Image position. Drag to move it, or use the arrow keys.",
  shapeAdvice: "This image is a different shape from the space. Zooming out keeps all of it.",
};

/**
 * 2686: true when the image's shape differs from the output's by more than 1.25× either way. Compared in whole numbers
 * (width × output height against height × output width, times 4 and 5) so exactly 1.25× never tips over by rounding.
 */
function shapeDiffers(facts: Pick<ImageCropFacts, "width" | "height">, out: { width: number; height: number }): boolean {
  const p = facts.width * out.height;
  const q = facts.height * out.width;
  if (!(Number.isFinite(p) && Number.isFinite(q) && p > 0 && q > 0)) return false;
  return Math.max(p, q) * 4 > Math.min(p, q) * 5;
}

/** "1 MB", "2.5 MB", "500 KB", "10 bytes": the size limit in words. */
export function formatImageBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return "0 bytes";
  if (n >= MB) return `${Math.round((n / MB) * 10) / 10} MB`;
  if (n >= 1024) return `${Math.round((n / 1024) * 10) / 10} KB`;
  return `${Math.round(n)} bytes`;
}

function typeList(accept: readonly ImageCropType[]): string {
  const words = accept.map((t) => TYPE_WORD[t]);
  return words.length <= 1 ? (words[0] ?? "JPEG") : `${words.slice(0, -1).join(", ")} or ${words[words.length - 1]}`;
}

function defaultMessages(accept: readonly ImageCropType[], maxBytes: number): ImageCropUploadMessages {
  const list = typeList(accept);
  return {
    tooLarge: `The image must be ${formatImageBytes(maxBytes)} or smaller.`,
    empty: "The file is empty.",
    wrongType: `Use a ${list} image. Other image types (like SVG, GIF or WebP) can't be used.`,
    typeMismatch: `The file's type doesn't match its contents. Save it again as a ${list} and upload that.`,
    unreadable: `This image couldn't be read. Save it again as a ${list} and upload that.`,
    prepareFailed: "The image couldn't be prepared. Try again.",
  };
}

/** The declared type in our terms ("image/jpg" is a JPEG); "" when the browser gave none. */
function declared(type: string): string {
  const t = type.trim().toLowerCase();
  return t === "image/jpg" || t === "image/pjpeg" ? "image/jpeg" : t;
}

async function readHead(file: Blob): Promise<Uint8Array> {
  const part = file.slice(0, HEAD_BYTES);
  if (typeof part.arrayBuffer === "function") return new Uint8Array(await part.arrayBuffer());
  return new Promise<Uint8Array>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(new Uint8Array(r.result as ArrayBuffer));
    r.onerror = () => reject(r.error ?? new Error("The file couldn't be read."));
    r.readAsArrayBuffer(part);
  });
}

const isAbort = (e: unknown) => (e as { name?: string } | null)?.name === "AbortError";

interface Picked {
  url: string;
  facts: ImageCropFacts;
  advice: string | null;
}

const ImageCropUpload = React.forwardRef<HTMLButtonElement, ImageCropUploadProps>(function ImageCropUpload(
  {
    output,
    onConfirm,
    onCancel,
    accept = ["image/jpeg", "image/png"],
    maxBytes = MB,
    guidance,
    labels: labelsProp,
    messages: messagesProp,
    advise,
    allowFitWhole = false,
    fileName = "image",
    disabled = false,
    className,
    normalise = canvasNormalise,
  },
  ref,
) {
  const id = React.useId();
  const statusId = `${id}-status`;
  const guidanceId = `${id}-guidance`;
  const labels: ResolvedImageCropLabels = { ...DEFAULT_LABELS, ...labelsProp, shapeAdvice: labelsProp?.shapeAdvice ?? DEFAULT_LABELS.shapeAdvice };
  const limit = Number.isFinite(maxBytes) && maxBytes > 0 ? maxBytes : MB;
  const accepted: readonly ImageCropType[] = accept.length > 0 ? accept : ["image/jpeg", "image/png"];
  const messages = { ...defaultMessages(accepted, limit), ...messagesProp };

  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const urlRef = React.useRef<string | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);
  const preparingRef = React.useRef(false);
  const refocusRef = React.useRef(false);
  /** This mount's lifetime: marked dead on unmount, checked after every await. */
  const lifeRef = React.useRef<{ alive: boolean }>({ alive: true });
  /** Each pick takes a new generation; a header read that finishes after a newer pick (or unmount) does nothing. */
  const genRef = React.useRef(0);
  const [picked, setPicked] = React.useState<Picked | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [preparing, setPreparing] = React.useState(false);
  const [dragOver, setDragOver] = React.useState(false);

  const setTriggerRef = React.useCallback(
    (el: HTMLButtonElement | null) => {
      triggerRef.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );

  const releaseUrl = React.useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    // A fresh token per mount (a StrictMode re-mount gets its own), dead from the moment of unmount.
    const life = { alive: true };
    lifeRef.current = life;
    return () => {
      life.alive = false;
      genRef.current++;
      abortRef.current?.abort();
      abortRef.current = null;
      releaseUrl();
    };
  }, [releaseUrl]);

  // Focus returns to the trigger when the window closes.
  React.useEffect(() => {
    if (!picked && refocusRef.current) {
      refocusRef.current = false;
      triggerRef.current?.focus();
    }
  }, [picked]);

  const choose = () => {
    if (disabled || preparingRef.current) return;
    inputRef.current?.click();
  };

  const onFile = async (file: File | undefined) => {
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    const life = lifeRef.current;
    const gen = ++genRef.current;
    const current = () => life.alive && gen === genRef.current;
    setError(null);
    // Cheap checks first: an empty or oversized file is refused before a byte is read.
    if (file.size === 0) {
      setError(messages.empty);
      return;
    }
    if (file.size > limit) {
      setError(messages.tooLarge);
      return;
    }
    let head: Uint8Array;
    try {
      head = await readHead(file);
    } catch (e) {
      if (!current()) return;
      console.error("[ImageCropUpload] reading the picked file failed:", e instanceof Error ? e.message : String(e));
      setError(messages.unreadable);
      return;
    }
    if (!current()) return;
    const sniffed = sniffImageCropType(head);
    if (!sniffed || !accepted.includes(sniffed)) {
      setError(messages.wrongType);
      return;
    }
    const said = declared(file.type ?? "");
    if (said && said !== sniffed) {
      setError(messages.typeMismatch);
      return;
    }
    const facts = readImageCropFacts(head);
    if (!facts) {
      setError(messages.unreadable);
      return;
    }
    let advice: string | null = null;
    try {
      advice = advise ? advise(facts) : null;
    } catch (e) {
      console.error("[ImageCropUpload] the caller's advise() threw:", e instanceof Error ? e.message : String(e));
    }
    releaseUrl();
    const url = URL.createObjectURL(file);
    urlRef.current = url;
    setPicked({ url, facts, advice });
  };

  const close = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    preparingRef.current = false;
    setPreparing(false);
    releaseUrl();
    refocusRef.current = true;
    setPicked(null);
  };

  const cancel = () => {
    if (!urlRef.current && !picked) return;
    close();
    onCancel?.();
  };

  const confirm = async (choice: CropChoice) => {
    if (!picked || preparingRef.current) return;
    // The lifetime token and this Save's controller exist BEFORE the first await, so an unmount reaches them.
    const life = lifeRef.current;
    if (!life.alive) return;
    preparingRef.current = true;
    setPreparing(true);
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const live = () => life.alive && !ctrl.signal.aborted;
    const { url, facts } = picked;
    const out = { ...output, ...outputSize(output) };
    const type: ImageCropType = output.type ?? "image/png";
    let blob: Blob;
    try {
      blob = await normalise(url, facts, choice, out, ctrl.signal);
    } catch (e) {
      if (!live() || isAbort(e)) return;
      console.error("[ImageCropUpload] preparing the crop failed:", e instanceof Error ? e.message : String(e));
      close();
      setError(e instanceof Error && e.message ? e.message : messages.prepareFailed);
      return;
    }
    if (!live()) return;
    abortRef.current = null;
    close();
    const file = new File([blob], `${fileName || "image"}.${type === "image/jpeg" ? "jpg" : "png"}`, { type });
    try {
      const done = onConfirm({ file, width: out.width, height: out.height, type });
      if (done && typeof (done as Promise<void>).then === "function") {
        (done as Promise<void>).catch((e: unknown) => console.error("[ImageCropUpload] onConfirm rejected:", e instanceof Error ? e.message : String(e)));
      }
    } catch (e) {
      console.error("[ImageCropUpload] onConfirm threw:", e instanceof Error ? e.message : String(e));
    }
  };

  const replace = () => {
    cancel();
    choose();
  };

  const busy = disabled || preparing;

  return (
    <div className={["icu", className].filter(Boolean).join(" ")} data-testid="image-crop-upload">
      <style>{CSS}</style>
      <button
        ref={setTriggerRef}
        type="button"
        className="icu-trigger"
        data-drag={dragOver ? "" : undefined}
        onClick={choose}
        disabled={busy}
        aria-describedby={guidance ? `${guidanceId} ${statusId}` : statusId}
        onDragOver={(e) => {
          if (busy) return;
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (busy) return;
          void onFile(e.dataTransfer?.files?.[0]);
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>{dragOver ? "Drop to choose this file" : labels.trigger}</span>
      </button>
      {guidance ? (
        <div id={guidanceId} className="icu-guidance">
          {guidance}
        </div>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept={accepted.join(",")}
        tabIndex={-1}
        aria-hidden="true"
        className="icu-file"
        onChange={(ev) => void onFile(ev.target.files?.[0])}
      />
      <div id={statusId} aria-live="polite" className="icu-status">
        {error ? (
          <p role="alert" className="icu-error">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 4.5v4.2M8 11.2v.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <span>{error}</span>
          </p>
        ) : null}
      </div>
      {picked ? (
        <CropWindow
          output={output}
          allowFitWhole={allowFitWhole === true}
          picked={picked}
          preparing={preparing}
          labels={labels}
          onCancel={cancel}
          onConfirm={(choice) => void confirm(choice)}
          onReplace={replace}
        />
      ) : null}
    </div>
  );
});
ImageCropUpload.displayName = "ImageCropUpload";

// ── The window (PFP's: drag, Zoom 1–3, output size, Cancel / ✓ Save) ─────────────────────────────────────────────

interface CropWindowProps {
  output: ImageCropOutput;
  allowFitWhole: boolean;
  picked: Picked;
  preparing: boolean;
  labels: ResolvedImageCropLabels;
  onCancel: () => void;
  onConfirm: (choice: CropChoice) => void;
  onReplace: () => void;
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function CropWindow({ output, allowFitWhole, picked, preparing, labels, onCancel, onConfirm, onReplace }: CropWindowProps) {
  const zoomLabelId = `${React.useId()}-zoom`;
  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  const viewRef = React.useRef<HTMLDivElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const dragRef = React.useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const zDragRef = React.useRef(false);
  const { facts } = picked;
  // 2686: the zoom floor. Without allowFitWhole it is 1.00 (cover), as before; with it, the fit-whole zoom (≤ 1.00),
  // which is also where the window starts, so the whole image is saved unless the person zooms in.
  const zoomMin = allowFitWhole ? fitWholeZoom(output, facts) : ZOOM_MIN;
  const [viewWidth, setViewWidth] = React.useState(400);
  const [zoom, setZoom] = React.useState(zoomMin);
  const [pos, setPos] = React.useState({ x: 0, y: 0 });
  const g = cropGeometry(output, facts, viewWidth);
  const out = outputSize(output);
  const jpeg = output.type === "image/jpeg";
  const shapeOff = allowFitWhole && shapeDiffers(facts, out);
  // The shape line is written into its polite region just after the window opens, so it is announced, not only shown.
  const [shapeSaid, setShapeSaid] = React.useState(false);
  React.useEffect(() => {
    if (shapeOff) setShapeSaid(true);
  }, [shapeOff]);

  React.useEffect(() => {
    const w = viewRef.current?.getBoundingClientRect().width ?? 0;
    if (w > 0) setViewWidth(w);
    // Focus moves into the window: the crop area, so the arrow keys move the image at once.
    viewRef.current?.focus();
  }, []);

  // Escape cancels; the listener lives exactly as long as the window.
  const cancelRef = React.useRef(onCancel);
  cancelRef.current = onCancel;
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancelRef.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Focus stays inside while the window is open.
  const trap = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const root = dialogRef.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (e.shiftKey && (active === first || !root.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !root.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  };

  // The latest zoom, read by every key press: two presses before a re-render (key repeat) each take a step.
  const zoomRef = React.useRef(zoomMin);
  const setZoomTo = (z: number) => {
    // Steps land on hundredths; a step to or past the floor lands on the floor itself, exactly (3/8 must not round up to
    // 0.38, which would crop an 8:1 logo again). With zoomMin 1 this is today's value.
    const c = Math.max(zoomMin, Math.min(ZOOM_MAX, Number.isFinite(z) ? z : zoomMin));
    const nz = c <= zoomMin ? zoomMin : Math.max(zoomMin, Math.round(c * 100) / 100);
    zoomRef.current = nz;
    setZoom(nz);
    setPos((p) => clampOffset(g, facts, nz, p.x, p.y, allowFitWhole));
  };
  const zoomFromX = (clientX: number) => {
    const r = trackRef.current?.getBoundingClientRect();
    if (!r || r.width <= 0) return;
    const f = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    setZoomTo(zoomMin + f * (ZOOM_MAX - zoomMin));
  };
  const capture = (e: React.PointerEvent) => {
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch (err) {
      console.warn("[ImageCropUpload] pointer capture failed:", err instanceof Error ? err.message : String(err));
    }
  };

  const dispW = facts.width * g.base * zoom;
  const dispH = facts.height * g.base * zoom;
  const zPct = ((zoom - zoomMin) / (ZOOM_MAX - zoomMin)) * 100;

  return (
    <div className="icu-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={labels.dialog} className="icu-dialog" onKeyDown={trap}>
        <div
          ref={viewRef}
          tabIndex={0}
          role="group"
          aria-label={labels.position}
          className="icu-view"
          style={{ height: VIEW_HEIGHT }}
          onPointerDown={(e) => {
            capture(e);
            dragRef.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y };
          }}
          onPointerMove={(e) => {
            const d = dragRef.current;
            if (d) setPos(clampOffset(g, facts, zoom, d.ox + e.clientX - d.sx, d.oy + e.clientY - d.sy, allowFitWhole));
          }}
          onPointerUp={() => {
            dragRef.current = null;
          }}
          onPointerCancel={() => {
            dragRef.current = null;
          }}
          onKeyDown={(e) => {
            const m = ({ ArrowLeft: [-NUDGE, 0], ArrowRight: [NUDGE, 0], ArrowUp: [0, -NUDGE], ArrowDown: [0, NUDGE] } as Record<string, [number, number]>)[e.key];
            if (!m) return;
            e.preventDefault();
            setPos((p) => clampOffset(g, facts, zoom, p.x + m[0], p.y + m[1], allowFitWhole));
          }}
        >
          {allowFitWhole ? (
            // 2686: behind the image, inside the window, the empty area as the file will have it (white for a JPEG; a
            // checkerboard for a PNG's transparency). Only visible where the zoomed-out image doesn't cover the window.
            <div
              aria-hidden="true"
              className="icu-fill"
              data-fill={jpeg ? "white" : "transparent"}
              style={{ width: g.ww, height: g.wh, marginLeft: -g.ww / 2, marginTop: -g.wh / 2, borderRadius: output.round ? "50%" : 8 }}
            />
          ) : null}
          {/* eslint-disable-next-line @next/next/no-img-element -- a local object URL preview; never optimised */}
          <img
            src={picked.url}
            alt=""
            draggable={false}
            className="icu-img"
            style={{ width: dispW, height: dispH, transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }}
          />
          <div
            aria-hidden="true"
            className="icu-window"
            style={{ width: g.ww, height: g.wh, marginLeft: -g.ww / 2, marginTop: -g.wh / 2, borderRadius: output.round ? "50%" : 8 }}
          />
        </div>
        <div className="icu-zoom">
          <span id={zoomLabelId} className="icu-zoom-label">
            {labels.zoom}
          </span>
          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-labelledby={zoomLabelId}
            aria-valuemin={zoomMin}
            aria-valuemax={ZOOM_MAX}
            aria-valuenow={zoom}
            aria-valuetext={`${zoom.toFixed(2)} times`}
            className="icu-track"
            onPointerDown={(e) => {
              capture(e);
              zDragRef.current = true;
              zoomFromX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (zDragRef.current) zoomFromX(e.clientX);
            }}
            onPointerUp={() => {
              zDragRef.current = false;
            }}
            onPointerCancel={() => {
              zDragRef.current = false;
            }}
            onKeyDown={(e) => {
              if (e.key === "Home" || e.key === "End") {
                e.preventDefault();
                setZoomTo(e.key === "Home" ? zoomMin : ZOOM_MAX);
                return;
              }
              const step = ({ ArrowLeft: -ZOOM_STEP, ArrowDown: -ZOOM_STEP, ArrowRight: ZOOM_STEP, ArrowUp: ZOOM_STEP, PageDown: -0.25, PageUp: 0.25 } as Record<string, number>)[e.key];
              if (step === undefined) return;
              e.preventDefault();
              setZoomTo(zoomRef.current + step);
            }}
          >
            <span aria-hidden="true" className="icu-rail" />
            <span aria-hidden="true" className="icu-thumb" style={{ left: `${zPct}%` }} />
          </div>
        </div>
        <p className="icu-output">
          Output: {out.width}×{out.height}px ({output.shape})
        </p>
        {allowFitWhole ? (
          <p aria-live="polite" className="icu-shape">
            {shapeOff && shapeSaid ? labels.shapeAdvice : null}
          </p>
        ) : null}
        {picked.advice ? (
          <div className="icu-advice">
            <p role="note">{picked.advice}</p>
            <button type="button" className="icu-link" onClick={onReplace}>
              {labels.replace}
            </button>
          </div>
        ) : null}
        <div className="icu-actions">
          <button type="button" className="icu-btn" onClick={onCancel}>
            {labels.cancel}
          </button>
          <button
            type="button"
            className="icu-btn icu-btn--primary"
            onClick={() => onConfirm(choiceFrom(output, facts, g, zoom, pos.x, pos.y, allowFitWhole))}
            disabled={preparing}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {preparing ? labels.saving : labels.save}
          </button>
        </div>
      </div>
    </div>
  );
}

// Every colour is a design token with a fallback (CLAUDE.md fallback discipline). Every control is at least 44 px.
const CSS = `
.icu{display:flex;flex-direction:column;gap:6px;font-family:var(--font-ui, inherit)}
.icu-trigger{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;min-width:44px;width:fit-content;padding:0 16px;border-radius:8px;border:1px dashed var(--card-border, #D1D5DB);background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.icu-trigger:hover{background:var(--neutral-50, #FAFBFC)}
.icu-trigger[data-drag]{border-style:solid;border-color:var(--brand-primary, #3B5998);background:var(--brand-primary-light, rgba(59, 89, 152, 0.15))}
.icu-trigger:disabled{opacity:.6;cursor:not-allowed}
.icu-trigger:focus-visible,.icu-btn:focus-visible,.icu-link:focus-visible,.icu-track:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px}
.icu-guidance{font-size:13px;line-height:1.45;color:var(--muted-foreground, var(--neutral-600, #525B62))}
.icu-file{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.icu-status:empty{display:none}
.icu-error{display:flex;align-items:flex-start;gap:6px;margin:0;font-size:13px;line-height:1.45;color:var(--error, #B91C1C)}
.icu-error svg{flex:none;margin-top:2px}
.icu-backdrop{position:fixed;inset:0;z-index:var(--z-modal, 50);display:flex;align-items:center;justify-content:center;padding:16px;background:var(--image-crop-backdrop, rgba(0, 0, 0, 0.6))}
.icu-dialog{box-sizing:border-box;width:100%;max-width:448px;max-height:92vh;overflow:hidden auto;border-radius:20px;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);box-shadow:var(--shadow-xl, 0 24px 60px rgba(0, 0, 0, 0.3))}
.icu-view{position:relative;overflow:hidden;user-select:none;touch-action:none;cursor:grab;background:var(--neutral-200, #E5E7EB)}
.icu-view:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:-2px}
.icu-img{position:absolute;left:50%;top:50%;max-width:none;pointer-events:none}
.icu-window{position:absolute;left:50%;top:50%;box-sizing:border-box;pointer-events:none;border:1px solid var(--card-background, #FFFFFF);box-shadow:0 0 0 9999px var(--image-crop-scrim, rgba(0, 0, 0, 0.55))}
.icu-zoom{display:flex;align-items:center;gap:16px;padding:10px 24px 4px}
.icu-zoom-label{font-size:14px;color:var(--muted-foreground, var(--neutral-600, #525B62))}
.icu-track{position:relative;flex:1;height:44px;border-radius:6px;cursor:pointer;touch-action:none}
.icu-rail{position:absolute;left:0;right:0;top:19px;height:6px;border-radius:3px;background:var(--neutral-300, #CBD5E1)}
.icu-thumb{position:absolute;top:11px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:var(--brand-primary, #3B5998);box-shadow:var(--shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.3))}
.icu-output{margin:0;padding:0 24px 10px;text-align:center;font-size:12px;color:var(--muted-foreground, var(--neutral-600, #525B62))}
.icu-fill{position:absolute;left:50%;top:50%;box-sizing:border-box;pointer-events:none}
.icu-fill[data-fill="white"]{background:var(--image-crop-jpeg-fill, #FFFFFF)}
.icu-fill[data-fill="transparent"]{background-color:var(--image-crop-checker-light, var(--neutral-50, #FAFBFC));background-image:conic-gradient(var(--image-crop-checker-dark, var(--neutral-100, #D1D5DB)) 25%, transparent 0 50%, var(--image-crop-checker-dark, var(--neutral-100, #D1D5DB)) 0 75%, transparent 0);background-size:16px 16px}
.icu-shape{margin:0;padding:0 24px 10px;text-align:center;font-size:13px;line-height:1.45;color:var(--foreground, #2D3339)}
.icu-shape:empty{display:none}
.icu-advice{display:flex;flex-direction:column;gap:8px;padding:0 24px 12px}
.icu-advice p{margin:0;font-size:13px;line-height:1.45;color:var(--foreground, #2D3339)}
.icu-link{align-self:flex-start;min-height:44px;padding:0;border:0;background:none;font:inherit;font-size:14px;color:var(--brand-primary, #3B5998);text-decoration:underline;cursor:pointer}
.icu-actions{display:flex;gap:14px;padding:0 24px 22px}
.icu-btn{display:inline-flex;flex:1;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 16px;border-radius:12px;border:1px solid var(--card-border, #D1D5DB);background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);font:inherit;font-size:16px;font-weight:500;cursor:pointer}
.icu-btn:hover{background:var(--neutral-50, #FAFBFC)}
.icu-btn--primary{border-color:var(--brand-primary, #3B5998);background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);font-weight:600}
.icu-btn--primary:hover{background:var(--brand-primary, #3B5998);opacity:.92}
.icu-btn:disabled{opacity:.6;cursor:not-allowed}
`;

export { ImageCropUpload };
