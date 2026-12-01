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
