"use client";

import * as React from "react";
import {
  HELP_NOTE_MAX_CHARS,
  WAS_THIS_HELPFUL_NOTE_DEFAULT_COPY,
  resolveHelpCopy,
  type HelpNoteResult,
  type WasThisHelpfulNoteCopy,
} from "../../lib/help-article";
import { mintHelpClientEventId, type HelpEventMeta } from "../../lib/help-home";
import { HelpStyles } from "../help-article/help-styles";

/*
 * "Was this helpful?" as the approved M2 has it (v2.65.0, P-6): Yes / No; after "No", a labelled box "What were you
 * looking for?" (up to 1000 characters) and Send. Used by WasThisHelpful when the app passes `onNote`, and by
 * HelpArticle.
 *   - Yes → "Thanks. Glad it helped." No with a note box → the box, focused. No without one → "Thanks for telling us."
 *   - Send → the app's `onNote(note)`. ok → "Thanks. Your note goes to the team that writes these guides."
 *     Not ok, a throw or a rejection → the words stay in the box, the error shows, and Send becomes "Retry".
 *   - One status line, aria-live="polite", says each of these. A second press while a send is in flight does nothing.
 *   - Yes, "No" without a box, and a sent note each remove the focused controls. Focus then moves to the status line
 *     (tabIndex -1), but only when focus was inside the widget when they were replaced (HA-105). It never leaves
 *     something the reader moved to during the send. A Send button the browser blurred when it was disabled counts as
 *     still inside: focus was in the widget when the send began and is now on the page body.
 *   - Event ids (v2.66.0, R-34): the answer and the note each carry a `clientEventId` minted here, as a second argument
 *     (`onFeedback(helpful, { clientEventId })`, `onNote(note, { clientEventId })`). They are two events (PFP U-6
 *     writes one row per id), so they get two ids. A Retry of the same words re-sends the same id (written once);
 *     edited words get a new one.
 */

function onBody(): boolean {
  if (typeof document === "undefined") return false;
  const a = document.activeElement;
  return a === null || a === document.body || a === document.documentElement;
}

function focusInside(root: HTMLElement | null): boolean {
  if (!root || typeof document === "undefined") return false;
  const a = document.activeElement;
  return !!a && root.contains(a);
}

export interface HelpFeedbackProps {
  onFeedback: (helpful: boolean, meta: HelpEventMeta) => void;
  onNote?: (note: string, meta: HelpEventMeta) => Promise<HelpNoteResult>;
  copy?: Partial<WasThisHelpfulNoteCopy>;
  /** Rendered above the buttons (a heading in HelpArticle, the label text in WasThisHelpful). */
  heading?: React.ReactNode;
  className?: string;
}

type Phase = "idle" | "yes" | "no" | "no-thanks" | "sending" | "sent" | "failed";

