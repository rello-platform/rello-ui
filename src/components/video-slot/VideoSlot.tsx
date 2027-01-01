"use client";

import * as React from "react";
import {
  VIDEO_SLOT_DEFAULT_COPY,
  HELP_VIDEO_ANCHOR_ID,
  formatHelpVideoTime,
  helpVideoChapterAnchorId,
  readHelpReadyVideo,
  readHelpVideoChapters,
  readHelpVideoDuration,
  readHelpVideoPhone,
  resolveHelpCopy,
  safeHelpHref,
  type HelpReadyVideo,
  type HelpSlotVideo,
  type HelpVideoChapter,
  type HelpVideoPhone,
  type VideoSlotCopy,
} from "../../lib/help-article";
import { HELP_VIDEO_PLAYER_CSS, HELP_VIDEO_STRIP_CSS, HelpStyles, helpVideoPhoneCss } from "../help-article/help-styles";
import { PlayIcon } from "../help-article/help-icons";
import { HelpBlocks, numberHelpSteps } from "../help-article/help-blocks";
import { HELP_ARTICLE_DEFAULT_COPY } from "../../lib/help-article";
import { cn } from "../../lib/cn";
import { useCaptionFile } from "./use-caption-file";
import { useCaptionStrip, useIsoLayoutEffect } from "./use-caption-strip";
import { useFullScreen } from "./use-full-screen";
import { usePhoneFilm } from "./use-phone-film";

/*
 * VideoSlot (v2.65.0, HELP PAGES P-6; platform spec §4.5; v2.69.0 running time, chapters and anchor, R-111 point 4).
 *   - `coming-soon` → the M2 card "Video coming soon" and its sentence (role="note").
 *   - `ready` → <video controls preload="none"> with captions on by default (<track kind="captions" default>) and a
 *     "Read the transcript" fold. A video or captions address we won't load → nothing is drawn, and it is logged.
 *     The slot carries id="video", so `/dashboard/help/<slug>#video` lands on it (Growth's Watch button and still).
 *     With a running time (`durationSeconds`, whole seconds > 0) it shows "Video walk-through · 2:41" above the video;
 *     with chapters it lists them under the video. Each chapter is a button (id `video-<chapter id>`) that moves the
 *     video to the chapter's start and puts focus on the video; `#video-<chapter id>` in the address does the same on
 *     load (scrolled into view, never played). Before the page's script runs (or with none), the time is text and the
 *     chapters are links to their own anchors.
 *     A running time that is missing shows no time (never "0:00") and is silent: every video built before R-111 has none, so
 *     absent is a normal state (R-4: absent and invalid are told apart). One that is present but not usable shows no time
 *     and is logged once (console.error); a chapter list that breaks the contract is dropped whole (the video stays) and is
 *     logged once. An empty or missing list is allowed and silent.
 *     The page reads a caption file from another site itself and hands it to the track (use-caption-file.ts); the <video>
 *     has no `crossorigin`, and it plays whatever happens to the captions.
 *     The captions stand in a strip under the film, never on the picture (v3.1.0, use-caption-strip.ts), with a button
 *     that turns them off and on and, where the browser can do it, one that puts film and strip in full screen together
 *     (use-full-screen.ts). The server writes the strip, so nothing moves when the script starts; the buttons show once
 *     they work. When it is known that no captions come, the strip goes and the film is as it is without one. Before the
 *     script runs, or with none, the browser draws the captions itself.
 *     A video may carry a film made for a phone (`phone`, v3.4.0). A screen under 640 px gets that one, with its still, in
 *     the same player; the choice is made once (use-phone-film.ts). One that is there but not usable is logged once.
 *     `startRef` (v3.8.0, R-242) is given the film's start: the video in view, playing, with the focus on it.
 *   - `null` → nothing.
 * The bubble's panel view of an article does not draw the slot, so a page holding the full article and the bubble has
 * one id="video".
 */

