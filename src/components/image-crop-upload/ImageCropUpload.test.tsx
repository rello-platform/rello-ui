import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ImageCropUpload, type ImageCropUploadProps, type ImageCropUploadResult } from "./ImageCropUpload";
import { canvasNormalise, type ImageCropNormalise } from "./normalise";

/**
 * D-16a (PFP Gateway bucket 1, Platform 2625): the one logo upload window. These tests drive the real component in
 * jsdom. jsdom draws no images, so the canvas and <img> load are stubbed where a test needs a drawn result; every
 * other test injects a normaliser and checks what it was asked for.
 */

/** A PNG header jsdom can read: signature, IHDR (width, height, depth 8, colour type), then IEND. */
function pngBytes(width: number, height: number, colourType = 6): Uint8Array {
  const b = new Uint8Array(45);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  const v = new DataView(b.buffer);
  v.setUint32(8, 13);
  b.set([0x49, 0x48, 0x44, 0x52], 12);
  v.setUint32(16, width);
  v.setUint32(20, height);
  b[24] = 8;
  b[25] = colourType;
  v.setUint32(33, 0);
  b.set([0x49, 0x45, 0x4e, 0x44], 37);
  return b;
}
/** A JPEG header: SOI, then a SOF0 segment carrying height and width. */
function jpegBytes(width: number, height: number): Uint8Array {
  const b = new Uint8Array(32);
  b.set([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08], 0);
  b[7] = height >> 8;
  b[8] = height & 0xff;
  b[9] = width >> 8;
  b[10] = width & 0xff;
  return b;
}
const png = (w = 1000, h = 300, name = "logo.png") => new File([pngBytes(w, h) as BlobPart], name, { type: "image/png" });

const LOGO = { width: 320, height: 80, shape: "horizontal" } as const;
const HS_LOGO = { width: 600, height: 200, shape: "horizontal" } as const;

let created: string[];
let revoked: string[];
let seq: number;

