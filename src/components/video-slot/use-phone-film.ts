import * as React from "react";
import type { HelpVideoPhone } from "../../lib/help-article";
import { PHONE_BELOW, narrower } from "../step-screenshot/use-enlarged";
import { useIsoLayoutEffect } from "./use-caption-strip";

/*
 * Which film a slot plays (v3.4.0, HELP PAGES 602): under 640 px the one made for a phone, from there up today's.
 *
 *   - The width is asked once per film, when the film is first shown. Turning the phone or changing the window never swaps a film.
 *   - Drawn by the app itself, the slot names the right film in its first render: WebKit fetches a still that is named
 *     for a moment only. On a page the server wrote the first render must be the server's, with today's film; the choice
 *     follows before the browser paints. The still named in that HTML is fetched by a phone too (about 42 KB).
 *   - A film the reader started before the script ran stays: a change-over silences it for 0.1 to 0.5 s (measured with no
 *     network delay). The slot then stays as the server wrote it, so nothing moves either.
 *   - A phone film that can't be loaded gives way to today's, once, in the same <video>, so that its captions, a full
 *     screen and the reader's leave to play with sound last. Whether it was playing is known from its play and pause
 *     events: Chrome says "paused" as soon as a film fails, and sends the pause after the error.
 */

const never = () => () => undefined;

export interface PhoneFilmChoice {
  /** The phone film is the one to play. */
  on: boolean;
  /** For the stylesheet: "by-width" until the choice is made, "on" with the phone film, none with today's. */
  mark: "by-width" | "on" | undefined;
}

/** `goOn` puts today's film at the second the phone film stood at when it failed, and plays it if that one was playing. */
export function usePhoneFilm(
  film: HelpVideoPhone | null,
  title: string,
  videoRef: React.RefObject<HTMLVideoElement | null>,
  goOn: (at: number, playing: boolean) => void,
): PhoneFilmChoice {
  const serverWrote = React.useSyncExternalStore(never, () => false, () => true);
  const ask = () => (narrower(PHONE_BELOW, "video-slot") ? "phone" : "computer");
  const [choice, setChoice] = React.useState<"by-width" | "phone" | "computer">(() => (serverWrote ? "by-width" : ask()));
  const [failed, setFailed] = React.useState<string | null>(null);
  /** Whether it plays, or did when the slot was put away. */
  const playing = React.useRef(false);
  /** The phone film that failed and how it stood, until today's has its place. */
  const left = React.useRef<{ src: string; at: number; playing: boolean } | null>(null);
  const src = film?.src;
  const on = src !== undefined && choice === "phone" && failed !== src;

  /* React runs layout effects again when a slot that was put away (Suspense) is shown again: this one and the next act once. */
  useIsoLayoutEffect(() => {
    if (choice !== "by-width") return;
    const video = videoRef.current;
    const next = ask();
    if (next === "phone" && video && (!video.paused || video.currentTime > 0)) return;
    setChoice(next);
  }, []);

  /* After the <video> has been given today's address. It stands before the listening: a slot that is shown again runs them
     in this order, and a failure found there must wait for that address. StrictMode runs them twice before it comes. */
  useIsoLayoutEffect(() => {
    const was = left.current;
    if (!was || was.src !== failed) return;
    left.current = null;
    goOn(was.at, was.playing);
  }, [failed, goOn]);

  useIsoLayoutEffect(() => {
    const video = videoRef.current;
    if (!on || !video) return;
    if (!video.error) playing.current = !video.paused;
    const onPlay = () => void (playing.current = true);
    const onPause = () => void (playing.current = false);
    const onError = () => {
      if (left.current?.src === src) return; // seen, and today's address is on its way
      console.error("[rello-ui.video-slot] the phone film couldn't be loaded; today's film takes its place", { title, src, code: video.error?.code });
      left.current = { src, at: video.currentTime, playing: playing.current };
      setFailed(src);
    };
    const over = new AbortController();
    video.addEventListener("play", onPlay, { signal: over.signal });
    video.addEventListener("pause", onPause, { signal: over.signal });
    video.addEventListener("error", onError, { signal: over.signal });
    if (video.error) onError(); // it failed while the slot was put away and nobody listened
    return () => over.abort();
  }, [on, src, title, videoRef]);

  return { on, mark: on ? "on" : film && choice === "by-width" ? "by-width" : undefined };
}
