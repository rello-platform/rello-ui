"use client";

import * as React from "react";
import { HELP_UNAVAILABLE_DEFAULT_COPY, helpSupportEmail, resolveHelpCopy, type HelpUnavailableCopy } from "../../lib/help-article";
import { HelpStyles } from "../help-article/help-styles";
import { cn } from "../../lib/cn";

/*
 * HelpUnavailable (v2.65.0, HELP PAGES P-6; R-4, worded by R-20 item 3). Shown when help can't be read and no copy is
 * left (loader status "unavailable"); never an empty list.
 *   - "Help couldn't load right now." with two buttons: "Try again" (`onRetry`) and "Message us" (`onMessageUs`).
 *   - No `onMessageUs` (no bubble on this screen): the support address the app passes shows instead, as a mail link.
 *     The address is a prop (R-15): nothing about who answers is typed here.
 *   - `onRetry` may return a promise: the button reads "Trying again…" and can't be pressed twice until it settles.
 */

export interface HelpUnavailableProps {
  onRetry: () => void | Promise<unknown>;
  onMessageUs?: () => void;
  /** Shown in place of "Message us" when there is no `onMessageUs` (the app's support address, from PLATFORM_BRAND). */
  supportEmail?: string;
  copy?: Partial<HelpUnavailableCopy>;
  className?: string;
}

export function HelpUnavailable({ onRetry, onMessageUs, supportEmail, copy: copyIn, className }: HelpUnavailableProps) {
  const copy = resolveHelpCopy(HELP_UNAVAILABLE_DEFAULT_COPY, copyIn);
  const [retrying, setRetrying] = React.useState(false);
  const busy = React.useRef(false);
  const mounted = React.useRef(true);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const address = typeof onMessageUs === "function" ? null : helpSupportEmail(supportEmail);
  const noWayToWrite = typeof onMessageUs !== "function" && address === null;
  React.useEffect(() => {
    if (noWayToWrite) console.error("[rello-ui.help-unavailable] neither onMessageUs nor a valid supportEmail; only Try again shows", { supportEmail });
  }, [noWayToWrite, supportEmail]);

  const retry = () => {
    if (busy.current) return;
    let result: unknown;
    try {
      result = onRetry();
    } catch (err) {
      console.error("[rello-ui.help-unavailable] onRetry threw", { err });
      return;
    }
    if (result && typeof (result as Promise<unknown>).then === "function") {
      busy.current = true;
      setRetrying(true);
      (result as Promise<unknown>)
        .catch((err: unknown) => console.error("[rello-ui.help-unavailable] onRetry failed", { err }))
        .finally(() => {
          busy.current = false;
          if (mounted.current) setRetrying(false);
        });
    }
  };

  const messageUs = () => {
    try {
      onMessageUs?.();
    } catch (err) {
      console.error("[rello-ui.help-unavailable] onMessageUs threw", { err });
    }
  };

  return (
    <div className={cn("rha-root rha-unavail", className)} role="status">
      <HelpStyles />
      <p>{copy.message}</p>
      <div className="rha-unavail-row">
        <button type="button" className="rha-btn rha-btn--primary" onClick={retry} disabled={retrying} aria-busy={retrying || undefined}>
          {retrying ? copy.retrying : copy.retry}
        </button>
        {typeof onMessageUs === "function" ? (
          <button type="button" className="rha-btn" onClick={messageUs}>
            {copy.messageUs}
          </button>
        ) : address ? (
          <a className="rha-btn" href={`mailto:${address}`}>
            {address}
          </a>
        ) : null}
      </div>
    </div>
  );
}
