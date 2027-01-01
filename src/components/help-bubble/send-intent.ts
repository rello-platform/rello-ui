/**
 * The composer's id for one message. Moved from Rello `src/components/help-beacon/lib/send-intent.ts` @ 57075496
 * (Support System U4, spec §D2 step 1, CHAT); the storage key is now namespaced by app as well as user.
 *
 * It is kept in localStorage, per app and per user, until the app answers, with the words it stands for. So a double
 * tap, a retry, or a re-send after the tab was closed carries the same id and makes one message. Different words, or a
 * screenshot added or swapped, are a different message and get a new id: a replayed answer must never stand in for
 * something that wasn't sent.
 *
 * The words in the composer are kept under the same key as they are typed (PFP GATEWAY 1703, AUDIT 111 A-7876), apart
 * from the id: a reload brings back what is in the box now, while the id stays bound to the words it was made for.
 * Changed words get a new id at the next send; unchanged words after a failure keep theirs.
 *
 * When storage is unavailable (private window, blocked site data), or the user isn't known yet, everything is held in
 * memory for this page only: a draft is never stored where another person on this browser could be shown it.
 *
 * On a server (no `window`) nothing is read and nothing is kept: its memory outlives the request, and the next one may be
 * somebody else's (v3.6.0).
 *
 * Internal: exported from neither entry.
 */
export interface SendDraft {
  text: string;
  category?: string;
  /** Identifies the chosen screenshot file; absent when there is none. */
  screenshot?: string;
}

/** A send the app never answered: its id, and the words it was made for. */
interface Intent {
  id: string;
  draft: SendDraft;
}

interface Stored {
  /** The words in the composer now (no screenshot: a file can't come back after a reload). */
  draft: SendDraft;
  intent: Intent | null;
}

const PREFIX = "rello-ui.help-bubble.send.";
const memory = new Map<string, Stored>();

const part = (v: string | null | undefined): string | null =>
  typeof v === "string" && v.trim() !== "" ? encodeURIComponent(v.trim()) : null;

/** `rello-ui.help-bubble.send.<app>.<user>.new`; `<user>` is `anon` (memory only) when the user isn't known. */
export function sendIntentKey(appSlug: string, userId: string | null): string {
  return `${PREFIX}${part(appSlug) ?? "app"}.${part(userId) ?? "anon"}.new`;
}

const onServer = () => typeof window === "undefined";
const persists = (userId: string | null) => part(userId) !== null;

function read(key: string, userId: string | null): Stored | null {
  if (onServer()) return null;
  const held = memory.get(key);
  if (held) return held;
  if (!persists(userId)) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return parseStored(JSON.parse(raw));
  } catch (err) {
    console.warn("[rello-ui.help-bubble.send-intent] the saved draft couldn't be read", { key, err });
    return null;
  }
}

const isDraft = (v: unknown): v is SendDraft =>
  typeof v === "object" && v !== null && typeof (v as SendDraft).text === "string";

/** The stored value, or null if it isn't one. Also reads the first shape (`{ id, draft }`, the sent words). */
function parseStored(value: unknown): Stored | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as { id?: unknown; draft?: unknown; intent?: unknown };
  if (!isDraft(v.draft)) return null;
  if (typeof v.id === "string") return { draft: v.draft, intent: { id: v.id, draft: v.draft } };
  const i = v.intent as { id?: unknown; draft?: unknown } | null | undefined;
  const intent = i && typeof i.id === "string" && isDraft(i.draft) ? { id: i.id, draft: i.draft } : null;
  return { draft: v.draft, intent };
}

function remove(key: string, userId: string | null): void {
  memory.delete(key);
  if (!persists(userId)) return;
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.warn("[rello-ui.help-bubble.send-intent] the saved draft couldn't be cleared", { key, err });
  }
}

/** Nothing worth keeping (no words and no unanswered send) is removed rather than written. */
function write(key: string, userId: string | null, value: Stored): void {
  if (onServer()) return;
  if (value.draft.text.trim() === "" && value.intent === null) {
    remove(key, userId);
    return;
  }
  memory.set(key, value);
  if (!persists(userId)) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("[rello-ui.help-bubble.send-intent] the draft couldn't be saved in this browser", { key, err });
  }
}

const wordsOnly = (d: SendDraft): SendDraft => (d.category === undefined ? { text: d.text } : { text: d.text, category: d.category });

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

