/**
 * One send from the bubble. Moved from Rello `src/components/help-beacon/lib/send.ts` @ 57075496 (`beaconPost`):
 * the app now does the POST (its `send`); this keeps what Rello's wrapper did around it: a timeout, an abort, and
 * every way it can fail coming back as a result the composer turns into a sentence (`helpBubbleFailure`).
 *
 * Internal: exported from neither entry.
 */
import type { HelpBubbleDraft, HelpBubbleSendOptions, HelpBubbleSendResult } from "../../lib/help-bubble";

export type SendFn = (draft: HelpBubbleDraft, options: HelpBubbleSendOptions) => Promise<HelpBubbleSendResult>;

/** `ok: true` with the ticket number as the app gave it (`null` when it gave none it could read), or what failed. */
export type RunResult = { ok: true; ticketNumber: string | null } | { ok: false; failure: unknown };

/**
 * Calls `send` once and waits at most `timeoutMs`. `parent` aborts it early (the bubble unmounting). The app's promise
 * may ignore the signal: the race stops waiting for it either way, and its late answer is dropped.
 */
export async function runHelpBubbleSend(send: SendFn, draft: HelpBubbleDraft, timeoutMs: number, parent: AbortSignal): Promise<RunResult> {
  const controller = new AbortController();
  const onParentAbort = () => controller.abort();
  if (parent.aborted) controller.abort();
  else parent.addEventListener("abort", onParentAbort, { once: true });
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const answer = await Promise.race<unknown>([
      Promise.resolve().then(() => send(draft, { signal: controller.signal })),
      new Promise<never>((_, reject) => {
        if (controller.signal.aborted) reject(new Error("help bubble send aborted"));
        controller.signal.addEventListener("abort", () => reject(new Error("help bubble send aborted")), { once: true });
      }),
    ]);
    if (answer && typeof answer === "object" && (answer as { ok?: unknown }).ok === true) {
      const n = (answer as { ticketNumber?: unknown }).ticketNumber;
      return { ok: true, ticketNumber: typeof n === "string" && n.trim() !== "" ? n.trim() : null };
    }
    if (!answer || typeof answer !== "object" || (answer as { ok?: unknown }).ok !== false) {
      console.error("[rello-ui.help-bubble.send] the app's send answered something unreadable", { clientRequestId: draft.clientRequestId });
    }
    return { ok: false, failure: answer };
  } catch (err) {
    console.error("[rello-ui.help-bubble.send] no answer", { clientRequestId: draft.clientRequestId, err });
    return { ok: false, failure: err };
  } finally {
    clearTimeout(timer);
    parent.removeEventListener("abort", onParentAbort);
  }
}
