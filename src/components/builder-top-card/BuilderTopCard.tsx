"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { Input } from "../input";

/**
 * S-34 (2701) — the top card of a builder that edits one of several saved items (a signature, a Check Your Rate page,
 * a rate widget). Built to PathfinderPro's signature top card (b67f802d SignatureEditor.tsx, D55): across one row that
 * wraps on a phone,
 *
 *   "Load <things>"   a designed listbox (no native <select>) that switches to another saved item; its last entry is
 *                     "Duplicate <current name>".
 *   "<Thing> name"    a text box: rename by typing. Each keystroke is reported (`onNameChange`) and so is leaving the
 *                     box (`onNameBlur`); the app owns the save timing. The signature re-arms its ~800 ms autosave on
 *                     every keystroke and, on blur, trims the name (a blank name goes back to its default).
 *   "+ New <thing>"   a button.
 *   The save status   "✓ All changes saved", "Saving…", or an error line the app supplies with an optional action
 *                     button ("Go to …", "Retry"). Announced politely; each state has its own words (and an icon for
 *                     saved and error), so colour is never the only signal.
 *
 * Every word comes from props: `thing` / `things` build the defaults, `labels` overrides any of them. Not in this card:
 * the "‹ All <things>" back button and the list page (the apps build those).
 *
 * The listbox (WAI-ARIA select-only pattern kept to a button + listbox, as the signature's): Enter / Space / ArrowDown /
 * ArrowUp on the button open it at the current item; in the list ArrowDown / ArrowUp / Home / End move, Enter / Space
 * choose, Escape or Tab close, and focus returns to the button. A press outside closes it. 44 px rows.
 * With no saved items the button is disabled and reads `labels.empty` ("No <things> yet"); there is nothing to
 * duplicate, so no Duplicate entry.
 */

export interface BuilderTopCardItem {
  id: string;
  label: string;
}

/** What the save status shows. The app decides; the card only draws it. */
export type BuilderSaveStatus =
  | { kind: "saved" }
  | { kind: "saving" }
  | {
      kind: "error";
      /** The line to show, as written (e.g. the server's refusal). */
      message: string;
      /** An optional button after the line, e.g. { label: "Go to Licensing", onClick } or { label: "Retry", onClick }. */
      action?: { label: string; onClick: () => void };
    };

export interface BuilderTopCardLabels {
  /** The listbox's label. Default "Load <things>". */
  load: string;
  /** The listbox button when nothing is chosen. Default "Choose a <thing>". */
  placeholder: string;
  /** The (disabled) listbox button when there are no saved items. Default "No <things> yet". */
  empty: string;
  /** The listbox's last entry. Default `Duplicate ${currentName}`. */
  duplicate: (currentName: string) => string;
  /** The name box's label. Default "<Thing> name". */
  name: string;
  /** The new button's words, after its "+" icon. Default "New <thing>". */
  new: string;
  /** The new button's words while the app is creating one. Default "Creating…". */
  creating: string;
  /** Default "All changes saved" (after a ✓ icon). */
  saved: string;
  /** Default "Saving…". */
  saving: string;
  /** GD-4139: the error line when the app's error message is blank. Default "Changes not saved.". */
  error: string;
}

export interface BuilderTopCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect" | "children"> {
  /** The item, singular and lower case as it reads mid-sentence: "signature", "page", "rate widget". */
  thing: string;
  /** Plural: "signatures", "pages", "rate widgets". */
  things: string;
  /** The saved items, in the order to list them. */
  items: readonly BuilderTopCardItem[];
  /** The item being edited (null: none of `items`). */
  selectedId: string | null;
  /** Another item was chosen in the listbox (never called for the current one). */
  onSelect: (id: string) => void;
  /** "Duplicate <current name>" was chosen. Leave it out and the entry isn't shown. */
  onDuplicate?: () => void;
  /** The name on screen (the app's state). */
  name: string;
  /** Every change to the name box, as typed. */
  onNameChange: (name: string) => void;
  /** The name box lost focus, with its value trimmed at both ends (GD-4138; a whitespace-only name is ""). */
  onNameBlur?: (name: string) => void;
  /** Default 120. */
  nameMaxLength?: number;
  /** A message about the name (e.g. the server refused it), shown under the box and announced. */
  nameError?: string | null;
  /** "+ New <thing>" was pressed. */
  onNew: () => void;
  /** The app is creating one: the button is disabled and reads `labels.creating`. */
  creating?: boolean;
  status: BuilderSaveStatus;
  labels?: Partial<BuilderTopCardLabels>;
}

