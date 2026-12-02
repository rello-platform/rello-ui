/**
 * The Setup Guide's data contract (v2.48.0, PFP GATEWAY K-1622).
 *
 * Pure types and helpers. Server-safe: no React, no DOM, no env, so a spoke's API route can parse the saved
 * guide state and pick the next step with the same rules the `<SetupGuide>` component uses
 * (`@rello-platform/ui/client`).
 *
 * The pattern (all apps): PLATFORM-SETUP-GUIDE/PATTERN-SETUP-GUIDE-ALL-APPS-261130.md. The rules this file carries:
 *   R2  a step is done only when its data is saved where it lives. `done` comes from the app; nothing here sets it.
 *   R3  required steps cannot be put off: `nextSetupStep` always comes back to a required step that isn't done.
 *   unknown-is-not-absent: `done: "unknown"` (the app couldn't read it) is never counted as done.
 */

/** Read by the app from its own saved data. `"unknown"` = the app couldn't check (never treated as done or not done). */
export type SetupDone = true | false | "unknown";

export interface SetupGuideStep {
  /** Stable id. Also the value of `?setup-step=<id>` links. */
  id: string;
  title: string;
  /** Required steps have no "Do this later" (R3). */
  required: boolean;
  /** Where the setting lives. "Take me there" passes this to `onNavigate`. */
  href: string;
  /** `data-guide` keys of the way there, in click order, e.g. `["menu", "nav:settings", "tab:lenders"]`. */
  findPath: string[];
  /** `data-guide` key of the part of the page to fill in, e.g. `"section:lenders"`. */
  section: string;
  coach: {
    /** Where it lives, in plain words ("Lenders are in Settings, in your menu."). */
    find: string;
    /** Why it matters. Shown in the note above the section. */
    tip: string;
    /** The 1–3 things to do there. */
    todo: string[];
  };
  done: SetupDone;
  /**
   * What is still empty, when `done === false`: plain words ("your logo"), or K-1716 an item with the `data-guide` key
   * of its field. Each is a button in the card: it scrolls to the section and focuses that field (no key: the section's
   * first focusable, e.g. another site's editor frame, whose own fields this page can't reach).
   */
  missing?: Array<string | SetupGuideMissing>;
}

/** K-1716: one thing a not-done step still needs. */
export interface SetupGuideMissing {
  /** Plain words, written to follow "Still needed:" ("your logo"). */
  label: string;
  /** `data-guide` key of the field to focus. Omitted: the section's first focusable element. */
  field?: string;
}

/** K-1716: a step's `missing`, as items, in order: blank and malformed entries dropped. Pure; never throws. */
export function setupMissingItems(step: Pick<SetupGuideStep, "missing">): SetupGuideMissing[] {
  const raw: unknown = step.missing;
  if (!Array.isArray(raw)) return [];
  const out: SetupGuideMissing[] = [];
  for (const m of raw) {
    if (typeof m === "string") {
      if (m.trim() !== "") out.push({ label: m.trim() });
    } else if (m !== null && typeof m === "object" && typeof (m as SetupGuideMissing).label === "string" && (m as SetupGuideMissing).label.trim() !== "") {
      const field = (m as SetupGuideMissing).field;
      out.push(typeof field === "string" && field.trim() !== "" ? { label: (m as SetupGuideMissing).label.trim(), field } : { label: (m as SetupGuideMissing).label.trim() });
    }
  }
  return out;
}

/** The guide's own per-user state. The app saves it (on the server, against the user) and passes it back in. */
export interface SetupGuideState {
  version: 1;
  /** The person pressed "Get set up" (or opened a step). */
  started: boolean;
  /** The step on screen. `null` = not started, or finished. */
  currentStepId: string | null;
  minimized: boolean;
  /** Ids of optional steps put off with "Do this later". */
  later: string[];
  /**
   * S-32 (2703): the person closed the guide before every step was done ("Close the guide", `closeEarly`). Present only
   * as `true`; absent otherwise (never `false`), so a state saved before the field existed is unchanged. While it is set
   * the guide stays hidden (no card, no corner button) until the app's menu reopens it, which clears it.
   */
  closedEarly?: true;
}