export function HelpFeedback({ onFeedback, onNote, copy: copyIn, heading, className }: HelpFeedbackProps) {
  const copy = resolveHelpCopy(WAS_THIS_HELPFUL_NOTE_DEFAULT_COPY, copyIn);
  const id = React.useId();
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState("");
  const textRef = React.useRef<HTMLTextAreaElement>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const statusRef = React.useRef<HTMLParagraphElement>(null);
  const focusStatus = React.useRef(false);
  const inFlight = React.useRef(false);
  /** The note's event id, kept for a Retry of the same words. */
  const noteEvent = React.useRef<{ text: string; id: string } | null>(null);
  const mounted = React.useRef(true);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  React.useEffect(() => {
    if (phase === "no") textRef.current?.focus();
    if (phase === "yes" || phase === "no-thanks" || phase === "sent") {
      const move = focusStatus.current;
      focusStatus.current = false;
      // The controls are gone now, so focus that was on them sits on the body; anything else is the reader's choice.
      if (move && (onBody() || focusInside(rootRef.current))) statusRef.current?.focus();
    }
  }, [phase]);

  const answer = (helpful: boolean) => {
    if (phase !== "idle") return;
    try {
      onFeedback(helpful, { clientEventId: mintHelpClientEventId() });
    } catch (err) {
      console.error("[rello-ui.was-this-helpful] onFeedback threw", { helpful, err });
    }
    const next: Phase = helpful ? "yes" : onNote ? "no" : "no-thanks";
    if (next !== "no") focusStatus.current = focusInside(rootRef.current);
    setPhase(next);
  };

  const send = async () => {
    const text = note.trim().slice(0, HELP_NOTE_MAX_CHARS);
    if (!onNote || text === "" || inFlight.current) return;
    inFlight.current = true;
    const startedInside = focusInside(rootRef.current);
    setPhase("sending");
    setError("");
    if (!noteEvent.current || noteEvent.current.text !== text) noteEvent.current = { text, id: mintHelpClientEventId() };
    let result: HelpNoteResult | null = null;
    try {
      result = await onNote(text, { clientEventId: noteEvent.current.id });
    } catch (err) {
      console.error("[rello-ui.was-this-helpful] onNote threw", { err });
    }
    inFlight.current = false;
    if (!mounted.current) return;
    if (result && result.ok === true) {
      focusStatus.current = focusInside(rootRef.current) || (startedInside && onBody());
      setPhase("sent");
      return;
    }
    const said = result && result.ok === false && typeof result.error === "string" ? result.error.trim() : "";
    if (result && result.ok !== false) console.error("[rello-ui.was-this-helpful] onNote answered something unreadable", { result });
    setError(said || copy.sendFailed);
    setPhase("failed");
  };

  const status =
    phase === "yes"
      ? copy.thanksYes
      : phase === "no-thanks"
        ? copy.thanksNo
        : phase === "sending"
          ? copy.sending
          : phase === "sent"
            ? copy.thanksNote
            : phase === "failed"
              ? error
              : "";
  const showButtons = phase === "idle" || phase === "no" || phase === "sending" || phase === "failed";
  const showBox = phase === "no" || phase === "sending" || phase === "failed";
  const chosen = phase === "idle" ? null : phase === "yes" ? "yes" : "no";
  const boxId = `${id}-note`;

  return (
    <div ref={rootRef} className={className} data-help-feedback="">
      <HelpStyles />
      {heading}
      {showButtons ? (
        <div className="rha-fbk-row">
          <button
            type="button"
            className="rha-btn"
            onClick={() => answer(true)}
            disabled={phase !== "idle"}
            aria-pressed={chosen === "yes"}
          >
            {copy.yes}
          </button>
          <button
            type="button"
            className="rha-btn"
            onClick={() => answer(false)}
            disabled={phase !== "idle"}
            aria-pressed={chosen === "no"}
            aria-expanded={onNote ? showBox : undefined}
            aria-controls={onNote && showBox ? boxId : undefined}
          >
            {copy.no}
          </button>
        </div>
      ) : null}
      {showBox ? (
        <div id={boxId}>
          <label className="rha-fbk-label" htmlFor={`${id}-text`}>
            {copy.noteLabel}
          </label>
          <textarea
            ref={textRef}
            id={`${id}-text`}
            className="rha-fbk-text"
            value={note}
            maxLength={HELP_NOTE_MAX_CHARS}
            placeholder={copy.notePlaceholder || undefined}
            onChange={(e) => setNote(e.target.value)}
            readOnly={phase === "sending"}
          />
          <button
            type="button"
            className="rha-btn rha-btn--primary"
            onClick={() => void send()}
            disabled={phase === "sending" || note.trim() === ""}
          >
            {phase === "failed" ? copy.retry : phase === "sending" ? copy.sending : copy.send}
          </button>
        </div>
      ) : null}
      <p ref={statusRef} tabIndex={-1} className="rha-fbk-status" role="status" aria-live="polite" data-tone={phase === "failed" ? "error" : undefined}>
        {status}
      </p>
    </div>
  );
}
