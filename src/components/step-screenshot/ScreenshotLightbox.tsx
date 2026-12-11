"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import type { HelpImage } from "@rello-platform/help-content";
import { STEP_SCREENSHOT_DEFAULT_COPY, resolveHelpCopy, type StepScreenshotCopy } from "../../lib/help-article";
import { HELP_ARTICLE_CSS } from "../help-article/help-styles";
import { CloseIcon } from "../help-article/help-icons";
import { HELP_PICTURE_NUMBERS_ON, HelpPicture, usableHelpPicture } from "./help-picture";

/*
 * ScreenshotLightbox (v2.65.0, HELP PAGES P-6; platform spec §4.5). A step's picture, full screen (M2 "03-lightbox").
 *   - role="dialog" aria-modal="true", named "Picture, full screen".
 *   - Opening moves focus to "Close picture"; closing (Esc, the button, a press on the dark backdrop) or unmounting
 *     puts focus back where it was (the picture's button).
 *   - Focus is trapped: Tab and Shift+Tab stay on the close button (the only control). Keys are stopped here, so a
 *     HelpBubble around the article neither closes on this Esc nor pulls focus back into its panel.
 *   - The page under it doesn't scroll while it is open; the scroll lock is released on close AND on unmount.
 *   - Rendered into <body> (a portal), so a panel's overflow or stacking can't clip it.
 */

export interface ScreenshotLightboxProps {
  image: HelpImage;
  open: boolean;
  onClose: () => void;
  /** Shown under the picture (the step's title). */
  caption?: string;
  /** Where focus goes back to on close (the picture's button). Default: whatever had focus when it opened. */
  returnFocusRef?: React.RefObject<HTMLElement | null>;
  copy?: Partial<StepScreenshotCopy>;
}

/* One lock for every open lightbox: the first saves <body>'s overflow, the last puts it back. */
let lockCount = 0;
let savedOverflow = "";

function lockScroll() {
  if (lockCount === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  lockCount += 1;
}

function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) document.body.style.overflow = savedOverflow;
}

export function ScreenshotLightbox({ image, open, onClose, caption, returnFocusRef, copy: copyIn }: ScreenshotLightboxProps) {
  const copy = resolveHelpCopy(STEP_SCREENSHOT_DEFAULT_COPY, copyIn);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;
  const showable = open && typeof document !== "undefined" && usableHelpPicture(image) !== null;

  const requestClose = React.useCallback(() => {
    try {
      onCloseRef.current();
    } catch (err) {
      console.error("[rello-ui.screenshot-lightbox] onClose threw", { imageId: image?.id, err });
    }
  }, [image?.id]);

  // Scroll lock: held only while open, released by the cleanup on close and on unmount.
  React.useEffect(() => {
    if (!showable) return undefined;
    lockScroll();
    return unlockScroll;
  }, [showable]);

  // Focus: to the close button on open; back to the opener on close and on unmount.
  React.useEffect(() => {
    if (!showable) return undefined;
    // Safari doesn't focus a pressed button, so the opener comes from the caller when it can.
    const opener = returnFocusRef?.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    closeRef.current?.focus();
    return () => {
      if (opener && opener.isConnected) opener.focus();
    };
    // The opener is read when the lightbox opens; a later ref change can't move where focus returns.
  }, [showable]);

  // Keys: Esc closes; Tab stays on the close button. Captured at the document so nothing behind the dialog sees them.
  React.useEffect(() => {
    if (!showable) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        requestClose();
      } else if (e.key === "Tab") {
        e.preventDefault();
        e.stopPropagation();
        closeRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [showable, requestClose]);

  if (open && !showable && typeof document !== "undefined") {
    console.error("[rello-ui.screenshot-lightbox] no picture to show", { imageId: image?.id });
  }
  if (!showable) return null;

  return createPortal(
    <div
      className="rha-lb"
      role="dialog"
      aria-modal="true"
      aria-label={copy.dialogLabel}
      data-help-lightbox=""
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <style data-rello-help-lightbox-css="">{HELP_ARTICLE_CSS}</style>
      <button ref={closeRef} type="button" className="rha-lb-x" aria-label={copy.close} onClick={requestClose}>
        <CloseIcon />
      </button>
      <div className="rha-lb-in">
        {/* R-105d: no numbers in any view (outlines and rings only); the switch is HELP_PICTURE_NUMBERS_ON. */}
        <HelpPicture image={image} phone={false} eager numbers={HELP_PICTURE_NUMBERS_ON} />
      </div>
      {caption ? <p className="rha-lb-cap">{caption}</p> : null}
    </div>,
    document.body,
  );
}