const CSS = `
.rui-btc{display:flex;flex-wrap:wrap;align-items:flex-end;gap:16px;box-sizing:border-box;padding:18px 20px;background:var(--card-background, #FFFFFF);border:1px solid var(--card-border, #E5E7EB);border-radius:20px;color:var(--primary-text, var(--foreground, #111827))}
.rui-btc *,.rui-btc *::before,.rui-btc *::after{box-sizing:border-box}
.rui-btc-field{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0}
.rui-btc-label{font-size:15px;font-weight:500;color:var(--neutral-700, #374151)}
.rui-btc-select{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:48px;margin:0;padding:11px 16px;border:1px solid var(--neutral-300, #B0B7BF);border-radius:14px;background:var(--card-background, #FFFFFF);color:var(--primary-text, var(--foreground, #111827));font:inherit;font-size:15px;line-height:1.4;text-align:left;cursor:pointer}
.rui-btc-select:disabled{cursor:not-allowed;opacity:.6}
.rui-btc-select:focus-visible,.rui-btc-btn:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px}
.rui-btc-select > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rui-btc-chev{flex:none;transition:transform .15s}
.rui-btc-chev[data-open="true"]{transform:rotate(180deg)}
.rui-btc-list{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:30;max-height:280px;margin:0;padding:6px;overflow:auto;list-style:none;background:var(--card-background, #FFFFFF);border:1px solid var(--card-border, #E5E7EB);border-radius:14px;box-shadow:var(--shadow-lg, 0 14px 36px rgba(17, 24, 39, 0.14));outline:none}
.rui-btc-opt{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:0 12px;border-radius:10px;font-size:15px;color:var(--primary-text, var(--foreground, #111827));cursor:pointer}
.rui-btc-opt > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rui-btc-opt[data-active="true"]{background:var(--row-background, #F4F6F8);outline:2px solid var(--brand-primary, #3B5998);outline-offset:-2px}
.rui-btc-opt[aria-selected="true"]{font-weight:600}
.rui-btc-opt--dup{justify-content:flex-start;margin-top:6px;position:relative;color:var(--brand-primary, #3B5998);font-weight:600}
.rui-btc-opt--dup::before{content:"";position:absolute;left:4px;right:4px;top:-4px;border-top:1px solid var(--card-border, #E5E7EB)}
.rui-btc-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 18px;border:1px solid var(--neutral-300, #B0B7BF);border-radius:14px;background:var(--card-background, #FFFFFF);color:var(--primary-text, var(--foreground, #111827));font:inherit;font-size:15px;font-weight:600;cursor:pointer}
.rui-btc-btn:hover{background:var(--row-background, #F4F6F8)}
.rui-btc-btn:disabled{cursor:wait;opacity:.6}
.rui-btc-btn--small{min-height:44px;font-size:14px}
.rui-btc-status{display:flex;flex-wrap:wrap;align-items:center;gap:12px;min-height:48px}
.rui-btc-state{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--secondary-text, #6B7280)}
.rui-btc-state[data-kind="saved"]{color:var(--status-success-text, var(--success, #166534))}
.rui-btc-state[data-kind="error"]{color:var(--status-error-text, var(--error, #DC2626))}
.rui-btc-err{font-size:12px;color:var(--status-error-text, var(--error, #DC2626))}
@media (prefers-reduced-motion: reduce){.rui-btc-chev{transition:none}}
`;

const NAME_MAX = 120;

function word(v: unknown, fallback: string): string {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : fallback;
}

