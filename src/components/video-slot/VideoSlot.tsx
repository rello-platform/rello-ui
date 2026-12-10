"use client";

import * as React from "react";
import type { HelpVideo } from "@rello-platform/help-content";
import { VIDEO_SLOT_DEFAULT_COPY, resolveHelpCopy, safeHelpHref, type VideoSlotCopy } from "../../lib/help-article";
import { HelpStyles } from "../help-article/help-styles";
import { PlayIcon } from "../help-article/help-icons";
import { HelpBlocks, numberHelpSteps } from "../help-article/help-blocks";
import { HELP_ARTICLE_DEFAULT_COPY } from "../../lib/help-article";
import { cn } from "../../lib/cn";

/*
 * VideoSlot (v2.65.0, HELP PAGES P-6; platform spec §4.5).
 *   - `coming-soon` → the M2 card "Video coming soon" and its sentence (role="note").
 *   - `ready` → <video controls preload="none"> with captions on by default (<track kind="captions" default>) and a
 *     "Read the transcript" fold. A video or captions address we won't load → nothing is drawn, and it is logged.
 *   - `null` → nothing.
 */

export interface VideoSlotProps {
  video: HelpVideo | null;
  /** The article's title: the video's screen-reader name. */
  title: string;
  copy?: Partial<VideoSlotCopy>;
  className?: string;
}

export function VideoSlot({ video, title, copy: copyIn, className }: VideoSlotProps) {
  const copy = resolveHelpCopy(VIDEO_SLOT_DEFAULT_COPY, copyIn);
  const ready = video && typeof video === "object" && video.status === "ready" ? video : null;
  const src = ready ? safeHelpHref(ready.src) : null;
  const captions = ready ? safeHelpHref(ready.captions) : null;
  const poster = ready && ready.poster !== undefined ? safeHelpHref(ready.poster) : null;
  const broken = !!ready && (!src || !captions);
  const unknown = !!video && typeof video === "object" && video.status !== "ready" && video.status !== "coming-soon";

  React.useEffect(() => {
    if (broken) console.error("[rello-ui.video-slot] video or captions address not allowed; no video shown", { title });
    if (unknown) console.error("[rello-ui.video-slot] unknown video status; no video shown", { title, status: (video as { status?: unknown }).status });
  }, [broken, unknown, title, video]);

  if (!video || typeof video !== "object") return null;
  if (video.status === "coming-soon") {
    return (
      <div className={cn("rha-video", className)} role="note">
        <HelpStyles />
        <PlayIcon />
        <div>
          <b>{copy.comingSoonTitle}</b>
          <span>{copy.comingSoonBody}</span>
        </div>
      </div>
    );
  }
  if (!ready || broken) return null;
  const transcript = Array.isArray(ready.transcript) ? ready.transcript : [];
  return (
    <figure className={cn("rha-video-ready", className)}>
      <HelpStyles />
      <video controls preload="none" src={src!} poster={poster ?? undefined} aria-label={copy.videoLabel(title)}>
        <track kind="captions" src={captions!} srcLang="en" label={copy.captionsLabel} default />
      </video>
      {transcript.length > 0 ? (
        <details>
          <summary>{copy.transcript}</summary>
          <div className="rha-body">
            <HelpBlocks
              blocks={transcript}
              settings={{
                variant: "page",
                images: {},
                sectionLevel: 3,
                idPrefix: "transcript-",
                copy: HELP_ARTICLE_DEFAULT_COPY,
                stepNumbers: numberHelpSteps(transcript),
              }}
            />
          </div>
        </details>
      ) : null}
    </figure>
  );
}
