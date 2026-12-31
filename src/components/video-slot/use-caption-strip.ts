import * as React from "react";
import type { CaptionTrack } from "./use-caption-file";

/*
 * The captions that are due, for the strip under the film (v3.1.0, HELP PAGES 576). The browser would draw them on the
 * picture, over what the film is showing; here it keeps the time (activeCues, cuechange) and VideoSlot draws the words.
 *
 *   - Once the file is in, each cue's words are taken out of the cue and kept here, and the track is "showing": the
 *     browser has a caption due and nothing to draw. The track is not left "hidden", because Chrome's own captions menu
 *     then says "Off" while captions are on, and choosing "Off" there does nothing (measured, Chromium 159).
 *   - So the track's mode is the one switch, for our button and the browser's own menu alike: "showing" is on,
 *     "disabled" is off. "hidden" is only ours, while the file loads, so that no words are drawn before they are taken out.
 *   - A track that is off tells no cues: `cues` is null, which is not "none". A file that comes in while captions are off
 *     is read all the same (hidden for that moment, then off again), so whoever turns them on, here or in the browser's
 *     menu, finds the words in the strip and none in the cues.
 *   - When the film alone fills the screen (an iPhone's own player), the strip can't be seen: the words go back into the
 *     cues until it is over.
 */

export const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/** Captions due at the same time, top to bottom. */
type Lines = readonly string[];
const NO_LINES: Lines = [];

export interface CaptionStrip {
  on: boolean;
  toggle: () => void;
  due: Lines;
  /** Every group of captions that this file can have due at once: the strip is as tall as the tallest from the start. */
  groups: readonly Lines[];
  /** The file is in and has no captions, or the browser could not load it. */
  empty: boolean;
}

const list = (cues: TextTrackCueList | null | undefined) => Array.from(cues ?? []) as VTTCue[];
const same = (a: Lines, b: Lines) => a.length === b.length && a.every((line, i) => line === b[i]);

/** A cue's words as they read: no tags, `&amp;` as &, its line breaks kept. */
const wordsOf = (cue: VTTCue) => (cue.getCueAsHTML().textContent ?? "").trim();

/** `onRef` holds whether the reader wants captions; it outlives the film. */
export function useCaptionStrip(videoRef: React.RefObject<HTMLVideoElement | null>, file: CaptionTrack, filmAlone: boolean, onRef: React.RefObject<boolean>): CaptionStrip {
  const [on, setOn] = React.useState(() => onRef.current);
  const [due, setDue] = React.useState<Lines>(NO_LINES);
  const [groups, setGroups] = React.useState<readonly Lines[]>([]);
  const [empty, setEmpty] = React.useState(false);
  const aloneRef = React.useRef(filmAlone);
  const track = React.useRef<{ setMode: () => void; setWords: () => void } | null>(null);

  const turn = React.useCallback((next: boolean) => {
    onRef.current = next;
    setOn(next);
    track.current?.setMode();
  }, [onRef]);

  const { key, src } = file;
  useIsoLayoutEffect(() => {
    const video = videoRef.current;
    const element = video?.querySelector("track");
    const text = element?.track;
    if (!video || !element || !text) return;
    const kept = new Map<VTTCue, { raw: string; words: string }>();
    let loaded = false; // the file is in
    let taken = false; // its words are here and out of the cues

    const show = () => {
      const lines = list(text.activeCues).flatMap((cue) => kept.get(cue)?.words || []);
      setDue((was) => (same(was, lines) ? was : lines));
    };
    const setMode = () => {
      if (loaded && !taken) take();
      const mode = !onRef.current ? "disabled" : taken ? "showing" : "hidden";
      if (text.mode !== mode) text.mode = mode;
      show();
    };
    /* Hidden while the words change: Chromium leaves a caption it has drawn on the picture until the next one is due. */
    const setWords = () => {
      const mode = text.mode;
      if (mode === "showing") text.mode = "hidden";
      kept.forEach(({ raw }, cue) => void (cue.text = aloneRef.current ? raw : ""));
      if (mode === "showing") text.mode = mode;
    };
    const take = () => {
      if (text.mode === "disabled") text.mode = "hidden";
      if (!text.cues) return; // not to be read yet: tried again on the next turn, and until then the strip stays
      const cues = list(text.cues);
      for (const cue of cues) if (!kept.has(cue)) kept.set(cue, { raw: cue.text, words: wordsOf(cue) });
      taken = true;
      setWords();
      const at = (t: number) => cues.filter((c) => c.startTime <= t && t < c.endTime).flatMap((c) => kept.get(c)?.words || []);
      const all = new Map(cues.map((cue) => at(cue.startTime)).map((lines) => [JSON.stringify(lines), lines]));
      all.delete("[]");
      setGroups([...all.values()]);
      setEmpty(all.size === 0);
    };
    const onLoad = () => {
      loaded = true;
      taken = false; // another load brings other cues
      setMode();
    };
    const onError = () => setEmpty(true);
    /* The browser's own captions menu, or its own choice for a new track: it says on or off, never where the words go. */
    const onChange = () => {
      if (text.mode !== "hidden") turn(text.mode === "showing");
    };

    track.current = { setMode, setWords };
    if (element.readyState === 2) onLoad(); // loaded before this ran: a page the server wrote
    else if (element.readyState === 3) onError();
    else setMode();
    element.addEventListener("load", onLoad);
    element.addEventListener("error", onError);
    text.addEventListener("cuechange", show);
    video.textTracks.addEventListener("change", onChange);
    return () => {
      element.removeEventListener("load", onLoad);
      element.removeEventListener("error", onError);
      text.removeEventListener("cuechange", show);
      video.textTracks.removeEventListener("change", onChange);
      track.current = null;
      kept.forEach(({ raw }, cue) => void (cue.text = raw));
      setDue(NO_LINES);
      setGroups([]);
      setEmpty(false);
    };
  }, [videoRef, key, src, turn, onRef]);

  useIsoLayoutEffect(() => {
    aloneRef.current = filmAlone;
    track.current?.setWords();
  }, [filmAlone]);

  return { on, toggle: React.useCallback(() => turn(!onRef.current), [turn, onRef]), due, groups, empty };
}