export interface VideoSlotProps {
  video: HelpSlotVideo | null;
  /** The article's title: the video's screen-reader name. */
  title: string;
  copy?: Partial<VideoSlotCopy>;
  className?: string;
  /** v3.8.0: while a film is shown, holds what brings it into view and plays it. Call it inside the press itself: a browser
   *  refuses a start that comes later. */
  startRef?: React.RefObject<(() => void) | null>;
}

/**
 * What the address's hash asks of the slot: `#video` → "slot"; `#video-<id>` → that chapter, or "slot" for an id we
 * don't have (it lands on the video); anything else → null (not ours).
 */
function chapterFromHash(hash: string, chapters: readonly HelpVideoChapter[]): HelpVideoChapter | "slot" | null {
  let h = hash.startsWith("#") ? hash.slice(1) : hash;
  try {
    h = decodeURIComponent(h);
  } catch {
    return null;
  }
  if (h === HELP_VIDEO_ANCHOR_ID) return "slot";
  if (!h.startsWith(`${HELP_VIDEO_ANCHOR_ID}-`)) return null;
  return chapters.find((c) => helpVideoChapterAnchorId(c.id) === h) ?? "slot";
}

interface StripButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  film: React.RefObject<HTMLVideoElement | null>;
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

/** A button of the strip. When it goes away while it has the focus, the focus goes to the film, not to the top of the page. */
function StripButton({ film, buttonRef, ...rest }: StripButtonProps) {
  const own = React.useRef<HTMLButtonElement>(null);
  const ref = buttonRef ?? own;
  useIsoLayoutEffect(() => {
    const button = ref.current;
    return () => {
      if (document.activeElement === button) film.current?.focus({ preventScroll: true });
    };
  }, [film, ref]);
  return <button ref={ref} type="button" className="rha-vbtn" {...rest} />;
}

/** Each caption on a line of its own; a line break inside one stays a line break. */
const captionLines = (lines: readonly string[]) => lines.map((line, i) => <span key={i}>{line}</span>);

interface FilmProps {
  ready: HelpReadyVideo;
  src: string;
  captions: string;
  poster: string | null;
  phoneFilm: HelpVideoPhone | null;
  timed: { seconds: number; text: string } | null;
  chapters: readonly HelpVideoChapter[];
  title: string;
  copy: VideoSlotCopy;
  className?: string;
  uid: string;
  enhanced: boolean;
  captionsOn: React.RefObject<boolean>;
  startRef?: VideoSlotProps["startRef"];
}

/**
 * One film, from when it is first shown until another takes its place (its key is the film's address): the choice of a
 * phone film, its failure, the second it stood at and a start asked for before it loaded all end with it.
 */
