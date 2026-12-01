import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import * as root from "./index";
import * as client from "./client";

/**
 * Two-entry split (CLAUDE.md § Two-entry split): <ImageCropUpload> is a React component that touches the DOM (canvas,
 * object URLs), so it reaches consumers only through `@rello-platform/ui/client`. Its helpers stay internal: the root
 * entry (server-safe) carries nothing of it, and importing the root entry does not pull it in.
 */
describe("ImageCropUpload entry split", () => {
  it("is exported from the client entry", () => {
    expect((client as Record<string, unknown>).ImageCropUpload).toBeDefined();
  });

  it("is NOT exported from the root entry", () => {
    expect("ImageCropUpload" in root).toBe(false);
  });

  it("the root entry's source never imports it (so a server file importing the root can't pull it in)", () => {
    const src = readFileSync(resolve(process.cwd(), "src/index.ts"), "utf8");
    expect(src).not.toMatch(/image-crop-upload/);
    expect(src).not.toMatch(/from ["']\.\/components["']/);
  });

  it("its internal helpers are exported from neither entry", () => {
    for (const name of ["canvasNormalise", "cropRect", "destRect", "cropGeometry", "clampOffset", "choiceFrom", "readImageCropFacts"]) {
      expect(name in root).toBe(false);
      expect(name in client).toBe(false);
    }
  });
});
