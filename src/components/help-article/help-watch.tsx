import * as React from "react";
import { HELP_VIDEO_ANCHOR_ID, readHelpReadyVideo, readHelpVideoDuration, type VideoSlotCopy } from "../../lib/help-article";
import { PlayIcon } from "./help-icons";

/*
 * "Watch the video instead (1:34)", beside a guide's reading time (v3.8.0, HELP PAGES 638, R-242). Only for a video the
 * slot will draw; without a readable running time, the words alone. Like the slot's chapters it is a link to the video
 * until the page's script runs, then a button that starts the film (VideoSlot's `startRef`).
 */
export function WatchInstead({ video, copy, onPress }: { video: unknown; copy: VideoSlotCopy; onPress: () => void }) {
  const [enhanced, setEnhanced] = React.useState(false);
  React.useEffect(() => setEnhanced(true), []);

  const drawn = readHelpReadyVideo(video);
  if (!drawn) return null;
  const time = readHelpVideoDuration(drawn.ready.durationSeconds);
  const timed = time.status === "ok";
  const same = {
    className: "rha-watch",
    "aria-label": timed ? `${copy.watchInstead}, ${copy.runningTimeLabel(time.seconds)}` : undefined,
    children: (
      <>
        <PlayIcon />
        <span>{timed ? `${copy.watchInstead} (${time.text})` : copy.watchInstead}</span>
      </>
    ),
  };
  return enhanced ? <button type="button" onClick={onPress} {...same} /> : <a href={`#${HELP_VIDEO_ANCHOR_ID}`} {...same} />;
}
