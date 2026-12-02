"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { resolveSplitBounds } from "../../lib/split-handle";

/**
 * S-33 (2701) — the bar between the two columns of a builder (settings | preview): drag it, or focus it and use the
 * arrow keys, to make one side larger. Rebuilt from PathfinderPro's signature `ColumnSeparator` (b67f802d, D55), with
 * the same behaviour and look:
 *
 *   - A WAI-ARIA window splitter: `role="separator"`, `aria-orientation="vertical"`, `aria-valuenow` = the start column's
 *     width in % of the row, `aria-valuemin` / `aria-valuemax`, and the app's `aria-label`.
 *   - Drag with a mouse, pen or finger (pointer events; the pointer is captured so a fast drag doesn't drop it, and the
 *     drag's window listeners are removed when it ends or the handle unmounts). The position is measured against
 *     `rowRef`, the row both columns sit in.
 *   - ArrowLeft / ArrowRight move it by `step`; Home / End go to the limits. Double-click puts it back to `defaultValue`.
 *   - Each side keeps a minimum: `min` (the start column) and `max` (100 minus the end column's minimum). Defaults 35 / 75,
 *     the signature's readable limits.
 *   - Hidden while the builder is stacked: below `stackBelow` px of window width (default 860, the signature's breakpoint,
 *     where its columns stack). A CSS rule hides it from the first paint; once mounted it also carries `hidden`. Pass
 *     `stackBelow={0}` when the app hides it itself.
 *   - A 44 px grab area that takes 24 px of the row (it reaches 10 px over each column's edge), and the signature's grip:
 *     a 6 × 56 px bar with three dots, grey until hovered, focused or dragged, then the brand colour.
 *
 * The app owns the value: it keeps it in state (and may remember it), and lays the columns out from it, e.g. the start
 * column at `flex-basis: <value>%` and the end column `flex: 1`. Every word is a prop.
 */

export interface SplitHandleProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "role" | "children" | "aria-label" | "defaultValue" | "tabIndex"> {
  /** The start column's width, % of the row. */
  value: number;
  /** A new width (already held between `min` and `max`). */
  onChange: (value: number) => void;
  /** The row both columns sit in; the pointer is measured against it. */
  rowRef: React.RefObject<HTMLElement | null>;
  /** What the handle is, for a screen reader (e.g. "Resize the settings and the preview"). */
  "aria-label": string;
  /** The start column's smallest width, %. Default 35. */
  min?: number;
  /** The start column's largest width, % (= 100 minus the end column's smallest). Default 75. */
  max?: number;
  /** How far one arrow key moves it, %. Default 2. */
  step?: number;
  /** Where a double-click puts it back to, %. Default 58 (held inside min–max). */
  defaultValue?: number;
  /** The id of the start column (`aria-controls`). */
  controls?: string;
  /** Hidden below this window width, px (the builder is stacked there). Default 860; 0 = never hidden by the handle. */
  stackBelow?: number;
  /** The grip's distance from the top, px, or "center". Default 220 (the signature's, level with its preview). */
  gripTop?: number | "center";
}

const DEFAULT_STACK_BELOW = 860;
const DEFAULT_GRIP_TOP = 220;

const CSS = `
.rui-split-handle{position:relative;z-index:1;display:flex;justify-content:center;align-items:flex-start;box-sizing:border-box;flex:0 0 44px;width:44px;min-width:44px;margin:0 -10px;border-radius:10px;cursor:col-resize;touch-action:none;user-select:none;-webkit-user-select:none;outline:none}
.rui-split-handle[hidden]{display:none}
.rui-split-handle:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px}
.rui-split-handle__grip{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:6px;height:56px;border-radius:3px;background:var(--neutral-300, #B0B7BF);transition:background-color .15s}
.rui-split-handle:hover .rui-split-handle__grip,.rui-split-handle:focus-visible .rui-split-handle__grip,.rui-split-handle[data-dragging="true"] .rui-split-handle__grip{background:var(--brand-primary, #3B5998)}
.rui-split-handle__dot{display:block;width:2px;height:2px;border-radius:50%;background:var(--card-background, #FFFFFF)}
@media (prefers-reduced-motion: reduce){.rui-split-handle__grip{transition:none}}
`;

function stackQuery(stackBelow: number): string | null {
  return stackBelow > 0 ? `(max-width: ${stackBelow - 0.02}px)` : null;
}

/** True while `query` matches. Always false on the first render (server and client agree); read after mount. */
function useMatches(query: string | null): boolean {
  const [matches, setMatches] = React.useState(false);
  React.useEffect(() => {
    if (query === null || typeof window === "undefined" || typeof window.matchMedia !== "function") {
      setMatches(false);
      return undefined;
    }
    let mql: MediaQueryList;
    try {
      mql = window.matchMedia(query);
    } catch (err) {
      console.error("[SplitHandle] matchMedia failed", { query, err });
      setMatches(false);
      return undefined;
    }
    const onChange = () => setMatches(mql.matches);
    onChange();
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }
    mql.addListener?.(onChange);
    return () => mql.removeListener?.(onChange);
  }, [query]);
  return matches;
}

