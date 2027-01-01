/**
 * The room below a page (HELP PAGES R-234 to R-240; v3.6.0 a phone's, v3.7.0 at every width, never on paper): one sum for
 * everything of this package that lies over the page's end.
 *
 * The Setup Guide and the help bubble each say how far up from the bottom they reach. The page gets the taller of the
 * two, never both, in one place: below `<SetupGuideLayout>`'s content when the page has one, otherwise below `<body>`. It
 * is a margin, outside the box, so nothing in the box gets smaller by it; the box's own margin is kept and comes back.
 *
 * Internal: exported from neither entry. Module state, so only the client bundle may carry it.
 */
interface Ask {
  px: number;
  /** Given on every page (the guide's open card), not only on one that is longer than the window. */
  always: boolean;
}

const asks = new Map<string, Ask>();
const layouts: HTMLElement[] = [];
/** What is written now: where, what stood there before, the box's own margin in px, and for which window width. */
let written: { el: HTMLElement; before: { marginBottom: string; paddingBottom?: string }; own: number; vw: number } | null = null;
/** Two empty elements, on the page while anybody asks: the window with a phone's bars away, and the end of the body. */
let ruler: HTMLElement | null = null;
let bodyEnd: HTMLElement | null = null;
/** The last look: the window's height, the large window's (0: nobody has looked yet), the content's end, and the answer. */
let lastInner = 0, lastLarge = 0, lastEnd = 0, longer = false;
/** What the box's own margin is written in, for paper. The colon ends the name: another that begins like it isn't ours. */
const OWN = "--rello-ui-page-own-end";
let observer: ResizeObserver | null = null;

/**
 * Is the page longer than the window? One that isn't gets no room: a full-height screen that scrolls inside itself would
 * scroll twice. What counts is where the content ends, wherever it is scrolled to: an empty element, the last one in
 * there. Our room is below it and takes nothing from it, so the room never changes the answer. Unknown (0) counts as longer.
 */
function isLonger(el: HTMLElement): boolean {
  const mark = el.lastElementChild!;
  let end = mark.getBoundingClientRect().top;
  for (let p = mark.parentElement; p; p = p.parentElement) end += p.scrollTop;
  const inner = window.innerHeight, large = ruler!.offsetHeight;
  const moved = end - lastEnd, by = inner - lastInner;
  // Taken for a phone's or tablet's address bar over a page made of dvh: the same page, the same answer. Such a bar leaves
  // the large window (100lvh) alone, a window dragged by its edge doesn't. The end has to have moved as well, and as far;
  // less than half a pixel is rounding. Everything else is decided anew, and so is a large window that reads 0.
  const bar = by !== 0 && large > 0 && large === lastLarge && Math.abs(moved) > 0.5 && Math.abs(moved - by) <= 1;
  if (!bar) longer = end <= 0 || end > large + 1;
  [lastInner, lastLarge, lastEnd] = [inner, large, end];
  return longer;
}

/** A guide page has room of its own (`.rha-page`): all but 16px of it count where only padding lies between it and the end. */
function articlesPart(el: HTMLElement): number {
  const below = (n: Element) => parseFloat(window.getComputedStyle(n).paddingBottom) || 0;
  const article = Array.from(el.querySelectorAll(".rha-page")).filter((a) => a.getBoundingClientRect().height > 0).pop();
  if (!article) return 0;
  let end = article.getBoundingClientRect().bottom;
  for (let p = article.parentElement!; p !== el; p = p.parentElement!) end += below(p);
  return Math.abs(el.lastElementChild!.getBoundingClientRect().top - end) <= 1 ? below(article) - 16 : 0;
}

function takeOff(): void {
  if (!written) return;
  Object.assign(written.el.style, written.before);
  written.el.style.removeProperty(OWN);
  written = null;
}

function write(): void {
  const given = Array.from(asks.values());
  const tallest = Math.max(0, ...given.map((a) => a.px));
  const el = layouts[layouts.length - 1] ?? document.body;
  // The box's own margin is read once per place and window width: to read it ours has to come off.
  if (written && (tallest === 0 || written.el !== el || written.vw !== window.innerWidth)) takeOff();
  if (tallest === 0) return;
  // A router puts the next page at the body's end, behind the mark.
  if (el === document.body && el.lastElementChild !== bodyEnd) el.appendChild(bodyEnd!);
  const room = isLonger(el) || given.some((a) => a.always) ? Math.max(0, tallest - articlesPart(el)) : 0;
  if (room === 0) takeOff();
  else {
    if (!written) {
      const { marginBottom } = el.style, own = parseFloat(window.getComputedStyle(el).marginBottom) || 0;
      written = { el, before: el === document.body ? { marginBottom } : { marginBottom, paddingBottom: el.style.paddingBottom }, own, vw: window.innerWidth };
      el.style.setProperty(OWN, `${own}px`); // what a printed page has (watch)
    }
    el.style.marginBottom = `${written.own + room}px`;
    // An app's own room on the layout's content gives way, as it did when only the guide wrote there.
    if (el !== document.body) el.style.paddingBottom = "0px";
  }
}

/** Look again when the page or the window changes (late data, the next page), for as long as anybody asks. */
function watch(): void {
  if (asks.size === 0) {
    observer?.disconnect();
    ruler?.remove();
    bodyEnd?.remove();
    observer = ruler = bodyEnd = null;
    lastLarge = 0;
  } else if (!ruler) {
    ruler = document.createElement("div");
    ruler.style.cssText = "position:fixed;top:0;visibility:hidden;pointer-events:none;height:100vh";
    ruler.style.height = "100lvh"; // a browser that doesn't know lvh keeps 100vh
    ruler.appendChild(document.createElement("style")).textContent = `@media print{:where([style*='${OWN}:']){margin-bottom:var(${OWN})!important}}`;
    document.documentElement.appendChild(ruler);
    bodyEnd = document.createElement("div");
    bodyEnd.setAttribute("aria-hidden", "true");
    if (typeof ResizeObserver === "undefined") return;
    observer = new ResizeObserver(() => void requestAnimationFrame(write));
    // The body too when a layout gets the room: what stands above the layout moves its content without changing its size.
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

/** The page's content that takes the room instead of `<body>`, for as long as it is there. Its last child is an empty element. */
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