/** The state of someone who has never opened the guide. Frozen: copy it, never mutate it. */
export const SETUP_GUIDE_STATE_INITIAL: SetupGuideState = Object.freeze({
  version: 1,
  started: false,
  currentStepId: null,
  minimized: false,
  later: Object.freeze([]) as unknown as string[],
}) as SetupGuideState;

const MAX_ID_LENGTH = 200;
const MAX_LATER = 200;

function freshInitial(): SetupGuideState {
  return { version: 1, started: false, currentStepId: null, minimized: false, later: [] };
}

function isId(v: unknown): v is string {
  return typeof v === "string" && v.trim() !== "" && v.length <= MAX_ID_LENGTH;
}

/**
 * Reads a saved guide state (a jsonb column, a request body). Never throws.
 *
 * - Not an object, an array, or not `version: 1` → a fresh copy of the initial state.
 * - A field of the wrong type → that field's initial value; the other fields are kept, so one bad field does not
 *   throw away someone's place in the guide.
 * - `later` keeps only non-empty string ids (each ≤ 200 chars), de-duplicated, at most 200.
 */
export function parseSetupGuideState(x: unknown): SetupGuideState {
  try {
    if (x === null || typeof x !== "object" || Array.isArray(x)) return freshInitial();
    const o = x as Record<string, unknown>;
    if (o.version !== 1) return freshInitial();
    const later: string[] = [];
    if (Array.isArray(o.later)) {
      for (const id of o.later) {
        if (later.length >= MAX_LATER) break;
        if (isId(id) && !later.includes(id)) later.push(id);
      }
    }
    return {
      version: 1,
      started: typeof o.started === "boolean" ? o.started : false,
      currentStepId: isId(o.currentStepId) ? o.currentStepId : null,
      minimized: typeof o.minimized === "boolean" ? o.minimized : false,
      later,
      // S-32 (2703): kept only when exactly true; any other value is dropped (the key stays absent).
      ...(o.closedEarly === true ? { closedEarly: true as const } : {}),
    };
  } catch {
    // A hostile getter or a revoked Proxy: still never throw.
    return freshInitial();
  }
}

/** The usable entries of a step list (an object with a non-empty id). Internal to the package: not exported from either entry. */
export function validSetupSteps(steps: unknown): SetupGuideStep[] {
  if (!Array.isArray(steps)) return [];
  return steps.filter((s): s is SetupGuideStep => s !== null && typeof s === "object" && isId((s as SetupGuideStep).id));
}

/**
 * The step to show after the current one, or `null` when setup is finished.
 *
 * Looks at the steps in order, starting after `state.currentStepId` and wrapping round to it (from the first step
 * when there is no current step):
 *   1. the next step that isn't done and wasn't put off with "Do this later";
 *   2. otherwise the next required step that isn't done (a required id in `later` is bad data, so it comes back here).
 * Only `done === true` counts as done: a step the app couldn't check (`"unknown"`) is still a step to show, never a
 * finished one. `null` means every required step is done and every other step is done or put off.
 */
export function nextSetupStep(steps: SetupGuideStep[], state: SetupGuideState): string | null {
  const list = validSetupSteps(steps);
  if (list.length === 0) return null;
  const st = parseSetupGuideState(state);
  const at = st.currentStepId === null ? -1 : list.findIndex((s) => s.id === st.currentStepId);
  const ordered: SetupGuideStep[] = [];
  for (let n = 1; n <= list.length; n++) ordered.push(list[(at + n + list.length) % list.length]);
  const notDone = (s: SetupGuideStep) => s.done !== true;
  const first = ordered.find((s) => notDone(s) && !st.later.includes(s.id));
  if (first) return first.id;
  const required = ordered.find((s) => s.required === true && notDone(s));
  return required ? required.id : null;
}