interface Drag {
  stop: () => void;
}

const SplitHandle = React.forwardRef<HTMLDivElement, SplitHandleProps>(function SplitHandle(
  {
    value,
    onChange,
    rowRef,
    "aria-label": ariaLabel,
    min,
    max,
    step,
    defaultValue,
    controls,
    stackBelow = DEFAULT_STACK_BELOW,
    gripTop = DEFAULT_GRIP_TOP,
    className,
    style,
    onKeyDown,
    onPointerDown,
    onDoubleClick,
    ...rest
  },
  ref,
) {
  const bounds = resolveSplitBounds({ min, max, step, defaultValue });
  const below = typeof stackBelow === "number" && Number.isFinite(stackBelow) && stackBelow > 0 ? stackBelow : 0;
  const stacked = useMatches(stackQuery(below));
  const rawId = React.useId();
  const scope = `rui-split-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [dragging, setDragging] = React.useState(false);
  const dragRef = React.useRef<Drag | null>(null);
  const shown = Number.isFinite(value) ? Math.min(bounds.max, Math.max(bounds.min, value)) : bounds.defaultValue;

  /** The latest props, so a drag that started a few renders ago still reads today's bounds and callback. */
  const latest = React.useRef({ bounds, onChange, rowRef, value: shown });
  latest.current = { bounds, onChange, rowRef, value: shown };

  const emit = React.useCallback((next: number) => {
    const L = latest.current;
    const v = Math.min(L.bounds.max, Math.max(L.bounds.min, next));
    if (!Number.isFinite(v) || v === L.value) return;
    try {
      L.onChange(v);
    } catch (err) {
      console.error("[SplitHandle] onChange threw", { value: v, err });
    }
  }, []);

  /* A drag still running when the handle unmounts: its window listeners and the pointer capture are released. */
  React.useEffect(
    () => () => {
      dragRef.current?.stop();
    },
    [],
  );

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(e);
    if (e.defaultPrevented) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    dragRef.current?.stop();
    const el = e.currentTarget;
    const pointerId = e.pointerId;
    try {
      el.setPointerCapture?.(pointerId);
    } catch (err) {
      console.warn("[SplitHandle] pointer capture failed; the drag follows window events", { err });
    }
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const r = latest.current.rowRef.current?.getBoundingClientRect();
      if (!r || !(r.width > 0)) return;
      emit(((ev.clientX - r.left) / r.width) * 100);
    };
    const end = (ev: PointerEvent) => {
      if (ev.pointerId === pointerId) drag.stop();
    };
    const drag: Drag = {
      stop: () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", end);
        window.removeEventListener("pointercancel", end);
        try {
          if (el.hasPointerCapture?.(pointerId)) el.releasePointerCapture(pointerId);
        } catch (err) {
          console.warn("[SplitHandle] releasing the pointer capture failed", { err });
        }
        if (dragRef.current === drag) {
          dragRef.current = null;
          setDragging(false);
        }
      },
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    dragRef.current = drag;
    setDragging(true);
  };

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const b = latest.current.bounds;
    const v = latest.current.value;
    const next =
      e.key === "ArrowLeft"
        ? v - b.step
        : e.key === "ArrowRight"
          ? v + b.step
          : e.key === "Home"
            ? b.min
            : e.key === "End"
              ? b.max
              : null;
    if (next === null) return;
    e.preventDefault();
    emit(next);
  };

  const reset = (e: React.MouseEvent<HTMLDivElement>) => {
    onDoubleClick?.(e);
    if (e.defaultPrevented) return;
    emit(latest.current.bounds.defaultValue);
  };

  const query = stackQuery(below);
  const center = gripTop === "center";
  const top = !center && typeof gripTop === "number" && Number.isFinite(gripTop) && gripTop >= 0 ? gripTop : DEFAULT_GRIP_TOP;
  return (
    <>
      <style>{CSS + (query ? `@media ${query}{.${scope}{display:none}}` : "")}</style>
      <div
        ref={ref}
        {...rest}
        role="separator"
        aria-orientation="vertical"
        aria-label={ariaLabel}
        aria-valuemin={bounds.min}
        aria-valuemax={bounds.max}
        aria-valuenow={Math.round(shown)}
        aria-controls={controls}
        tabIndex={0}
        hidden={stacked || undefined}
        data-dragging={dragging ? "true" : "false"}
        className={cn("rui-split-handle", scope, className)}
        style={{ alignItems: center ? "center" : "flex-start", paddingTop: center ? 0 : top, ...style }}
        onPointerDown={startDrag}
        onKeyDown={onKey}
        onDoubleClick={reset}
      >
        <span className="rui-split-handle__grip" aria-hidden="true">
          <span className="rui-split-handle__dot" />
          <span className="rui-split-handle__dot" />
          <span className="rui-split-handle__dot" />
        </span>
      </div>
    </>
  );
});
SplitHandle.displayName = "SplitHandle";

export { SplitHandle };
