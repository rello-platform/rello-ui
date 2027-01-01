/**
 * The room below a phone's page (v3.6.0, HELP PAGES R-234 to R-237): one sum for everything of this package that lies over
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
/** The page as it was after the last write, and the answer that holds for as long as it is that page. */
let seen: (Look & { longer: boolean }) | null = null;
/** The window with a phone's bars away: a hidden measure that stands on the page while anybody asks. */
let ruler: HTMLElement | null = null;
let observer: ResizeObserver | null = null;
let frame = 0;

interface Look {
  large: number;
  inner: number;
  length: number;
}

/** Everything the element could be scrolled in; the document is the last of them. */
function around(el: HTMLElement): Element[] {
  return el.parentElement ? [el.parentElement, ...around(el.parentElement)] : [];
}

const paddingOf = (el: Element) => parseFloat(window.getComputedStyle(el).paddingBottom) || 0;

/**
 * The page's length is the lower edge of the element that gets the room, wherever it is scrolled to, less our room and
 * less a guide page's own (the two change places). What hangs out over that edge counts for nothing. Unknown = endless.
 * Nor does an app's own padding for the layout's content count: our room stands in its place.
 */
function look(el: HTMLElement): Look {
  const edge = around(el).reduce((n, p) => n + p.scrollTop, el.getBoundingClientRect().bottom);
  const article = document.querySelector(".rha-page");
  const room = written?.room ?? (el === document.body ? 0 : paddingOf(el));
  const length = edge > 0 ? edge - room - (article ? paddingOf(article) : 0) : Infinity;
  return { large: ruler?.offsetHeight ?? 0, inner: window.innerHeight, length };
}

/** Still the page the answer was given for, or the same one (made of dvh) after a phone's address bar has moved. */
function isSame(a: Look, b: Look): boolean {
  const grew = b.length - a.length;
  return a.large === b.large && (Math.abs(grew) <= 1 || Math.abs(grew - (b.inner - a.inner)) <= 1);
}

const isLonger = (page: Look) => page.length > page.large + 1;

function takeOff(): void {
  if (!written) return;
  written.el.style.paddingBottom = written.before;
  written.el.style.removeProperty(ROOM_VAR);
  written = null;
}

/**
 * A page that isn't longer than the window gets no room: a full-height screen that scrolls inside itself would scroll
 * twice. Our own writing can't turn the answer round: what the page measures after a write is kept with the answer, and
 * only a page that changes is asked about. A page stretched or fixed to more than the window takes the room in and grows
 * by less, so with the room on, "longer" is sure; "not longer" is asked again with the room off, before anything is
 * drawn. The browser may cut the reader's place back in that moment: it is put back, only when it has moved.
 */
function write(): void {
  const given = Array.from(asks.values());
  const tallest = Math.max(0, ...given.map((a) => a.px));
  const el = layouts[layouts.length - 1] ?? document.body;
  const places = written ? around(el).map((p) => [p, p.scrollTop] as const) : [];
  // Its own padding is read once per place and window width, not on every change of the room: to read it ours has to come
  // off, and the browser would cut the scroll back to the shorter page in that moment.
  if (written && (written.el !== el || written.vw !== window.innerWidth)) {
    takeOff();
    seen = null;
  }
  const now = tallest > 0 && !given.some((a) => a.always) ? look(el) : null;
  const same = now && seen && isSame(seen, now);
  if (!now) seen = null;
  else if (!same) {
    let longer = isLonger(now);
    if (!longer && written) {
      takeOff();
      longer = isLonger(look(el));
    }
    seen = { ...now, longer };
  }
  const room = seen && !seen.longer ? 0 : tallest;
  if (same && room === (written?.room ?? 0)) {
    if (Math.abs(now.length - seen!.length) > 1) seen = { ...now, longer: seen!.longer }; // it has followed the bar
    return;
  }
  if (room === 0) takeOff();
  else if (written?.room !== room) {
    // On the layout's content an app's own rule gives way, as it did when only the guide wrote there.
    written ??= { el, before: el.style.paddingBottom, own: el === document.body ? paddingOf(el) : 0, vw: window.innerWidth, room };
    written.room = room;
    el.style.paddingBottom = `${written.own + room}px`;
    el.style.setProperty(ROOM_VAR, `${room}px`);
  }
  if (seen) seen = { ...look(el), longer: seen.longer };
  if (room > 0) for (const [p, top] of places) if (p.scrollTop !== top) p.scrollTo({ top, behavior: "instant" });
}

/** Look again when the page or the window changes (late data, the next page), for as long as anybody asks. */
function watch(): void {
  if (asks.size === 0) {
    observer?.disconnect();
    ruler?.remove();
    observer = ruler = null;
  } else if (!ruler) {
    ruler = document.createElement("div");
    ruler.style.cssText = "position:fixed;top:0;visibility:hidden;pointer-events:none;height:100vh";
    ruler.style.height = "100lvh"; // a browser that doesn't know lvh keeps 100vh
    document.documentElement.appendChild(ruler);
    if (typeof ResizeObserver === "undefined") return;
    observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(write);
    });
    // The body too when a layout gets the room: what stands above the layout moves its edge without changing its size.
    for (const el of [ruler, document.body, ...layouts]) observer.observe(el);
  }
}

/** How far up from the window's bottom this widget reaches, in px; 0 = it asks for nothing now. */
export function askPageRoom(id: string, px: number, always = false): void {
  if (px > 0) asks.set(id, { px, always });
  else if (!asks.delete(id)) return;
  watch();
  write();
}

/** The page's content that takes the room instead of `<body>`, for as long as it is on the page. */
export function takePageRoom(el: HTMLElement): () => void {
  layouts.push(el);
  observer?.observe(el);
  write();
  return () => {
    layouts.splice(layouts.indexOf(el), 1);
    observer?.unobserve(el);
    write();
  };
}
