/**
 * The new message's optional screenshot. Moved from Rello `src/components/help-beacon/ticket/useScreenshot.ts`
 * @ 57075496 (Support System U4, spec §D13); Rello's sign-and-PUT is now the app's `uploadScreenshot` function.
 *
 * One object URL exists at a time, for the preview, and it is revoked when the file is replaced, removed (cancel),
 * sent (confirm) and when the bubble unmounts. A file is uploaded once, however many times the send is retried.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  helpBubbleScreenshotProblem,
  type HelpBubbleCopy,
  type HelpBubbleScreenshotResult,
  type HelpBubbleSendOptions,
} from "../../lib/help-bubble";

export type ScreenshotUpload = { ok: true; key: string | null } | { ok: false; error: string };

export type UploadScreenshotFn = (file: File, options: HelpBubbleSendOptions) => Promise<HelpBubbleScreenshotResult>;

export interface ScreenshotState {
  file: File | null;
  previewUrl: string | null;
  problem: string | null;
  /** For the send intent: which file this is. */
  signature: string | undefined;
  choose: (next: File) => void;
  clear: () => void;
  upload: () => Promise<ScreenshotUpload>;
}

export function useScreenshot(uploadFn: UploadScreenshotFn | undefined, copy: HelpBubbleCopy, timeoutMs: number): ScreenshotState {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);
  const uploadedRef = useRef<{ file: File; key: string } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const uploadFnRef = useRef(uploadFn);
  uploadFnRef.current = uploadFn;

  const release = useCallback(() => {
    if (urlRef.current) {
      try {
        URL.revokeObjectURL(urlRef.current);
      } catch (err) {
        console.error("[rello-ui.help-bubble.screenshot] couldn't release the preview", err);
      }
      urlRef.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      release();
    },
    [release],
  );

  const choose = useCallback(
    (next: File) => {
      release();
      uploadedRef.current = null;
      const refusal = helpBubbleScreenshotProblem(next.type, next.size, copy);
      setProblem(refusal);
      if (refusal) {
        setFile(null);
        setPreviewUrl(null);
        return;
      }
      try {
        urlRef.current = URL.createObjectURL(next);
      } catch (err) {
        console.error("[rello-ui.help-bubble.screenshot] couldn't preview the file", err);
        urlRef.current = null;
      }
      setFile(next);
      setPreviewUrl(urlRef.current);
    },
    [release, copy],
  );

  const clear = useCallback(() => {
    abortRef.current?.abort();
    release();
    uploadedRef.current = null;
    setFile(null);
    setPreviewUrl(null);
    setProblem(null);
  }, [release]);

  const upload = useCallback(async (): Promise<ScreenshotUpload> => {
    const fn = uploadFnRef.current;
    if (!file || !fn) return { ok: true, key: null };
    if (uploadedRef.current?.file === file) return { ok: true, key: uploadedRef.current.key };
    const controller = new AbortController();
    abortRef.current = controller;
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const result = await Promise.race([
        Promise.resolve().then(() => fn(file, { signal: controller.signal })),
        new Promise<never>((_, reject) => {
          controller.signal.addEventListener("abort", () => reject(new Error("screenshot upload aborted")), { once: true });
        }),
      ]);
      if (result && typeof result === "object" && result.ok === true && typeof result.key === "string" && result.key !== "") {
        uploadedRef.current = { file, key: result.key };
        return { ok: true, key: result.key };
      }
      const error = result && typeof result === "object" && result.ok === false ? result.error : null;
      return { ok: false, error: typeof error === "string" && error.trim() !== "" ? error.trim() : copy.screenshotFailed };
    } catch (err) {
      console.error("[rello-ui.help-bubble.screenshot] the upload failed", { name: file.name, err });
      return { ok: false, error: copy.screenshotFailed };
    } finally {
      clearTimeout(timer);
      if (abortRef.current === controller) abortRef.current = null;
    }
  }, [file, copy, timeoutMs]);

  const signature = file ? `${file.name}:${file.size}:${file.lastModified}` : undefined;

  return { file, previewUrl, problem, signature, choose, clear, upload };
}
