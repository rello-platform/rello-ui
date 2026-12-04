/**
 * The composer's id for one message. Moved from Rello `src/components/help-beacon/lib/send-intent.ts` @ 57075496
 * (Support System U4, spec §D2 step 1, CHAT); the storage key is now namespaced by app as well as user.
 *
 * It is kept in localStorage, per app and per user, until the app answers, with the words it stands for. So a double
 * tap, a retry, or a re-send after the tab was closed carries the same id and makes one message. Different words, or a
 * screenshot added or swapped, are a different message and get a new id: a replayed answer must never stand in for
 * something that wasn't sent.
 *
 * When storage is unavailable (private window, blocked site data), or the user isn't known yet, the id is held in
 * memory for this page only: a draft is never stored where another person on this browser could be shown it.
 *
 * Internal: exported from neither entry.
 */
export interface SendDraft {
  text: string;
  category?: string;
  /** Identifies the chosen screenshot file; absent when there is none. */
  screenshot?: string;
}

interface Stored {
  id: string;
  draft: SendDraft;
}

const PREFIX = "rello-ui.help-bubble.send.";
const memory = new Map<string, Stored>();

const part = (v: string | null | undefined): string | null =>
  typeof v === "string" && v.trim() !== "" ? encodeURIComponent(v.trim()) : null;

/** `rello-ui.help-bubble.send.<app>.<user>.new`; `<user>` is `anon` (memory only) when the user isn't known. */
export function sendIntentKey(appSlug: string, userId: string | null): string {
  return `${PREFIX}${part(appSlug) ?? "app"}.${part(userId) ?? "anon"}.new`;
}

const persists = (userId: string | null) => part(userId) !== null;

function read(key: string, userId: string | null): Stored | null {
  const held = memory.get(key);
  if (held) return held;
  if (!persists(userId)) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<Stored> | null;
    return typeof value?.id === "string" && typeof value.draft?.text === "string" ? (value as Stored) : null;
  } catch (err) {
    console.warn("[rello-ui.help-bubble.send-intent] the saved draft couldn't be read", { key, err });
    return null;
  }
}

function write(key: string, userId: string | null, value: Stored): void {
  memory.set(key, value);
  if (!persists(userId)) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("[rello-ui.help-bubble.send-intent] the draft couldn't be saved in this browser", { key, err });
  }
}

/** Same words, same choices, and no screenshot that the first try didn't have. Removing a screenshot keeps the id. */
const sameMessage = (a: SendDraft, b: SendDraft) =>
  a.text === b.text && a.category === b.category && (b.screenshot === undefined || b.screenshot === a.screenshot);

function newId(): string {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  // RFC 4122 v4 from getRandomValues (older Safari has crypto without randomUUID).
  const b = new Uint8Array(16);
  if (c && typeof c.getRandomValues === "function") c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function sendIntentId(appSlug: string, userId: string | null, draft: SendDraft): string {
  const key = sendIntentKey(appSlug, userId);
  const held = read(key, userId);
  if (held && sameMessage(held.draft, draft)) return held.id;
  const id = newId();
  write(key, userId, { id, draft });
  return id;
}

/** The words of a send the app never answered, to put back in the composer. */
export function readSendDraft(appSlug: string, userId: string | null): SendDraft | null {
  return read(sendIntentKey(appSlug, userId), userId)?.draft ?? null;
}

export function clearSendIntent(appSlug: string, userId: string | null): void {
  const key = sendIntentKey(appSlug, userId);
  memory.delete(key);
  if (!persists(userId)) return;
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.warn("[rello-ui.help-bubble.send-intent] the saved draft couldn't be cleared", { key, err });
  }
}

/** Test seam: forget what this page holds in memory, as a closed tab would. */
export function forgetSendIntentMemory(): void {
  memory.clear();
}
