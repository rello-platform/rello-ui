/**
 * The room below a phone's page (v3.6.0, HELP PAGES R-234 to R-236): one sum for everything of this package that lies over
 * the page's end.
 *
 * The Setup Guide and the help bubble each say how far up from the bottom they reach. The page gets the taller of the
 * two, never both, in one place: on `<SetupGuideLayout>`'s content when the page has one, otherwise on `<body>`, on top
 * of its own padding, which comes back. The same number stands there as `--phone-page-room`, so that a guide page's own
 * room for the help button (`.rha-page`, in the help entry) is not there twice.
 *
 * Internal: exported from neither entry. Module state, so only the client bundle may carry it.
 */
const ROOM_VAR = "--phone-page-room";

interface Ask {
  px: number;
  /** Given on every page (the guide's open card), not only on one that is longer than the window. */
  always: boolean;
}

const asks = new Map<string, Ask>();
const layouts: HTMLElement[] = [];
/** What is written now: where, what stood there before, the body's own padding in px, and for which window width. */
let written: { el: HTMLElement; before: string; own: number; vw: number; room: number } | null = null;
let large = { vw: -1, height: 0 };
let observer: ResizeObserver | null = null;
let frame = 0;

/** The height of the window with a phone's bars away. `innerHeight` changes as the reader scrolls: the room must not. */
function largeWindow(): number {
  if (large.vw !== window.innerWidth) {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;visibility:hidden;height:100vh";
    probe.style.height = "100lvh"; // a browser that doesn't know lvh keeps 100vh
    document.documentElement.appendChild(probe);
    large = { vw: window.innerWidth, height: probe.offsetHeight };
    probe.remove();
  }
  return large.height;
}

/**
 * Is the page, without our room, longer than the window? One that isn't gets none: a full-height screen that scrolls
 * inside itself would scroll twice. A guide page's own room is left out as well: it changes places with this one, and a
 * page about as long as the window would otherwise get the room and lose it again without end. Unknown counts as longer.
 */
function isLonger(): boolean {
  const page = document.documentElement.scrollHeight;
  const article = document.querySelector(".rha-page");
  const own = article ? parseFloat(window.getComputedStyle(article).paddingBottom) || 0 : 0;
  return !page || !largeWindow() || page - own - (written?.room ?? 0) > largeWindow() + 1;
}

function write(): void {
  const given = Array.from(asks.values());
  const tallest = Math.max(0, ...given.map((a) => a.px));
  const room = tallest === 0 || isLonger() ? tallest : Math.max(0, ...given.map((a) => (a.always ? a.px : 0)));
  const el = layouts[layouts.length - 1] ?? document.body;
  const vw = window.innerWidth;
  // Its own padding is read once per place and window width, not on every change of the room: to read it ours has to come
  // off, and the browser would cut the scroll back to the shorter page in that moment.
  if (written && (room === 0 || written.el !== el || written.vw !== vw)) {
    written.el.style.paddingBottom = written.before;
    written.el.style.removeProperty(ROOM_VAR);
    written = null;
  }
  if (room === 0 || written?.room === room) return;
  // On the layout's content an app's own rule gives way, as it did when only the guide wrote there.
  written ??= { el, before: el.style.paddingBottom, own: el === document.body ? parseFloat(window.getComputedStyle(el).paddingBottom) || 0 : 0, vw, room };
  written.room = room;
  el.style.paddingBottom = `${written.own + room}px`;
  el.style.setProperty(ROOM_VAR, `${room}px`);
}

/** Decide again when the page's length changes (late data, the next page), for as long as anybody asks. */
function watch(): void {
  if (asks.size === 0) {
    observer?.disconnect();
    observer = null;
    cancelAnimationFrame(frame);
  } else if (!observer && typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(write);
    });
    observer.observe(document.body);
  }
}

/** How far up from the window's bottom this widget reaches, in px; 0 = it asks for nothing now. */
export function askPageRoom(id: string, px: number, always = false): void {
  if (px > 0) asks.set(id, { px, always });
  else if (!asks.delete(id)) return;
  write();
  watch();
}

/** The page's content that takes the room instead of `<body>`, for as long as it is on the page. */
export function takePageRoom(el: HTMLElement): () => void {
  layouts.push(el);
  write();
  return () => {
    layouts.splice(layouts.indexOf(el), 1);
    write();
  };
}
