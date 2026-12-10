"use client";

import * as React from "react";
import type { HelpImage } from "@rello-platform/help-content";
import { STEP_SCREENSHOT_DEFAULT_COPY, resolveHelpCopy, type StepScreenshotCopy } from "../../lib/help-article";
import { HelpStyles } from "../help-article/help-styles";
import { ZoomIcon } from "../help-article/help-icons";
import { cn } from "../../lib/cn";
import { HelpPicture, usableHelpPicture } from "./help-picture";
import { ScreenshotLightbox } from "./ScreenshotLightbox";

/*
 * StepScreenshot (v2.65.0, HELP PAGES P-6; platform spec §4.5). A step's picture (M2 "02-steps").
 *   - The picture is a button, "Open the picture for step N full screen", that opens it full screen (ScreenshotLightbox).
 *     The image keeps its alt; the markings sit over it, aria-hidden.
 *   - "Stand-in" label under it when the picture is a stand-in.
 *   - No picture to show → nothing is drawn (never a broken <img>). A stand-in with no picture yet is expected and
 *     quiet (R-22 D-1); a missing image, or a real shot with no picture, is logged with its id.
 */

export interface StepScreenshotProps {
  image: HelpImage | null | undefined;
  stepNumber: number;
  /** Told when the picture opens full screen. */
  onOpen?: () => void;
  /** The step's title, shown under the full-screen picture. */
  title?: string;
  /** The shot id, named in the log when `image` is missing. */
  imageId?: string;
  copy?: Partial<StepScreenshotCopy>;
  className?: string;
}

export function StepScreenshot({ image, stepNumber, onOpen, title, imageId, copy: copyIn, className }: StepScreenshotProps) {
  const copy = resolveHelpCopy(STEP_SCREENSHOT_DEFAULT_COPY, copyIn);
  const [open, setOpen] = React.useState(false);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const usable = usableHelpPicture(image);
  const id = image?.id ?? imageId ?? null;
  const stand = !!image && image.standIn === true;

  React.useEffect(() => {
    if (usable) return;
    if (!image) console.error("[rello-ui.step-screenshot] no image for this step; the step shows without a picture", { imageId: id, stepNumber });
    else if (!stand) console.error("[rello-ui.step-screenshot] image has no picture to show; the step shows without one", { imageId: id, stepNumber });
  }, [usable, image, stand, id, stepNumber]);

  if (!usable || !image) return null;
  const n = Number.isInteger(stepNumber) && stepNumber > 0 ? stepNumber : 1;

  const openIt = () => {
    setOpen(true);
    try {
      onOpen?.();
    } catch (err) {
      console.error("[rello-ui.step-screenshot] onOpen threw", { imageId: id, err });
    }
  };

  return (
    <figure className={cn("rha-shot", className)}>
      <HelpStyles />
      <button ref={buttonRef} type="button" className="rha-shotbtn" aria-label={copy.openLabel(n)} onClick={openIt}>
        <HelpPicture image={image} />
        <span className="rha-zoomhint" aria-hidden="true">
          <ZoomIcon />
          {copy.zoomHint}
        </span>
      </button>
      {stand ? (
        <figcaption className="rha-standcap">
          <span className="rha-standin">{copy.standIn}</span>
        </figcaption>
      ) : null}
      <ScreenshotLightbox image={image} open={open} onClose={() => setOpen(false)} caption={title} returnFocusRef={buttonRef} copy={copyIn} />
    </figure>
  );
}
