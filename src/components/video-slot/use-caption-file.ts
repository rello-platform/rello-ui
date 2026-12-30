import * as React from "react";

/*
 * The caption file of a video, as an address its <track> can load (v3.0.1, HELP PAGES 540).
 *
 * A browser may refuse a <track> from another site unless its <video> is marked `crossorigin`, and a film marked so stops
 * when its own answer lacks the header. So the film is never marked: the page reads the caption file itself and hands the
 * track an object URL, which is the page's own.
 *
 *   - `cache: "reload"` asks the host every time. A caption file is kept for a year, and a copy kept from an answer that
 *     had no Access-Control-Allow-Origin would be refused for as long. Cost: one read of about 1 KB each time the slot is
 *     put on a page or gets another address (not on a re-render). The browser's own first load of the track may add one.
 *   - While the file is read the track has no address. WebKit holds the film until its track has loaded or failed, so an
 *     address that never answers would hold it too. The track itself stays: taken away while WebKit waits for it, it leaves
 *     the film waiting for good.
 *   - What was read goes on a new track (a new key), because WebKit lets the load of an earlier address overwrite a later one.
 *     So does another address, on the page's own site too: on a track that had one before, Firefox does not load it, and
 *     Chromium and WebKit keep the earlier file while captions are off. The old track loses its address first, then goes.
 *   - A file that can't be used: no captions, one console.error with the article's title. When the browser itself refuses
 *     the read (a TypeError: no header, or no connection), a new track gets the address, because WebKit loads a track
 *     from another site without the header.
 *   - A file on the page's own site stays with the track, as the server wrote it.
 */

/** How long the whole file may take. */
export const CAPTION_READ_LIMIT_MS = 15_000;

/** A WebVTT file starts with this word, alone or followed by white space (response.text() has dropped a byte order mark). */
const WEBVTT = /^WEBVTT(?:[ \t\r\n]|$)/;

function isOwnSite(address: string): boolean {
  try {
    return new URL(address, window.location.href).origin === window.location.origin;
  } catch {
    return false; // not an address: the read below fails and says so
  }
}

async function readCaptionFile(address: string, signal: AbortSignal): Promise<Blob> {
  const response = await fetch(address, { mode: "cors", credentials: "omit", cache: "reload", signal });
  if (!response.ok) throw new Error(`the host answered ${response.status}`);
  const text = await response.text();
  if (!WEBVTT.test(text)) throw new Error(text.trim() === "" ? "the file is empty" : "the file is not WebVTT");
  return new Blob([text], { type: "text/vtt" });
}

/** What the <track> gets: a new `key` is a new element. The key is the file's address, until what was read has one of its own. */
export interface CaptionTrack {
  key: string;
  src: string | undefined;
}

export interface CaptionFile {
  track: CaptionTrack;
  /** "reading": not known yet · "given": the track has its last address, and its own load decides · "failed": no captions come. */
  state: "reading" | "given" | "failed";
}

/**
 * The <track> of a caption file, and whether captions can still come: the file's own address on the server, in the first render and for a file on the page's
 * own site; no address while a file from another site is read, or when it can't be used; then a new track with the object URL.
 */
export function useCaptionFile(address: string | null, title: string): CaptionFile {
  const [read, setRead] = React.useState<({ address: string } & CaptionFile) | null>(null);
  const titleRef = React.useRef(title);
  React.useEffect(() => {
    titleRef.current = title;
  }, [title]);

  React.useEffect(() => {
    if (address === null) return;
    if (isOwnSite(address)) {
      setRead({ address, track: { key: address, src: address }, state: "given" });
      return;
    }
    const abort = new AbortController();
    let objectUrl: string | null = null;
    let over = false; // read, failed, out of time or left: nothing that comes later counts
    const fail = (reason: unknown) => {
      if (over) return;
      over = true;
      clearTimeout(limit);
      console.error("[rello-ui.video-slot] the caption file could not be read", { title: titleRef.current, captions: address, reason });
      const ownLoad = reason instanceof TypeError;
      setRead({ address, track: ownLoad ? { key: "own-load", src: address } : { key: address, src: undefined }, state: ownLoad ? "given" : "failed" });
    };
    const limit = setTimeout(() => {
      fail(`no whole file after ${CAPTION_READ_LIMIT_MS / 1000} seconds`);
      abort.abort();
    }, CAPTION_READ_LIMIT_MS);

    setRead({ address, track: { key: address, src: undefined }, state: "reading" });
    readCaptionFile(address, abort.signal)
      .then((file) => {
        if (over) return;
        objectUrl = URL.createObjectURL(file);
        over = true;
        clearTimeout(limit);
        setRead({ address, track: { key: objectUrl, src: objectUrl }, state: "given" });
      })
      .catch(fail);

    return () => {
      over = true;
      clearTimeout(limit);
      abort.abort();
      if (objectUrl !== null) URL.revokeObjectURL(objectUrl);
      setRead(null); // or the same address, shown again later, would get the revoked URL
    };
  }, [address]);

  if (read === null) return { track: { key: address ?? "", src: address ?? undefined }, state: "reading" };
  return read.address === address ? read : { track: { key: read.track.key, src: undefined }, state: "reading" };
}
