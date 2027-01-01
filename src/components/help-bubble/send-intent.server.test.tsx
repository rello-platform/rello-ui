/**
 * v3.6.0 (HELP PAGES R-234 point 2): the saved draft and a server render. A server has no `window`: nothing is read, nothing
 * is kept for the next request, and nothing is logged; the words come back in the browser.
 */
import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HelpBubble, type HelpBubbleProps } from "./HelpBubble";
import { forgetSendIntentMemory, readSendDraft, seedSendIntent, sendIntentKey } from "./send-intent";

const bubble = (p: Partial<HelpBubbleProps> = {}) => <HelpBubble appSlug="app" userId="u1" send={vi.fn()} {...p} />;
const onServer = <T,>(work: () => T): T => {
  vi.stubGlobal("window", undefined);
  try {
    return work();
  } finally {
    vi.unstubAllGlobals();
  }
};
let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  window.localStorage.clear();
  forgetSendIntentMemory();
  warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("the saved draft in a server render", () => {
  it("is not read, and nothing is logged", () => {
    onServer(() => renderToString(bubble()));
    expect(warn).not.toHaveBeenCalled();
  });

  it.each([["a known user", "u1"], ["a user who isn't known", null]])("the app's own draft for %s is not kept for the next request", (_n, userId) => {
    onServer(() => {
      renderToString(bubble({ userId, initialDraft: { text: "One person's words" } }));
      seedSendIntent("app", userId, { text: "One person's words" });
      expect(readSendDraft("app", userId)).toBeNull();
    });
    expect(readSendDraft("app", userId)).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  it("server HTML, hydrated in the browser: the words typed before the reload are there", async () => {
    window.localStorage.setItem(sendIntentKey("app", "u1"), JSON.stringify({ draft: { text: "Typed before the reload" }, intent: null }));
    const box = document.createElement("div");
    box.innerHTML = onServer(() => renderToString(bubble()));
    document.body.appendChild(box);
    const complaints: unknown[] = [];
    const root = await act(async () => hydrateRoot(box, bubble(), { onRecoverableError: (e) => complaints.push(e) }));
    fireEvent.click(screen.getByRole("button", { name: /^Open help and support/ }));
    expect(screen.getByRole("textbox", { name: "Your message" })).toHaveValue("Typed before the reload");
    expect(complaints).toEqual([]);
    act(() => root.unmount());
  });

  it("a browser whose storage fails still says so", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(readSendDraft("app", "u1")).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("the saved draft couldn't be read"), expect.anything());
  });
});