function Film({ ready, src, captions, poster, phoneFilm, timed, chapters, title, copy, className, uid, enhanced, captionsOn, startRef }: FilmProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const rootRef = React.useRef<HTMLElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const stripRef = React.useRef<HTMLDivElement>(null);
  const fullButtonRef = React.useRef<HTMLButtonElement>(null);
  const parts = React.useMemo(() => ({ stage: stageRef, video: videoRef, strip: stripRef, button: fullButtonRef }), []);
  const captionFile = useCaptionFile(captions, title);
  const full = useFullScreen(parts);
  const strip = useCaptionStrip(videoRef, captionFile.track, full.filmAlone, captionsOn);
  const noCaptions = captionFile.state === "failed" || (captionFile.state === "given" && strip.empty);
  /* In full screen the strip stays until the reader leaves: it has the button that does. */
  const hasStrip = !noCaptions || full.withStrip !== null;
  /* A start asked for before the video has loaded: applied again once it has (the video has preload="none"). */
  const pendingStart = React.useRef<number | null>(null);

  const seekTo = React.useCallback((start: number, focus: boolean) => {
    const v = videoRef.current;
    if (!v) return;
    try {
      v.currentTime = start;
    } catch (err) {
      console.error("[rello-ui.video-slot] could not move the video to a chapter", { start, err });
    }
    pendingStart.current = v.readyState >= 1 ? null : start;
    if (focus) v.focus();
  }, []);

  /** Plays the film from where it stands. A refusal is logged with these words when `tell` has its name; nothing is shown. */
  const play = React.useCallback((words: string, tell: (name: string) => boolean) => {
    videoRef.current?.play()?.catch((err: unknown) => {
      if (tell(err instanceof DOMException ? err.name : "")) console.error(`[rello-ui.video-slot] ${words}`, { err });
    });
  }, []);

  const goOn = React.useCallback(
    (at: number, playing: boolean) => {
      seekTo(pendingStart.current ?? at, false);
      /* Any other refusal is the reader's own stop, or today's film failing too, which is as it is without a phone film. */
      if (playing) play("the browser asks for a press to play on", (name) => name === "NotAllowedError");
    },
    [play, seekTo],
  );
  const phone = usePhoneFilm(phoneFilm, title, videoRef, goOn);

  /* "Watch the video instead". Everything is asked for in the press: Safari refuses a start that comes later. */
  useIsoLayoutEffect(() => {
    if (!startRef) return;
    startRef.current = () => {
      play("the film didn't start at the press", (name) => name !== "AbortError"); // that one is the reader's own stop
      videoRef.current?.focus({ preventScroll: true });
      const lessMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      rootRef.current?.scrollIntoView?.({ block: "start", behavior: lessMotion ? "auto" : "smooth" });
    };
    return () => {
      startRef.current = null;
    };
  }, [play, startRef]);

  /* Once the video loads, a start asked for before then is applied (some engines drop a seek made before loading). */
  React.useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onMeta = () => {
      const start = pendingStart.current;
      pendingStart.current = null;
      if (start !== null && Math.abs(v.currentTime - start) > 0.25) {
        try {
          v.currentTime = start;
        } catch (err) {
          console.error("[rello-ui.video-slot] could not move the video to a chapter after loading", { start, err });
        }
      }
    };
    v.addEventListener("loadedmetadata", onMeta);
    return () => v.removeEventListener("loadedmetadata", onMeta);
  }, []);

  /* `#video-<chapter id>` on load (and when the hash changes): the video in view, at that chapter, not playing. An id we
   * don't have lands on the video itself, at 0, and so does `#video` alone (the browser's own jump to the slot, done here
   * as well, because a browser does not always make that jump to a slot drawn after the page loaded: WebKit, measured).
   * The slot always goes to 0 through the same seek as a chapter (so a start still pending is replaced too), including
   * after an earlier seek; it never plays. */
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    let frame = 0;
    const scrollToVideo = () => {
      const root = rootRef.current;
      if (root && typeof root.scrollIntoView === "function") root.scrollIntoView({ block: "start" });
    };
    /* The browser's own jump to the chapter's anchor (the button, under the video) runs at the page's load event, after
     * this effect, and would leave the video above the screen (Chrome, measured): so on a load-time hash, scroll again
     * once the page has loaded. */
    const afterLoad = () => {
      if (typeof window.requestAnimationFrame === "function") frame = window.requestAnimationFrame(scrollToVideo);
      else scrollToVideo();
    };
    const apply = () => {
      const hit = chapterFromHash(window.location.hash, chapters);
      if (hit === null) return;
      scrollToVideo();
      seekTo(hit === "slot" ? 0 : hit.startSeconds, false);
    };
    apply();
    const loading = document.readyState !== "complete" && chapterFromHash(window.location.hash, chapters) !== null;
    if (loading) window.addEventListener("load", afterLoad, { once: true });
    window.addEventListener("hashchange", apply);
    return () => {
      window.removeEventListener("hashchange", apply);
      window.removeEventListener("load", afterLoad);
      if (frame && typeof window.cancelAnimationFrame === "function") window.cancelAnimationFrame(frame);
    };
  }, [chapters, seekTo]);

  const transcript = Array.isArray(ready.transcript) ? ready.transcript : [];
  const listed = chapters.length > 0;
  return (
    <figure ref={rootRef} id={HELP_VIDEO_ANCHOR_ID} className={cn("rha-video-ready", className)}>
      <HelpStyles />
      {timed || listed ? <style data-rello-help-video-css="">{HELP_VIDEO_PLAYER_CSS}</style> : null}
      {timed ? (
        <p className="rha-vhead">
          <b>{copy.readyTitle}</b>
          <span aria-hidden="true">·</span>
          <time className="rha-vtime" dateTime={`PT${timed.seconds}S`}>
            <span aria-hidden="true">{timed.text}</span>
            <span className="rha-sr">{copy.runningTimeLabel(timed.seconds)}</span>
          </time>
        </p>
      ) : null}
      <style data-rello-help-strip-css="">{HELP_VIDEO_STRIP_CSS}</style>
      <noscript>
        <style>{".rha-vbar{display:none}"}</style>
      </noscript>
      {phoneFilm && phone.mark ? (
        <>
          <style data-rello-help-phone-film-css="">{helpVideoPhoneCss(phoneFilm)}</style>
          <noscript>
            <style>{".rha-vstage[data-phone-film] video{aspect-ratio:auto;max-height:none}"}</style>
          </noscript>
        </>
      ) : null}
      <div ref={stageRef} className="rha-vstage" data-phone-film={phone.mark} data-strip={hasStrip ? "" : undefined} data-full={full.withStrip ?? undefined}>
        <video
          ref={videoRef}
          controls
          controlsList={hasStrip && full.can ? "nofullscreen" : undefined}
          playsInline
          preload="none"
          src={phoneFilm && phone.on ? phoneFilm.src : src}
          poster={(phoneFilm && phone.on ? phoneFilm.poster : poster) ?? undefined}
          aria-label={copy.videoLabel(title)}
        >
          <track key={captionFile.track.key} kind="captions" src={captionFile.track.src} srcLang="en" label={copy.captionsLabel} default={strip.on} />
        </video>
        {hasStrip ? (
          <div ref={stripRef} className="rha-vbar">
            <div className="rha-vcap">
              <p className="rha-vcap-now">{captionLines(strip.on ? strip.due : [])}</p>
              {strip.groups.map((lines, i) => (
                <p key={i} className="rha-vcap-room" aria-hidden="true">
                  {captionLines(lines)}
                </p>
              ))}
            </div>
            {full.withStrip === "film-and-strip" ? null : (
              <div className="rha-vbtns" style={enhanced ? undefined : { visibility: "hidden" }}>
                <StripButton film={videoRef} aria-pressed={strip.on} onClick={strip.toggle}>
                  {strip.on ? copy.captionsOn : copy.captionsOff}
                </StripButton>
                {full.can || !enhanced ? (
                  <StripButton film={videoRef} buttonRef={fullButtonRef} onClick={full.toggle}>
                    {full.withStrip ? copy.exitFullScreen : copy.fullScreen}
                  </StripButton>
                ) : null}
              </div>
            )}
          </div>
        ) : null}
      </div>
      {listed ? (
        <nav className="rha-vchaps" aria-labelledby={`${uid}-chapters`}>
          <p className="rha-vchaps-h" id={`${uid}-chapters`}>
            {copy.chapters}
          </p>
          <ol>
            {chapters.map((c) => {
              const at = formatHelpVideoTime(c.startSeconds) ?? "";
              const id = helpVideoChapterAnchorId(c.id);
              const label = copy.chapterLabel(c.title, at);
              const inner = (
                <>
                  <span className="rha-vchap-t" aria-hidden="true">
                    {at}
                  </span>
                  <span aria-hidden="true">{c.title}</span>
                </>
              );
              return (
                <li key={c.id}>
                  {enhanced ? (
                    <button type="button" id={id} className="rha-vchap" aria-label={label} onClick={() => seekTo(c.startSeconds, true)}>
                      {inner}
                    </button>
                  ) : (
                    <a id={id} className="rha-vchap" href={`#${id}`} aria-label={label}>
                      {inner}
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      ) : null}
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

export function VideoSlot({ video, title, copy: copyIn, className, startRef }: VideoSlotProps) {
  const copy = resolveHelpCopy(VIDEO_SLOT_DEFAULT_COPY, copyIn);
  const ready = video && typeof video === "object" && video.status === "ready" ? video : null;
  const drawn = readHelpReadyVideo(video);
  const poster = ready && ready.poster !== undefined ? safeHelpHref(ready.poster) : null;
  const broken = !!ready && !drawn;
  const unknown = !!video && typeof video === "object" && video.status !== "ready" && video.status !== "coming-soon";
  const shown = drawn !== null;

  const duration = readHelpVideoDuration(ready ? ready.durationSeconds : undefined);
  const chapterRead = readHelpVideoChapters(ready ? ready.chapters : undefined, duration.status === "ok" ? duration.seconds : null);
  /* Keyed on the list's content, so a parent re-render with an equal (new) array does not re-run the hash effect. */
  const chaptersKey = chapterRead.status === "ok" ? JSON.stringify(chapterRead.chapters) : "";
  const chapters = React.useMemo<HelpVideoChapter[]>(() => (chaptersKey ? (JSON.parse(chaptersKey) as HelpVideoChapter[]) : []), [chaptersKey]);
  const durationStatus = duration.status;
  const durationValue = duration.status === "invalid" ? duration.value : undefined;
  const phoneRead = readHelpVideoPhone(ready ? ready.phone : undefined);
  const phoneStatus = phoneRead.status;
  const chapterProblem = chapterRead.status === "invalid" ? chapterRead.reason : null;

  /* The chapters are links until this runs (server render, no script); then they are buttons. */
  const [enhanced, setEnhanced] = React.useState(false);
  /* The reader's own choice, for every film they come to here. */
  const captionsOn = React.useRef(true);
  const logged = React.useRef(new Set<string>());
  const uid = React.useId();

  React.useEffect(() => {
    if (broken) console.error("[rello-ui.video-slot] video or captions address not allowed; no video shown", { title });
    if (unknown) console.error("[rello-ui.video-slot] unknown video status; no video shown", { title, status: (video as { status?: unknown }).status });
  }, [broken, unknown, title, video]);

  /* Logged once per slot and value: a running time that is present but not usable, and a chapter list that was dropped.
   * An absent duration (a bundle from before R-111) and an absent or empty chapter list are normal and are not logged. */
  React.useEffect(() => {
    if (!shown) return;
    const once = (key: string, log: () => void) => {
      if (logged.current.has(key)) return;
      logged.current.add(key);
      log();
    };
    if (durationStatus === "invalid")
      once(`d:invalid:${title}:${String(durationValue)}`, () =>
        console.error("[rello-ui.video-slot] durationSeconds is not a whole number of seconds above 0; no running time shown", { title, durationSeconds: durationValue }),
      );
    if (chapterProblem !== null)
      once(`c:${title}:${chapterProblem}`, () => console.error("[rello-ui.video-slot] chapters break the contract; chapter list dropped, video kept", { title, reason: chapterProblem }));
    if (phoneStatus === "invalid")
      once(`p:${title}`, () => console.error("[rello-ui.video-slot] the phone film can't be used; today's film shown", { title, phone: ready?.phone }));
  }, [shown, durationStatus, durationValue, chapterProblem, phoneStatus, title]);

  React.useEffect(() => {
    setEnhanced(true);
  }, []);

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
  if (!drawn) return null;
  return (
    <Film
      key={drawn.src}
      ready={drawn.ready}
      src={drawn.src}
      captions={drawn.captions}
      poster={poster}
      phoneFilm={phoneRead.status === "ok" ? phoneRead.film : null}
      timed={duration.status === "ok" ? duration : null}
      chapters={chapters}
      title={title}
      copy={copy}
      className={className}
      uid={uid}
      enhanced={enhanced}
      captionsOn={captionsOn}
      startRef={startRef}
    />
  );
}
