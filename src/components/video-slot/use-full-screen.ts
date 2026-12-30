import * as React from "react";

/*
 * Full screen for the film with its caption strip (v3.1.0, HELP PAGES 576).
 *
 *   - "stage": film and strip together, by our button. Where the browser can do that, Chrome's own full-screen button is
 *     switched off (VideoSlot's controlsList), because it would take the film without the strip.
 *   - "film-and-strip": Safari and Firefox have no such switch, and their own button puts the film alone in full screen.
 *     The stage can't take its place (that press was the one the browser allows), so the strip goes to the film: a popover
 *     at the foot of the screen, and the film leaves it room. Browsers let nothing outside the full-screen element be
 *     pressed, so there it has the words and no buttons; the film's own controls do the rest.
 *   - "leaving": the film's own button pressed on the stage leaves full screen, as it does without us.
 *   - "film": the film alone fills the screen and nothing of ours can be there (an iPhone's own player, a browser without
 *     popovers): the captions are the browser's own, on the picture.
 *   - On the stage a phone is asked to turn sideways for a film that is wider than high, as Chrome's own button does on
 *     Android. A computer, an iPhone and Firefox refuse or have no such thing: that is their normal answer, not a fault.
 *   - After the stage, left by a button or by Escape, the focus is back on our button.
 *   - When the browser refuses the stage, our button steps back (`can` is false) and the browser's own is there again. A
 *     refusal that arrives while the stage fills the screen (the second of two quick presses) changes nothing: the button
 *     that leaves stays (v3.3.0, HA-2315).
 */

type Full = "no" | "stage" | "film-and-strip" | "film" | "leaving";

/** Safari before 16.4 has these under its own prefix only. */
type PrefixedDocument = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };
type PrefixedElement = HTMLElement & { webkitRequestFullscreen?: () => void };

const page = () => document as PrefixedDocument;
const inFullScreen = () => page().fullscreenElement ?? page().webkitFullscreenElement ?? null;

function canFill(el: PrefixedElement): boolean {
  if (!(page().fullscreenEnabled ?? page().webkitFullscreenEnabled)) return false;
  return typeof (el.requestFullscreen ?? el.webkitRequestFullscreen) === "function";
}

function refused(what: string, err: unknown): void {
  console.error("[rello-ui.video-slot] the browser refused a full-screen change", { what, err });
}

function enter(el: PrefixedElement, onRefused: (err: unknown) => void): void {
  try {
    if (el.requestFullscreen) el.requestFullscreen().catch(onRefused);
    else el.webkitRequestFullscreen?.();
  } catch (err) {
    onRefused(err);
  }
}

function leave(): void {
  try {
    if (page().exitFullscreen) page().exitFullscreen().catch((err: unknown) => refused("leave", err));
    else page().webkitExitFullscreen?.();
  } catch (err) {
    refused("leave", err);
  }
}

/** TypeScript's DOM types have no `lock`, and not every browser has one. */
type Turnable = { lock?: (to: "landscape") => Promise<void>; unlock?: () => void };

/** Asks the phone to stay sideways. Refused is as good as granted here, so neither answer is looked at. */
function turnSideways(): void {
  try {
    (window.screen.orientation as Turnable | undefined)?.lock?.("landscape").catch(() => undefined);
  } catch {
    // no turning on this device: the film stays as the reader holds it
  }
}

function turnFreely(): void {
  try {
    (window.screen.orientation as Turnable | undefined)?.unlock?.();
  } catch {
    // nothing was held
  }
}

export interface FullScreen {
  /** The browser can put the film and its strip in full screen together. */
  can: boolean;
  /** What fills the screen has our strip: null, or which way it came there. */
  withStrip: "stage" | "film-and-strip" | null;
  /** The film alone fills the screen. */
  filmAlone: boolean;
  toggle: () => void;
}

export interface FullScreenParts {
  stage: React.RefObject<HTMLDivElement | null>;
  video: React.RefObject<HTMLVideoElement | null>;
  /** Not on the page when there are no captions; then the browser's own full screen is left as it is. */
  strip: React.RefObject<HTMLDivElement | null>;
  button: React.RefObject<HTMLButtonElement | null>;
}

/** `parts` must be the same object from render to render. */
export function useFullScreen(parts: FullScreenParts, shown: boolean): FullScreen {
  const [can, setCan] = React.useState(false);
  const [full, setFull] = React.useState<Full>("no");
  const stepBack = React.useCallback((err: unknown) => {
    refused("enter", err);
    if (inFullScreen() !== parts.stage.current) setCan(false);
  }, [parts]);

  React.useEffect(() => {
    const stage = parts.stage.current;
    const video = parts.video.current;
    if (!shown || !stage || !video) return;
    setCan(canFill(stage));
    let now: Full = "no";
    let putBack: (() => void) | null = null;
    let sideways = false;
    const turn = () => {
      const wanted = now === "stage" && video.videoWidth > video.videoHeight;
      if (wanted === sideways) return;
      sideways = wanted;
      if (wanted) turnSideways();
      else turnFreely();
    };
    const set = (next: Full) => {
      now = next;
      turn();
      setFull(next);
    };
    const stripToFilm = (): boolean => {
      const strip = parts.strip.current;
      if (!strip || typeof strip.showPopover !== "function") return false;
      const room = () => void (video.style.paddingBottom = `${strip.offsetHeight}px`);
      const size = new ResizeObserver(room);
      putBack = () => {
        size.disconnect();
        video.style.paddingBottom = "";
        strip.removeAttribute("popover"); // which closes it too
      };
      strip.setAttribute("popover", "manual");
      strip.showPopover();
      room();
      size.observe(strip);
      return true;
    };
    const onChange = () => {
      const el = inFullScreen();
      const was = now;
      putBack?.();
      putBack = null;
      if ((el === video && was === "stage") || (el === stage && was === "leaving")) {
        set("leaving"); // the film first, then the stage under it
        leave();
      } else if (el === stage) {
        set("stage");
        setCan(true); // whatever a second press was told
      }
      else if (el === video) set(stripToFilm() ? "film-and-strip" : "film");
      else {
        set("no");
        if (was === "stage" || was === "leaving" ) parts.button.current?.focus();
      }
    };
    const onOwnPlayer = () => {
      if (now === "no") set("film");
    };
    const onOwnPlayerOver = () => {
      if (now === "film") set("no");
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    stage.addEventListener("webkitfullscreenerror", stepBack); // the older name gives no promise
    video.addEventListener("loadedmetadata", turn); // before it, the film's size is not known
    video.addEventListener("webkitbeginfullscreen", onOwnPlayer);
    video.addEventListener("webkitendfullscreen", onOwnPlayerOver);
    return () => {
      set("no");
      video.removeEventListener("loadedmetadata", turn);
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
      stage.removeEventListener("webkitfullscreenerror", stepBack);
      video.removeEventListener("webkitbeginfullscreen", onOwnPlayer);
      video.removeEventListener("webkitendfullscreen", onOwnPlayerOver);
      putBack?.();
    };
  }, [parts, shown, stepBack]);

  const toggle = React.useCallback(() => {
    if (inFullScreen()) leave();
    else if (parts.stage.current) enter(parts.stage.current, stepBack);
  }, [parts, stepBack]);
  return { can, withStrip: full === "stage" || full === "film-and-strip" ? full : null, filmAlone: full === "film", toggle };
}
