/**
 * S-33 (2701) — the pure rules behind `<SplitHandle>` (client entry): the bounds of a two-column split and the clamp.
 * Server-safe: an app can clamp a remembered split (localStorage, a saved preference) before its first render.
 *
 * The value is the START column's width as a percentage of the row (0–100). `min` is the start column's smallest
 * width; `max` is 100 minus the end column's smallest width. The defaults are PathfinderPro's signature builder's
 * (35–75, step 2, reset to 58), which keep both columns readable.
 */

export interface SplitBoundsInput {
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
}

export interface SplitBounds {
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export const SPLIT_HANDLE_DEFAULTS: Readonly<SplitBounds> = Object.freeze({ min: 35, max: 75, step: 2, defaultValue: 58 });

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const pct = (v: number) => Math.min(100, Math.max(0, v));

/**
 * Usable bounds from whatever the app passed. Never throws.
 * - A missing or non-finite value → its default. Percentages are held to 0–100.
 * - `min` above `max` → swapped.
 * - `step` ≤ 0 → the default step.
 * - `defaultValue` → held inside min–max (a missing one is 58, held the same way).
 */
export function resolveSplitBounds(input: SplitBoundsInput = {}): SplitBounds {
  let min = pct(finite(input.min) ? input.min : SPLIT_HANDLE_DEFAULTS.min);
  let max = pct(finite(input.max) ? input.max : SPLIT_HANDLE_DEFAULTS.max);
  if (min > max) [min, max] = [max, min];
  const step = finite(input.step) && input.step > 0 ? input.step : SPLIT_HANDLE_DEFAULTS.step;
  const wanted = finite(input.defaultValue) ? input.defaultValue : SPLIT_HANDLE_DEFAULTS.defaultValue;
  return { min, max, step, defaultValue: Math.min(max, Math.max(min, wanted)) };
}

/** `value` held inside the bounds; a non-finite value (NaN, a missing saved split) → the default. */
export function clampSplitValue(value: unknown, input: SplitBoundsInput = {}): number {
  const b = resolveSplitBounds(input);
  if (!finite(value)) return b.defaultValue;
  return Math.min(b.max, Math.max(b.min, value));
}