beforeEach(() => {
  created = [];
  revoked = [];
  seq = 0;
  // jsdom has no object URLs: count them so every revoke can be checked against what was made.
  Object.defineProperty(URL, "createObjectURL", {
    configurable: true,
    writable: true,
    value: vi.fn(() => {
      const u = `blob:test/${++seq}`;
      created.push(u);
      return u;
    }),
  });
  Object.defineProperty(URL, "revokeObjectURL", {
    configurable: true,
    writable: true,
    value: vi.fn((u: string) => {
      revoked.push(u);
    }),
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const fakeNormalise = (): ImageCropNormalise & ReturnType<typeof vi.fn> =>
  vi.fn(async (_src, _facts, _choice, output) => new Blob([new Uint8Array([1, 2, 3])], { type: output.type ?? "image/png" })) as never;

function setup(props: Partial<ImageCropUploadProps> = {}) {
  const onConfirm = vi.fn<(r: ImageCropUploadResult) => void>();
  const onCancel = vi.fn();
  const normalise = props.normalise ?? fakeNormalise();
  const utils = render(
    <ImageCropUpload
      output={LOGO}
      labels={{ trigger: "Choose a logo", dialog: "Move and zoom your logo" }}
      onConfirm={onConfirm}
      onCancel={onCancel}
      normalise={normalise}
      {...props}
    />,
  );
  const input = utils.container.querySelector('input[type="file"]') as HTMLInputElement;
  const trigger = screen.getByRole("button", { name: "Choose a logo" });
  // The header read is a real async Blob read: wait until the pick has an outcome (the window, or a refusal).
  const pick = async (file: File) => {
    await act(async () => {
      fireEvent.change(input, { target: { files: [file] } });
    });
    await waitFor(() => expect(screen.queryByRole("dialog") ?? screen.queryByRole("alert")).not.toBeNull());
  };
  return { ...utils, input, trigger, pick, onConfirm, onCancel, normalise };
}

describe("ImageCropUpload — refused before the window opens", () => {
  it("a GIF is refused with a message the buyer can act on; no window, no object URL", async () => {
    const { pick } = setup();
    await pick(new File([new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0, 0]) as BlobPart], "a.gif", { type: "image/gif" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Use a JPEG or PNG image.");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(created).toHaveLength(0);
  });

  it("a type the caller didn't accept is refused in the caller's terms (PNG only)", async () => {
    const { pick } = setup({ accept: ["image/png"] });
    await pick(new File([jpegBytes(800, 400) as BlobPart], "a.jpg", { type: "image/jpeg" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Use a PNG image.");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("a file over the caller's max size is refused before it is read, with the size in the words", async () => {
    const { pick } = setup({ maxBytes: 1024 * 1024 });
    const big = new File([new Uint8Array(1024 * 1024 + 1) as BlobPart], "big.png", { type: "image/png" });
    await pick(big);
    expect(await screen.findByRole("alert")).toHaveTextContent("The image must be 1 MB or smaller.");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(created).toHaveLength(0);
  });

  it("the caller's own refusal words win", async () => {
    const { pick } = setup({ maxBytes: 10, messages: { tooLarge: "The logo must be 1 MB or smaller." } });
    await pick(png());
    expect(await screen.findByRole("alert")).toHaveTextContent("The logo must be 1 MB or smaller.");
  });

  it("a file whose name says PNG but whose bytes are a JPEG is refused (declared type must agree)", async () => {
    const { pick } = setup();
    await pick(new File([jpegBytes(800, 400) as BlobPart], "a.png", { type: "image/png" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("doesn't match its contents");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("ImageCropUpload — the window", () => {
  it("opens as a labelled modal dialog with the output line for the caller's size and shape", async () => {
    const { pick } = setup();
    await pick(png());
    const dialog = screen.getByRole("dialog", { name: "Move and zoom your logo" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveTextContent("Output: 320×80px (horizontal)");
    expect(screen.getByRole("slider", { name: "Zoom" })).toBeInTheDocument();
  });

  it("Home Scout's size shows its own output line", async () => {
    const { pick } = setup({ output: HS_LOGO });
    await pick(png());
    expect(screen.getByRole("dialog")).toHaveTextContent("Output: 600×200px (horizontal)");
  });

  it("focus moves into the window and Tab stays inside it", async () => {
    const { pick } = setup();
    await pick(png());
    const dialog = screen.getByRole("dialog");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    const save = screen.getByRole("button", { name: "Save" });
    save.focus();
    fireEvent.keyDown(save, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(save);
    const first = screen.getByRole("group", { name: /Image position/ });
    first.focus();
    fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(save);
  });

  it("the caller's advice shows in the window with a way to pick another file", async () => {
    const { pick } = setup({ advise: (f) => (f.hasAlpha ? null : "Cropping won't remove the background.") });
    await pick(new File([pngBytes(1000, 300, 2) as BlobPart], "solid.png", { type: "image/png" }));
    expect(screen.getByRole("note")).toHaveTextContent("Cropping won't remove the background.");
    expect(screen.getByRole("button", { name: "Upload a different file" })).toBeInTheDocument();
  });
});

describe("ImageCropUpload — zoom by keyboard changes the crop", () => {
  it("ArrowRight steps the zoom, End goes to the most, and Save hands the normaliser that zoom", async () => {
    const normalise = fakeNormalise();
    const { pick, onConfirm } = setup({ normalise });
    await pick(png());
    const slider = screen.getByRole("slider", { name: "Zoom" });
    expect(slider).toHaveAttribute("aria-valuenow", "1");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider).toHaveAttribute("aria-valuenow", "1.05");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
    });
    expect(normalise).toHaveBeenCalledTimes(1);
    expect(normalise.mock.calls[0][2]).toMatchObject({ zoom: 1.05, aspect: 4 });
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("key repeat: two presses before a re-render take two steps (found driving Storybook in Chrome)", async () => {
    const { pick } = setup();
    await pick(png());
    const slider = screen.getByRole("slider", { name: "Zoom" });
    act(() => {
      slider.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      slider.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(slider).toHaveAttribute("aria-valuenow", "1.1");
  });

  it("End and Home reach the ends of the range", async () => {
    const { pick } = setup();
    await pick(png());
    const slider = screen.getByRole("slider", { name: "Zoom" });
    fireEvent.keyDown(slider, { key: "End" });
    expect(slider).toHaveAttribute("aria-valuenow", "3");
    fireEvent.keyDown(slider, { key: "Home" });
    expect(slider).toHaveAttribute("aria-valuenow", "1");
  });
});

describe("ImageCropUpload — Save returns an image of exactly the configured size", () => {
  function stubCanvas() {
    const drawn: Array<{ width: number; height: number; type: string; quality?: number; draw: number[] }> = [];
    let lastDraw: number[] = [];
    const ctx = {
      fillStyle: "",
      imageSmoothingQuality: "low",
      fillRect: vi.fn(),
      drawImage: vi.fn((...a: unknown[]) => {
        lastDraw = (a.slice(1) as number[]).map(Number);
      }),
    };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => ctx as never);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (this: HTMLCanvasElement, cb: BlobCallback, type?: string, quality?: unknown) {
      drawn.push({ width: this.width, height: this.height, type: type ?? "image/png", quality: quality as number | undefined, draw: lastDraw });
      cb(new Blob([new Uint8Array([9])], { type: type ?? "image/png" }));
    });
    vi.stubGlobal(
      "Image",
      class {
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        removeAttribute() {}
        set src(_v: string) {
          queueMicrotask(() => this.onload?.());
        }
      },
    );
    return { drawn, ctx };
  }

  it.each([
    ["the signature's logo", LOGO, "image/png"],
    ["Home Scout's logo", HS_LOGO, "image/png"],
    ["a square headshot", { width: 400, height: 400, shape: "square", type: "image/jpeg", round: true } as const, "image/jpeg"],
  ])("%s → a canvas and a file of exactly that size and type", async (_name, output, type) => {
    const { drawn } = stubCanvas();
    const { pick, onConfirm } = setup({ output, normalise: canvasNormalise });
    await pick(png(1200, 800));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
    });
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    const r = onConfirm.mock.calls[0][0];
    expect(r.width).toBe(output.width);
    expect(r.height).toBe(output.height);
    expect(r.type).toBe(type);
    expect(r.file).toBeInstanceOf(File);
    expect(r.file.type).toBe(type);
    expect(drawn).toHaveLength(1);
    expect(drawn[0]).toMatchObject({ width: output.width, height: output.height, type });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("a JPEG output gets a white background and quality 0.9; a PNG keeps transparency (no fill)", async () => {
    const { drawn, ctx } = stubCanvas();
    const { pick, onConfirm } = setup({ output: { width: 400, height: 400, shape: "square", type: "image/jpeg" }, normalise: canvasNormalise });
    await pick(png(1200, 800));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
    });
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 400, 400);
    expect(drawn[0].quality).toBe(0.9);
  });
});

describe("ImageCropUpload — Cancel, Escape and focus", () => {
  it("Cancel returns nothing, closes the window, and focus returns to the trigger", async () => {
    const { pick, onConfirm, onCancel, trigger } = setup();
    trigger.focus();
    await pick(png());
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("Escape cancels", async () => {
    const { pick, onConfirm, onCancel, trigger } = setup();
    await pick(png());
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("Escape after the window closed does nothing (the listener is gone)", async () => {
    const { pick, onCancel } = setup();
    await pick(png());
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe("ImageCropUpload — every object URL is revoked", () => {
  it("on Cancel", async () => {
    const { pick } = setup();
    await pick(png());
    expect(created).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(revoked).toEqual(created);
  });

  it("on confirm (Save)", async () => {
    const { pick, onConfirm } = setup();
    await pick(png());
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
    });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(revoked).toEqual(created);
  });

  it("on unmount with the window open", async () => {
    const { pick, unmount } = setup();
    await pick(png());
    expect(created).toHaveLength(1);
    unmount();
    expect(revoked).toEqual(created);
  });

  it("an unmount while Save is preparing aborts it: nothing is returned after the field is gone", async () => {
    let seen: AbortSignal | undefined;
    const normalise = vi.fn(
      (_s: string, _f: unknown, _c: unknown, _o: unknown, signal?: AbortSignal) =>
        new Promise<Blob>((_res, rej) => {
          seen = signal;
          signal?.addEventListener("abort", () => rej(new DOMException("gone", "AbortError")));
        }),
    ) as unknown as ImageCropNormalise;
    const { pick, unmount, onConfirm } = setup({ normalise });
    await pick(png());
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
    });
    unmount();
    expect(seen?.aborted).toBe(true);
    await Promise.resolve();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(revoked).toEqual(created);
  });

  it("picking another file from the window revokes the first file's URL", async () => {
    const { pick } = setup({ advise: () => "Not wide enough." });
    await pick(png());
    fireEvent.click(screen.getByRole("button", { name: "Upload a different file" }));
    expect(revoked).toEqual([created[0]]);
    await pick(png(900, 300, "second.png"));
    expect(created).toHaveLength(2);
  });
});

describe("ImageCropUpload — accessibility floor", () => {
  it("the trigger is described by the caller's guidance words", () => {
    setup({ guidance: <span>Wide works best: about 3 times as wide as it is tall.</span> });
    const trigger = screen.getByRole("button", { name: "Choose a logo" });
    const id = trigger.getAttribute("aria-describedby") ?? "";
    expect(id.split(" ").map((i) => document.getElementById(i)?.textContent ?? "").join(" ")).toContain("Wide works best");
  });

  it("a failed preparation closes the window, revokes, and says so in words", async () => {
    const normalise = vi.fn(async () => {
      throw new Error("This browser can't prepare the image. Try another browser.");
    }) as unknown as ImageCropNormalise;
    const { pick, onConfirm } = setup({ normalise });
    await pick(png());
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("This browser can't prepare the image.");
    expect(revoked).toEqual(created);
  });

  it("disabled: the trigger can't open the picker", () => {
    setup({ disabled: true });
    expect(screen.getByRole("button", { name: "Choose a logo" })).toBeDisabled();
  });
});

/**
 * 2686 (A5-1243-1): `allowFitWhole` (opt-in) lets a logo that isn't the space's shape be saved whole. Left out, the
 * window behaves exactly as before (floor 1.00, cover, same start).
 */
const slider = () => screen.getByRole("slider", { name: "Zoom" });
const num = (el: HTMLElement, attr: string) => Number(el.getAttribute(attr));
const SHAPE_LINE = "This image is a different shape from the space. Zooming out keeps all of it.";

/**
 * A pixel canvas for jsdom: every canvas starts fully transparent (RGBA 0,0,0,0), fillRect paints its fillStyle, and
 * drawImage paints the destination rectangle opaque in IMAGE_RGB (jsdom draws no real images). toBlob encodes like a
 * browser: PNG keeps alpha; JPEG has none, so a pixel is composited onto black (a transparent one turns black).
 */
const IMAGE_RGB = [10, 120, 200] as const;
function pixelCanvas() {
  const saved: Array<{ type: string; width: number; height: number; px: (x: number, y: number) => number[]; fills: string[]; draws: number[][] }> = [];
  const state = new WeakMap<HTMLCanvasElement, { buf: Uint8ClampedArray; fills: string[]; draws: number[][] }>();
  const of = (c: HTMLCanvasElement) => {
    let s = state.get(c);
    if (!s || s.buf.length !== c.width * c.height * 4) {
      s = { buf: new Uint8ClampedArray(c.width * c.height * 4), fills: [], draws: [] };
      state.set(c, s);
    }
    return s;
  };
  const paint = (c: HTMLCanvasElement, x: number, y: number, w: number, h: number, rgba: number[]) => {
    const s = of(c);
    for (let py = 0; py < c.height; py++) {
      for (let px = 0; px < c.width; px++) {
        // A pixel is painted when its centre falls inside the rectangle (how a browser rasterises without smoothing).
        if (px + 0.5 >= x && px + 0.5 < x + w && py + 0.5 >= y && py + 0.5 < y + h) s.buf.set(rgba, (py * c.width + px) * 4);
      }
    }
  };
  const hex = (v: string) => {
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(v.trim());
    return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16), 255] : [0, 0, 0, 255];
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement) {
    const canvas = this;
    const ctx = {
      fillStyle: "#000000",
      imageSmoothingQuality: "low",
      fillRect: (x: number, y: number, w: number, h: number) => {
        of(canvas).fills.push(String(ctx.fillStyle));
        paint(canvas, x, y, w, h, hex(String(ctx.fillStyle)));
      },
      drawImage: (...a: unknown[]) => {
        const n = (a.slice(1) as number[]).map(Number);
        of(canvas).draws.push(n);
        const [dx, dy, dw, dh] = n.length === 8 ? n.slice(4) : [n[0], n[1], n[2] ?? canvas.width, n[3] ?? canvas.height];
        paint(canvas, dx, dy, dw, dh, [...IMAGE_RGB, 255]);
      },
    };
    return ctx as never;
  });
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (this: HTMLCanvasElement, cb: BlobCallback, type?: string) {
    const t = type ?? "image/png";
    const s = of(this);
    const w = this.width;
    const buf = s.buf.slice();
    saved.push({
      type: t,
      width: this.width,
      height: this.height,
      fills: s.fills.slice(),
      draws: s.draws.slice(),
      px: (x, y) => {
        const i = (y * w + x) * 4;
        const [r, g, b, a] = [buf[i], buf[i + 1], buf[i + 2], buf[i + 3]];
        // JPEG: no alpha channel; composite onto black, report opaque.
        return t === "image/jpeg" ? [Math.round((r * a) / 255), Math.round((g * a) / 255), Math.round((b * a) / 255), 255] : [r, g, b, a];
      },
    });
    cb(new Blob([new Uint8Array([9])], { type: t }));
  });
  vi.stubGlobal(
    "Image",
    class {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      removeAttribute() {}
      set src(_v: string) {
        queueMicrotask(() => this.onload?.());
      }
    },
  );
  return { saved };
}

async function save() {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
  });
}

describe("2686 allowFitWhole — left out, the window is exactly today's", () => {
  it("a square logo into Home Scout's 3:1 space: floor 1.00, starts at 1.00, Home and ArrowLeft stay at 1.00, Save asks for 1.00; no shape line, no fill", async () => {
    const normalise = fakeNormalise();
    const { pick, container } = setup({ output: HS_LOGO, normalise });
    await pick(png(1000, 1000));
    expect(slider()).toHaveAttribute("aria-valuemin", "1");
    expect(slider()).toHaveAttribute("aria-valuenow", "1");
    fireEvent.keyDown(slider(), { key: "Home" });
    fireEvent.keyDown(slider(), { key: "ArrowLeft" });
    fireEvent.keyDown(slider(), { key: "PageDown" });
    expect(slider()).toHaveAttribute("aria-valuenow", "1");
    expect(screen.queryByText(SHAPE_LINE)).toBeNull();
    expect(container.ownerDocument.querySelector(".icu-fill")).toBeNull();
    await save();
    expect(normalise.mock.calls[0][2]).toMatchObject({ zoom: 1, aspect: 3, centerX: 0.5, centerY: 0.5 });
  });
});

describe("2686 allowFitWhole — a logo of any shape can be saved whole", () => {
  it("square logo → 3:1: the slider's floor and start are the fit-whole zoom (1/3), and Save draws ALL of it, centred", async () => {
    const { saved } = pixelCanvas();
    const { pick, onConfirm } = setup({ output: HS_LOGO, allowFitWhole: true, normalise: canvasNormalise });
    await pick(png(1000, 1000));
    expect(num(slider(), "aria-valuemin")).toBeCloseTo(1 / 3, 6);
    expect(num(slider(), "aria-valuenow")).toBeCloseTo(1 / 3, 6);
    expect(slider()).toHaveAttribute("aria-valuetext", "0.33 times");
    await save();
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    expect(saved).toHaveLength(1);
    const [sx, sy, sw, sh, dx, dy, dw, dh] = saved[0].draws[0];
    expect([sx, sy, sw, sh].map((v) => Math.round(v))).toEqual([0, 0, 1000, 1000]);
    expect([dx, dy, dw, dh].map((v) => Math.round(v))).toEqual([200, 0, 200, 200]);
    expect(onConfirm.mock.calls[0][0]).toMatchObject({ width: 600, height: 200, type: "image/png" });
  });

  it("8:1 logo → 3:1: starts at 3/8 and Save draws its whole width, 600 × 75", async () => {
    const { saved } = pixelCanvas();
    const { pick, onConfirm } = setup({ output: HS_LOGO, allowFitWhole: true, normalise: canvasNormalise });
    await pick(png(1600, 200));
    expect(num(slider(), "aria-valuenow")).toBeCloseTo(3 / 8, 6);
    await save();
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    const [sx, sy, sw, sh, dx, dy, dw, dh] = saved[0].draws[0].map((v) => Math.round(v * 10) / 10);
    expect([sx, sy, sw, sh]).toEqual([0, 0, 1600, 200]);
    expect([dx, dy, dw, dh]).toEqual([0, 62.5, 600, 75]);
  });

  it("same shape as the space: the floor stays 1.00", async () => {
    const { pick } = setup({ output: HS_LOGO, allowFitWhole: true });
    await pick(png(900, 300));
    expect(slider()).toHaveAttribute("aria-valuemin", "1");
    expect(slider()).toHaveAttribute("aria-valuenow", "1");
  });

  it("zooming in from the floor and back: Home returns to the fit-whole zoom, never below", async () => {
    const { pick } = setup({ output: HS_LOGO, allowFitWhole: true });
    await pick(png(1000, 1000));
    fireEvent.keyDown(slider(), { key: "ArrowRight" });
    expect(slider()).toHaveAttribute("aria-valuenow", "0.38");
    fireEvent.keyDown(slider(), { key: "End" });
    expect(slider()).toHaveAttribute("aria-valuenow", "3");
    fireEvent.keyDown(slider(), { key: "Home" });
    expect(num(slider(), "aria-valuenow")).toBeCloseTo(1 / 3, 6);
    fireEvent.keyDown(slider(), { key: "PageDown" });
    expect(num(slider(), "aria-valuenow")).toBeCloseTo(1 / 3, 6);
  });

  it("a floor that rounds UP to a hundredth (8:1 → 3/8 = 0.375) stays reachable: Home, ArrowLeft and PageDown land on exactly 3/8 (found in real Chrome)", async () => {
    const normalise = fakeNormalise();
    const { pick } = setup({ output: HS_LOGO, allowFitWhole: true, normalise });
    await pick(png(1600, 200));
    fireEvent.keyDown(slider(), { key: "ArrowRight" });
    expect(slider()).toHaveAttribute("aria-valuenow", "0.43");
    fireEvent.keyDown(slider(), { key: "Home" });
    expect(num(slider(), "aria-valuenow")).toBe(3 / 8);
    fireEvent.keyDown(slider(), { key: "ArrowRight" });
    fireEvent.keyDown(slider(), { key: "ArrowLeft" });
    // 0.43 − 0.05: a real step above the floor.
    expect(slider()).toHaveAttribute("aria-valuenow", "0.38");
    fireEvent.keyDown(slider(), { key: "ArrowLeft" });
    expect(num(slider(), "aria-valuenow")).toBe(3 / 8);
    fireEvent.keyDown(slider(), { key: "PageDown" });
    expect(num(slider(), "aria-valuenow")).toBe(3 / 8);
    await save();
    expect(normalise.mock.calls[0][2].zoom).toBe(3 / 8);
  });

  it("at the floor the image moves side to side inside the window (arrow keys), and Save follows it", async () => {
    const normalise = fakeNormalise();
    const { pick } = setup({ output: HS_LOGO, allowFitWhole: true, normalise });
    await pick(png(1000, 1000));
    const view = screen.getByRole("group", { name: /Image position/ });
    for (let i = 0; i < 100; i++) fireEvent.keyDown(view, { key: "ArrowRight" });
    await save();
    // The window centre is left of the image: the image sits at the window's right edge.
    expect(normalise.mock.calls[0][2].centerX).toBeLessThan(0);
  });
});

describe("2686 allowFitWhole — the empty area is transparent in a PNG and white in a JPEG (pixels)", () => {
  it("PNG: the corners left empty are alpha 0, the image's own pixels are opaque, and nothing is filled", async () => {
    const { saved } = pixelCanvas();
    const { pick, onConfirm } = setup({ output: HS_LOGO, allowFitWhole: true, normalise: canvasNormalise });
    await pick(png(1000, 1000));
    await save();
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    const f = saved[0];
    expect(f.type).toBe("image/png");
    expect(f.fills).toEqual([]);
    for (const [x, y] of [[0, 0], [599, 0], [0, 199], [599, 199], [199, 100], [400, 100]]) expect(f.px(x, y)[3]).toBe(0);
    expect(f.px(300, 100)).toEqual([...IMAGE_RGB, 255]);
    expect(f.px(200, 0)).toEqual([...IMAGE_RGB, 255]);
    expect(f.px(399, 199)).toEqual([...IMAGE_RGB, 255]);
  });

  it("JPEG: the empty area is white (#FFFFFF painted first), the image's own pixels are the image", async () => {
    const { saved } = pixelCanvas();
    const { pick, onConfirm } = setup({ output: { ...HS_LOGO, type: "image/jpeg" }, allowFitWhole: true, normalise: canvasNormalise });
    await pick(png(1000, 1000));
    await save();
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    const f = saved[0];
    expect(f.type).toBe("image/jpeg");
    expect(f.fills).toEqual(["#FFFFFF"]);
    for (const [x, y] of [[0, 0], [599, 0], [0, 199], [599, 199]]) expect(f.px(x, y)).toEqual([255, 255, 255, 255]);
    expect(f.px(300, 100)).toEqual([...IMAGE_RGB, 255]);
  });

  it("GD-4087: today's cover crop too — a PNG output fills nothing, a JPEG output fills #FFFFFF over the whole canvas", async () => {
    const { saved } = pixelCanvas();
    const a = setup({ output: LOGO, normalise: canvasNormalise });
    await a.pick(png(1200, 800));
    await save();
    await waitFor(() => expect(a.onConfirm).toHaveBeenCalledTimes(1));
    expect(saved[0].fills).toEqual([]);
    cleanup();
    const b = setup({ output: { width: 400, height: 400, shape: "square", type: "image/jpeg" }, normalise: canvasNormalise });
    await b.pick(png(1200, 800));
    await save();
    await waitFor(() => expect(b.onConfirm).toHaveBeenCalledTimes(1));
    expect(saved[1].fills).toEqual(["#FFFFFF"]);
    expect(saved[1].px(0, 0)).toEqual([...IMAGE_RGB, 255]);
  });
});

describe("2686 allowFitWhole — the preview shows the empty area as the file will have it", () => {
  it("PNG: a checkerboard fill behind the image inside the window; JPEG: white", async () => {
    const a = setup({ output: HS_LOGO, allowFitWhole: true });
    await a.pick(png(1000, 1000));
    const fill = document.querySelector(".icu-fill") as HTMLElement;
    expect(fill).not.toBeNull();
    expect(fill).toHaveAttribute("data-fill", "transparent");
    // Behind the image: the fill comes before the <img> in the crop area.
    expect(fill.compareDocumentPosition(document.querySelector(".icu-img") as Element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    cleanup();
    const b = setup({ output: { ...HS_LOGO, type: "image/jpeg" }, allowFitWhole: true });
    await b.pick(png(1000, 1000));
    expect(document.querySelector(".icu-fill")).toHaveAttribute("data-fill", "white");
    const css = document.querySelector(".icu style, style")?.textContent ?? "";
    expect(css).toMatch(/\.icu-fill\[data-fill="white"\]\{[^}]*var\(--image-crop-jpeg-fill, #FFFFFF\)/);
    expect(css).toMatch(/\.icu-fill\[data-fill="transparent"\]\{[^}]*var\(--image-crop-checker-dark, var\(--neutral-100, #D1D5DB\)\)/);
  });
});

describe("2686 allowFitWhole — the shape line advises, never holds", () => {
  it.each([
    ["square into 3:1 (×3) → shown", 1000, 1000, true],
    ["3.8:1 into 3:1 (×1.27) → shown", 760, 200, true],
    ["3.75:1 into 3:1 (×1.25 exactly) → not shown", 750, 200, false],
    ["2.4:1 into 3:1 (×1.25 exactly, the other way) → not shown", 720, 300, false],
    ["2.3:1 into 3:1 (×1.30) → shown", 690, 300, true],
    ["3:1 into 3:1 → not shown", 900, 300, false],
  ])("%s", async (_name, w, h, shown) => {
    const { pick, onConfirm } = setup({ output: HS_LOGO, allowFitWhole: true });
    await pick(png(w, h));
    const line = screen.queryByText(SHAPE_LINE);
    if (shown) {
      expect(line).not.toBeNull();
      expect(line?.closest('[aria-live="polite"]')).not.toBeNull();
    } else {
      expect(line).toBeNull();
    }
    // Advice only: Save is never disabled and still saves.
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
    await save();
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("without allowFitWhole the line never shows, whatever the shape", async () => {
    const { pick } = setup({ output: HS_LOGO });
    await pick(png(1000, 1000));
    expect(screen.queryByText(SHAPE_LINE)).toBeNull();
  });

  it("the caller's own words win (labels.shapeAdvice)", async () => {
    const { pick } = setup({ output: HS_LOGO, allowFitWhole: true, labels: { trigger: "Choose a logo", shapeAdvice: "Your logo isn't 3 to 1. Zoom out to keep it all." } });
    await pick(png(1000, 1000));
    expect(screen.getByText("Your logo isn't 3 to 1. Zoom out to keep it all.")).toBeInTheDocument();
    expect(screen.queryByText(SHAPE_LINE)).toBeNull();
  });
});

/**
 * 2688 (GD-4134), the auditor's two reproductions through the real save (canvasNormalise): with allowFitWhole, an
 * output beyond 1:4–8:1 of the image's own shape saves the WHOLE source, every edge column and row.
 */
function sourceCoverage(draw: number[], outW: number, outH: number) {
  const [sx, sy, sw, sh, dx, dy, dw, dh] = draw;
  const cols = new Set<number>();
  const rows = new Set<number>();
  // Map each output pixel centre inside the destination back to the source pixel it samples.
  for (let px = 0; px < outW; px++) if (px + 0.5 >= dx && px + 0.5 < dx + dw) cols.add(Math.floor(sx + ((px + 0.5 - dx) * sw) / dw));
  for (let py = 0; py < outH; py++) if (py + 0.5 >= dy && py + 0.5 < dy + dh) rows.add(Math.floor(sy + ((py + 0.5 - dy) * sh) / dh));
  return { cols, rows };
}

describe("2688 allowFitWhole — outputs beyond 1:4–8:1 save the whole source (real save)", () => {
  it.each([
    ["1600 × 100 source → 1600 × 100 output", 1600, 100],
    ["100 × 800 source → 100 × 800 output", 100, 800],
  ])("%s: drawImage's source is the whole image and every source column and row reaches the file", async (_name, w, h) => {
    const { saved } = pixelCanvas();
    const { pick, onConfirm } = setup({ output: { width: w, height: h, shape: "strip", type: "image/png" }, allowFitWhole: true, normalise: canvasNormalise });
    await pick(png(w, h));
    expect(slider()).toHaveAttribute("aria-valuemin", "1");
    await save();
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    const draw = saved[0].draws[0];
    expect(draw.slice(0, 4).map((v) => Math.round(v * 1000) / 1000)).toEqual([0, 0, w, h]);
    const { cols, rows } = sourceCoverage(draw, w, h);
    expect(cols.size).toBe(w);
    expect(rows.size).toBe(h);
    expect(cols.has(0) && cols.has(w - 1) && rows.has(0) && rows.has(h - 1)).toBe(true);
  });

  it("without allowFitWhole the same 1600 × 100 output keeps v2.54.0's crop (the default path is untouched)", async () => {
    const { saved } = pixelCanvas();
    const { pick, onConfirm } = setup({ output: { width: 1600, height: 100, shape: "strip", type: "image/png" }, normalise: canvasNormalise });
    await pick(png(1600, 100));
    await save();
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    expect(saved[0].draws[0].slice(0, 4)).toEqual([400, 0, 800, 100]);
  });
});
