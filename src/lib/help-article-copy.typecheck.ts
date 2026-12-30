/*
 * A compile check, read by `tsc --noEmit` and never imported (HA-2364). A translation of the picture's words written
 * against v3.1.0, five of them typed as the exported defaults' own type, has to keep compiling.
 */
import { STEP_SCREENSHOT_DEFAULT_COPY } from "./help-article";

export const FIVE_WORD_TRANSLATION: typeof STEP_SCREENSHOT_DEFAULT_COPY = {
  openLabel: (n) => `open ${n}`,
  zoomHint: "zoom",
  standIn: "draft",
  dialogLabel: "view",
  close: "exit",
};