/** The id for a send of `draft`: the unanswered one's when the words are the same, otherwise a new one. */
export function sendIntentId(appSlug: string, userId: string | null, draft: SendDraft): string {
  const key = sendIntentKey(appSlug, userId);
  const held = read(key, userId);
  if (held?.intent && sameMessage(held.intent.draft, draft)) {
    write(key, userId, { draft: wordsOnly(draft), intent: held.intent });
    return held.intent.id;
  }
  const id = newId();
  write(key, userId, { draft: wordsOnly(draft), intent: { id, draft } });
  return id;
}

/** Save the words in the composer now. The unanswered send's id, if any, is kept with the words it was made for. */
export function saveSendDraft(appSlug: string, userId: string | null, draft: SendDraft): void {
  const key = sendIntentKey(appSlug, userId);
  write(key, userId, { draft: wordsOnly(draft), intent: read(key, userId)?.intent ?? null });
}

/** The words to put back in the composer: the last ones typed (or sent and never answered). */
export function readSendDraft(appSlug: string, userId: string | null): SendDraft | null {
  return read(sendIntentKey(appSlug, userId), userId)?.draft ?? null;
}

/**
 * The app answered `sent`. Its id is done. When the composer still holds the same words (`current`), everything goes;
 * newer words typed while it waited stay saved, with no id (sending them is a new message). Returns true when the
 * words were cleared.
 */
export function settleSendIntent(appSlug: string, userId: string | null, sent: SendDraft, current: SendDraft): boolean {
  const key = sendIntentKey(appSlug, userId);
  if (current.text.trim() === sent.text.trim() && current.category === sent.category) {
    remove(key, userId);
    return true;
  }
  write(key, userId, { draft: wordsOnly(current), intent: null });
  return false;
}

/** Forget the id but keep the words (the app said the id was used for other words: the next try is new). */
export function dropSendIntent(appSlug: string, userId: string | null): void {
  const key = sendIntentKey(appSlug, userId);
  const held = read(key, userId);
  if (held) write(key, userId, { draft: held.draft, intent: null });
}

/** Forget everything kept for this app and user. */
export function clearSendIntent(appSlug: string, userId: string | null): void {
  remove(sendIntentKey(appSlug, userId), userId);
}

/**
 * v2.59.0 `onSent`: the ids this page has already confirmed, so one message is told to the app once, even if the same
 * id is confirmed again (a remount re-sending a stored id the server answers as already received). Per page, kept to
 * the last 200 (an id is a UUID; nobody sends 200 messages in one page).
 */
const confirmed = new Set<string>();
const CONFIRMED_MAX = 200;

/** True the first time this app, user and id is confirmed on this page; false after that. */
export function firstConfirmation(appSlug: string, userId: string | null, clientRequestId: string): boolean {
  const k = `${sendIntentKey(appSlug, userId)}\u0000${clientRequestId}`;
  if (confirmed.has(k)) return false;
  confirmed.add(k);
  if (confirmed.size > CONFIRMED_MAX) {
    const oldest = confirmed.values().next().value;
    if (oldest !== undefined) confirmed.delete(oldest);
  }
  return true;
}

/**
 * v2.59.0 `initialDraft`: put the app's draft (and its id) in the store, only when nothing is held for this app and
 * user. Like every write here it lands in this page's memory first, so it holds even when localStorage refuses the
 * write (a full quota). Returns true when it was put in. An unusable seed (no words) is ignored.
 */
export function seedSendIntent(
  appSlug: string,
  userId: string | null,
  seed: { text?: unknown; category?: unknown; screenshot?: unknown; clientRequestId?: unknown } | null | undefined,
): boolean {
  if (!seed || typeof seed !== "object" || typeof seed.text !== "string" || seed.text.trim() === "") return false;
  const key = sendIntentKey(appSlug, userId);
  if (read(key, userId)) return false;
  const filledText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";
  const draft: SendDraft = {
    text: seed.text,
    ...(filledText(seed.category) ? { category: seed.category } : {}),
    ...(filledText(seed.screenshot) ? { screenshot: seed.screenshot } : {}),
  };
  const id = filledText(seed.clientRequestId) ? seed.clientRequestId.trim() : null;
  write(key, userId, { draft: wordsOnly(draft), intent: id ? { id, draft } : null });
  return true;
}

/** Test seam: forget what this page holds in memory, as a closed tab would. */
export function forgetSendIntentMemory(): void {
  memory.clear();
  confirmed.clear();
}
