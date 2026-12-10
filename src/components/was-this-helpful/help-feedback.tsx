"use client";

import * as React from "react";
import {
  HELP_NOTE_MAX_CHARS,
  WAS_THIS_HELPFUL_NOTE_DEFAULT_COPY,
  resolveHelpCopy,
  type HelpNoteResult,
  type WasThisHelpfulNoteCopy,
} from "../../lib/help-article";
import { HelpStyles } from "../help-article/help-styles";

/*
 * "Was this helpful?" as the approved M2 has it (v2.65.0, P-6): Yes / No; after "No", a labelled box "What were you
 * looking for?" (up to 1000 characters) and Send. Used by WasThisHelpful when the app passes `onNote`, and by
 * HelpArticle.
 *   - Yes → "Thanks. Glad it helped." No with a note box → the box, focused. No without one → "Thanks for telling us."
 *   - Send → the app's `onNote(note)`. ok → "Thanks. Your note goes to the team that writes these guides."
 *     Not ok, a throw or a rejection → the words stay in the box, the error shows, and Send becomes "Retry".
 *   - One status line, aria-live="polite", says each of these. A second press while a send is in flight does nothing.
 */

export interface HelpFeedbackProps {
  onFeedback: (helpful: boolean) => void;
  onNote?: (note: string) => Promise<HelpNoteResult>;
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
  const inFlight = React.useRef(false);
  const mounted = React.useRef(true);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  React.useEffect(() => {
    if (phase === "no") textRef.current?.focus();
  }, [phase]);

  const answer = (helpful: boolean) => {
    if (phase !== "idle") return;
    try {
      onFeedback(helpful);
    } catch (err) {
      console.error("[rello-ui.was-this-helpful] onFeedback threw", { helpful, err });
    }
    setPhase(helpful ? "yes" : onNote ? "no" : "no-thanks");
  };

  const send = async () => {
    const text = note.trim().slice(0, HELP_NOTE_MAX_CHARS);
    if (!onNote || text === "" || inFlight.current) return;
    inFlight.current = true;
    setPhase("sending");
    setError("");
    let result: HelpNoteResult | null = null;
    try {
      result = await onNote(text);
    } catch (err) {
      console.error("[rello-ui.was-this-helpful] onNote threw", { err });
    }
    inFlight.current = false;
    if (!mounted.current) return;
    if (result && result.ok === true) {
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
    <div className={className} data-help-feedback="">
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
      <p className="rha-fbk-status" role="status" aria-live="polite" data-tone={phase === "failed" ? "error" : undefined}>
        {status}
      </p>
    </div>
  );
}