function capFirst(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function defaultLabels(thing: string, things: string): BuilderTopCardLabels {
  return {
    load: `Load ${things}`,
    placeholder: `Choose a ${thing}`,
    empty: `No ${things} yet`,
    duplicate: (current) => `Duplicate ${current}`,
    name: `${capFirst(thing)} name`,
    new: `New ${thing}`,
    creating: "Creating…",
    saved: "All changes saved",
    saving: "Saving…",
    error: "Changes not saved.",
  };
}

function resolveLabels(thing: string, things: string, over: Partial<BuilderTopCardLabels> | undefined): BuilderTopCardLabels {
  const d = defaultLabels(thing, things);
  const o = over ?? {};
  return {
    load: word(o.load, d.load),
    placeholder: word(o.placeholder, d.placeholder),
    empty: word(o.empty, d.empty),
    duplicate: typeof o.duplicate === "function" ? o.duplicate : d.duplicate,
    name: word(o.name, d.name),
    new: word(o.new, d.new),
    creating: word(o.creating, d.creating),
    saved: word(o.saved, d.saved),
    saving: word(o.saving, d.saving),
    error: word(o.error, d.error),
  };
}

function call(what: string, fn: (() => void) | undefined) {
  if (typeof fn !== "function") return;
  try {
    fn();
  } catch (err) {
    console.error(`[BuilderTopCard] ${what} threw`, { err });
  }
}

function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const BuilderTopCard = React.forwardRef<HTMLDivElement, BuilderTopCardProps>(function BuilderTopCard(
  {
    thing,
    things,
    items,
    selectedId,
    onSelect,
    onDuplicate,
    name,
    onNameChange,
    onNameBlur,
    nameMaxLength = NAME_MAX,
    nameError,
    onNew,
    creating = false,
    status,
    labels,
    className,
    ...rest
  },
  ref,
) {
  const one = word(thing, "item");
  const many = word(things, `${one}s`);
  const L = resolveLabels(one, many, labels);
  const list: BuilderTopCardItem[] = Array.isArray(items)
    ? items.filter((it): it is BuilderTopCardItem => it !== null && typeof it === "object" && typeof it.id === "string" && it.id !== "")
    : [];

  const id = React.useId();
  const labelId = `${id}-load`;
  const buttonId = `${id}-button`;
  const listId = `${id}-list`;
  const nameId = `${id}-name`;
  const nameErrId = `${id}-name-err`;
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const listRef = React.useRef<HTMLUListElement | null>(null);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);

  const current = list.find((it) => it.id === selectedId) ?? null;
  const currentName = typeof name === "string" && name.trim() !== "" ? name.trim() : (current?.label ?? "");
  const dupShown = typeof onDuplicate === "function" && current !== null && currentName !== "";
  const total = list.length + (dupShown ? 1 : 0);
  const dupIndex = dupShown ? list.length : -1;
  const selectedIndex = Math.max(0, list.findIndex((it) => it.id === selectedId));

  const openAt = (i: number) => {
    if (list.length === 0) return;
    setActive(Math.min(Math.max(0, i), total - 1));
    setOpen(true);
  };
  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };
  const choose = (i: number) => {
    close(true);
    if (i === dupIndex) {
      call("onDuplicate", onDuplicate);
      return;
    }
    const it = list[i];
    if (it && it.id !== selectedId) call("onSelect", () => onSelect(it.id));
  };

  // Focus moves into the list when it opens.
  React.useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  // A press outside closes it (removed on close and unmount).
  React.useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: Event) => {
      if (wrapRef.current && e.target instanceof Node && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // Keep the active option in view.
  React.useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView?.({ block: "nearest" });
  }, [open, active]);

  // The list can't stay open over nothing (the items went away while it was open).
  const listOpen = open && list.length > 0;

  const onButtonKey = (e: React.KeyboardEvent) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openAt(e.key === "ArrowUp" ? selectedIndex - 1 : selectedIndex);
    }
  };
  const onListKey = (e: React.KeyboardEvent) => {
    const last = total - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => Math.min(last, a + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(last);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        e.stopPropagation();
        close(true);
        break;
      case "Tab":
        close(false);
        break;
      default:
        break;
    }
  };

  // GD-4139: an error always stays an error. A blank message shows the default line (labels.error), never "saved".
  const kind: "saved" | "saving" | "error" = status?.kind === "saving" ? "saving" : status?.kind === "error" ? "error" : "saved";
  const errorText = status?.kind === "error" ? word(status.message, L.error) : "";
  const action = status?.kind === "error" && status.action && word(status.action.label, "") !== "" && typeof status.action.onClick === "function" ? status.action : null;
  const nameErr = typeof nameError === "string" && nameError.trim() !== "" ? nameError.trim() : "";

  return (
    <div ref={ref} {...rest} className={cn("rui-btc", className)} data-builder-top-card="">
      <style>{CSS}</style>

      {/* Load <things> */}
      <div ref={wrapRef} className="rui-btc-field" style={{ flex: "1 1 240px" }}>
        <span id={labelId} className="rui-btc-label">
          {L.load}
        </span>
        <button
          ref={buttonRef}
          id={buttonId}
          type="button"
          className="rui-btc-select"
          aria-haspopup="listbox"
          aria-expanded={listOpen}
          aria-controls={listOpen ? listId : undefined}
          aria-labelledby={`${labelId} ${buttonId}`}
          disabled={list.length === 0}
          onClick={() => (listOpen ? close(false) : openAt(selectedIndex))}
          onKeyDown={onButtonKey}
        >
          <span>{current?.label ?? (list.length === 0 ? L.empty : L.placeholder)}</span>
          <svg className="rui-btc-chev" data-open={listOpen ? "true" : "false"} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {listOpen ? (
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={labelId}
            aria-activedescendant={`${id}-opt-${active}`}
            onKeyDown={onListKey}
            className="rui-btc-list"
          >
            {list.map((it, i) => {
              const sel = it.id === selectedId;
              return (
                <li
                  key={it.id}
                  id={`${id}-opt-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={sel}
                  data-active={i === active ? "true" : "false"}
                  className="rui-btc-opt"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                >
                  <span>{it.label}</span>
                  {sel ? (
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false" style={{ flex: "none", color: "var(--brand-primary, #3B5998)" }}>
                      <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : null}
                </li>
              );
            })}
            {dupShown ? (
              <li
                key="__duplicate"
                id={`${id}-opt-${dupIndex}`}
                data-index={dupIndex}
                role="option"
                aria-selected={false}
                data-active={active === dupIndex ? "true" : "false"}
                data-builder-duplicate=""
                className="rui-btc-opt rui-btc-opt--dup"
                onMouseEnter={() => setActive(dupIndex)}
                onClick={() => choose(dupIndex)}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false" style={{ flex: "none" }}>
                  <rect x="5" y="5" width="8.5" height="8.5" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M10.5 3.2V3a.8.8 0 00-.8-.8H3a.8.8 0 00-.8.8v6.7a.8.8 0 00.8.8h.2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <span>{L.duplicate(currentName)}</span>
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>

      {/* <Thing> name */}
      <div className="rui-btc-field" style={{ flex: "2 1 280px" }}>
        <label htmlFor={nameId} className="rui-btc-label">
          {L.name}
        </label>
        <Input
          id={nameId}
          type="text"
          value={typeof name === "string" ? name : ""}
          maxLength={typeof nameMaxLength === "number" && nameMaxLength > 0 ? nameMaxLength : NAME_MAX}
          autoComplete="off"
          aria-invalid={nameErr !== "" ? true : undefined}
          aria-describedby={nameErrId}
          onChange={(e) => {
            const v = e.target.value;
            call("onNameChange", () => onNameChange(v));
          }}
          onBlur={onNameBlur ? (e) => {
            // GD-4138: the name is trimmed on blur, as the signature does; onNameChange keeps every raw keystroke.
            const v = e.target.value.trim();
            call("onNameBlur", () => onNameBlur(v));
          } : undefined}
          style={{
            height: "auto",
            minHeight: 48,
            padding: "11px 16px",
            borderRadius: 14,
            borderColor: "var(--neutral-300, #B0B7BF)",
            background: "var(--card-background, #FFFFFF)",
            color: "var(--primary-text, var(--foreground, #111827))",
            fontSize: 15,
            lineHeight: 1.4,
            boxShadow: "none",
          }}
        />
        <span id={nameErrId} className="rui-btc-err" aria-live="polite" style={nameErr === "" ? { position: "absolute", top: "100%" } : undefined}>
          {nameErr}
        </span>
      </div>

      {/* + New <thing> */}
      <button type="button" className="rui-btc-btn" disabled={creating === true} onClick={() => call("onNew", onNew)}>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
          <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        {creating === true ? L.creating : L.new}
      </button>

      {/* Save status */}
      <div className="rui-btc-status">
        <span role="status" aria-live="polite" className="rui-btc-state" data-kind={kind} data-builder-save-status="">
          {kind === "saving" ? (
            L.saving
          ) : kind === "error" ? (
            <>
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M8 4.6v4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="8" cy="11.3" r="1" fill="currentColor" />
              </svg>
              {errorText}
            </>
          ) : (
            <>
              <Check />
              {L.saved}
            </>
          )}
        </span>
        {kind === "error" && action ? (
          <button type="button" className="rui-btc-btn rui-btc-btn--small" onClick={() => call("status action", action.onClick)}>
            {action.label.trim()}
          </button>
        ) : null}
      </div>
    </div>
  );
});
BuilderTopCard.displayName = "BuilderTopCard";

export { BuilderTopCard };
