/**
 * The bottom-right corner, shared by the package's floating widgets (v2.58.0, PFP GATEWAY 1688).
 *
 * The Setup Guide reports the box of whatever it shows in the corner (its pill, its open card); the help bubble reads
 * the tallest report and keeps clear of it where it can: to the left of a computer's open card, above the pill and the
 * phone's card (`helpBubbleCornerPlacement`). One offset, owned by the package that owns both widgets, so neither app
 * has to coordinate them.
 *
 * Internal: exported from neither entry. Module state, no DOM, no React: safe to import anywhere, but only the client
 * bundle carries it (both widgets are client components, built into the one `dist/client.js`).
 */
import type { HelpBubbleCornerOccupant } from "./help-bubble";

type Listener = () => void;

const occupants = new Map<string, HelpBubbleCornerOccupant>();
const listeners = new Set<Listener>();
let snapshot: HelpBubbleCornerOccupant | null = null;

function recompute(): void {
  let top: HelpBubbleCornerOccupant | null = null;
  for (const o of occupants.values()) {
    if (!top || o.fromBottom > top.fromBottom) top = o;
  }
  const same = top === snapshot || (top !== null && snapshot !== null && top.fromBottom === snapshot.fromBottom && top.fromRight === snapshot.fromRight && top.beside === snapshot.beside);
  if (same) return;
  snapshot = top ? { ...top } : null;
  for (const l of Array.from(listeners)) {
    try {
      l();
    } catch (err) {
      console.error("[rello-ui.corner-stack] a listener threw", err);
    }
  }
}

/** `null` (or a box with no size) = this widget has nothing in the corner now. */
export function reportCornerOccupant(id: string, occupant: HelpBubbleCornerOccupant | null): void {
  const usable =
    occupant !== null &&
    Number.isFinite(occupant.fromBottom) &&
    Number.isFinite(occupant.fromRight) &&
    occupant.fromBottom > 0 &&
    occupant.fromRight > 0;
  if (usable) occupants.set(id, { fromBottom: occupant.fromBottom, fromRight: occupant.fromRight, ...(occupant.beside ? { beside: true } : {}) });
  else occupants.delete(id);
  recompute();
}

export function subscribeCorner(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The tallest occupant, or `null`. Stable between changes (for `useSyncExternalStore`). */
export function cornerSnapshot(): HelpBubbleCornerOccupant | null {
  return snapshot;
}

export function serverCornerSnapshot(): HelpBubbleCornerOccupant | null {
  return null;
}

/** Measure an element's box as a corner occupant. `null` when it has no size (hidden, not laid out). */
export function measureCornerOccupant(el: Element | null): HelpBubbleCornerOccupant | null {
  if (!el || typeof window === "undefined") return null;
  try {
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return null;
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    const vw = window.innerWidth || document.documentElement.clientWidth || 0;
    return { fromBottom: vh - r.top, fromRight: vw - r.left };
  } catch (err) {
    console.error("[rello-ui.corner-stack] couldn't measure the corner widget", err);
    return null;
  }
}
