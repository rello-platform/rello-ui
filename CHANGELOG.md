# Changelog

All notable changes to `@rello-platform/ui` are documented here.

This project adheres to [SemVer](https://semver.org/) and the change-class
guidance in `CLAUDE.md` § Publishing convention.

## v3.8.0 — 2027-01-01

**"Watch the video instead (1:34)" under a guide's title** (HELP PAGES 638).

- **A guide with a video says so beside its reading time.** One press brings the video into view and plays it, with sound and captions as the video's own play button gives them, and on a phone the film made for it. Pressed while the film plays, it goes there and plays on.
- **Nothing else moves:** the steps stay first and the video stays after them. On a phone the line has a row of its own; on a wide page it stands beside the reading time, and a plan badge that shared that row goes one row down.
- **Only for a video that is shown.** A guide without one, or with one that is still to come, is as it was, to the pixel. A video without a readable running time has the words alone.
- **A browser that refuses to start the film:** the reader stands at the video with its play button, and the refusal is logged. `#video` in an address goes to the video as before and plays nothing. Until the page's script runs, the line is a link there.
- It is 44 px to touch, a plain button for the keyboard, goes there without a smooth scroll for a reader who asked for less motion, and isn't printed.
- **The room below a page (v3.7.0):** a large window that can't be measured is never taken for the one before it. Such a page counts as longer than the window.

**New, both optional:** `watchInstead` in `videoCopy` (the line's words) and `startRef` on `VideoSlot` (holds the film's start while a film is shown).

**What each app does:** pin `#v3.8.0`, which holds v3.7.0 as well. Read "What each app does" there.

## v3.7.0 — 2027-01-01

**A page ends clear of the help button and the small guide button at every width** (HELP PAGES 636).

- **Wide pages end later: by 72 px with the help button alone, by 132 px with the Setup Guide minimized and the help button above it, by 64 px with the minimized guide and no help button.** That is the room v3.6.0 gave at 640 px and below, now on tablets and computers too, measured from where the buttons stand. It is meant, not a fault.
- **Guide open beside the page:** the help button's own room only. A phone's open card is as before: it has its room on every page, also on one that fits the window.
- **Everything else of the buttons' room is as in v3.6.0:** only a page whose content ends below the window gets it, one sum for both buttons, `margin-bottom` alone, a guide's page keeps its own 88 px. At 640 px and below the screen is as it was, but for the next line.
- **The window made taller or smaller, a pixel at a time:** the page is looked at anew each time, so the room goes when the whole page fits and is there when it no longer does. The last answer stays only when the change is taken for a phone's or tablet's address bar: the page's end moves as far as the window does, and the large window (`100lvh`) measures the same as before.
- **A screen that scrolls inside itself** and is one window high gets none: the room goes nowhere, and what lies under a button at the end of such a box still does. Where such a box stands below other things, so that the page scrolls as well, the page's end gets the room, and a page that had its buttons clear already scrolls that much further.
- **On paper:** a printed page has its own margin only, and the round help button and the small guide button are no longer printed over its words. An open guide card and an open help panel print as before.
- **The help button's room while its panel is open** stays at every width. A phone turned on its side keeps its room.
- The body's own `padding-bottom` is no longer read; it was never written. While the room is there, the element that has it carries a custom property of ours, `--rello-ui-page-own-end`.
- **The client file's size:** 366,057 (v3.6.0) → 366,349 minified bytes, ceiling 366,400: the room at every width and the rules for paper.

**What each app does:** pin `#v3.7.0`. An app that pads its own page's end for the round help button on a wide screen takes that padding out in the same change, or the room is there twice. The notes of v3.6.0 on `:last-child` and `gap` hold at every width.

## v3.6.0 — 2027-01-01

**On a phone a page ends above the round help button, also when it is alone** (HELP PAGES 625).

- **Room for the help button alone.** At 640 px and below the page gets room below its end as tall as the round button reaches, measured from where it stands: the app's `bottomOffset` and the safe area are in it. It stays while the panel is open, and goes when the bubble leaves the page or its button isn't drawn. Wider than a phone nothing changes.
- **One sum with the Setup Guide's room, in one place:** the taller of the two, below `<SetupGuideLayout>`'s content when the page has one (also when the bubble is drawn outside it), otherwise below `<body>`. It is a `margin-bottom` now, added to the element's own (was `padding-bottom`), so nothing in the box gets smaller. An app's own `padding-bottom` on the layout's content still gives way while the room is there, and comes back; the body's is never touched.
- **Only a page whose content ends below the window gets the button's room, and the minimized guide's** (the open card's stays as it was). A screen that is one window high and scrolls inside itself no longer scrolls twice (but see "Looked at again"). The end of the content is where an empty last element stands, above the room; the window is the large one (`100lvh`).
- **A guide's page keeps its own 88 px** and the safe area. Where only padding lies between it and the end, the room is that much smaller, less 16 px of air; else the page gets the whole room.
- **No room:** a page that fits the window, so a last line under the button stays there, and what hangs out over its end. Without the layout, a `<body>` of a fixed height that its content runs out of may gain none.
- **Looked at again** when the page's box or the window changes its size. Until then the last answer stays: where content changes inside a box taller than it, or a page follows a phone's address bar later.
- **The bubble's saved draft and a server render.** On a server nothing is read, kept for the next request, or logged. In the browser it is as before.
- **The client file's size** is checked in minified bytes; it was the compressed size, which depends on the machine. With the check's own minifier: 363,457 (v3.5.0) → 366,057, ceiling 366,200.

**What each app does:** pin `#v3.6.0`. An app that pads its own page's end for the round help button on a phone takes that padding out in the same change, or the room is there twice. The layout's content, or without the layout the `<body>`, has one more, empty last child: look for rules on its children (`:last-child`) and for a `gap`, which it adds once.

## v3.5.0 — 2026-12-31

**Small screens: the end of a page is in sight, and a picture's words are easy to read** (HELP PAGES 622).

- **The Setup Guide, minimized on a phone.** The page gets room below its end for the corner button, alone or with its X, and for the help button above it, the way it gets room for the open card: on `<SetupGuideLayout>`'s content, or on `<body>` without it. For content that scrolls with the page, the last line can then be scrolled clear of both. The safe area and `--setup-guide-bottom-bar` are in that room once. It stands still while the button's words change, and minimizing or opening the guide goes from one room straight to the other. A guide that is closed, hidden or not there has no room, and wider than a phone nothing changes.
- **A guide's page ends with room** for a round help button at every width; it was 1024 px and below. The panel has none, as before.
- **The words under an opened picture** stand on a solid dark ground that goes across the screen, from just under the picture to the lower edge. Their size and place are what they were.
- **A phone film that fails while the page keeps the slot out of sight** is handled once under React's StrictMode too: one `console.error`, one change of source, and only the other film is told to play.
- **The opened picture keeps the reader's place** on a side they didn't move along, over any number of moves along the other, after a layout that cut that side short.

**What each app does:** pin `#v3.5.0`. An app that pads its own page's end for the minimized guide on a phone takes that padding out in the same change, or the room is there twice.

## v3.4.0 — 2026-12-31

**A phone plays the help film made for a phone** (HELP PAGES 602). A ready video may carry `phone`: the address and the still of an upright film, with its measured width and height. It has the same sound, length, captions and chapters.

- **Under 640 px `VideoSlot` plays the phone film**, with its still. From 640 px up it plays the film it played before. The width is asked once per film, when the film is first shown: turning the phone or changing the window's width never swaps it.
- **Everything around the film is as before:** captions, chapters, the running time, full screen, `#video` and `#video-<chapter>`, the transcript.
- **Nothing on the page moves when the script starts.** The server's HTML holds the phone film's room by a width rule. A phone held sideways shows the whole film, no higher than the screen.
- **A phone film that can't be loaded gives way to the other one**, once, at the same second, and plays on if it was playing, also when it failed while the page kept the slot out of sight (Suspense). One `console.error` says so.
- **What belongs to a film ends with it.** When another guide's film comes into the same slot, a chapter asked for in the guide before, a failure or a film started early has no say in it. Captions a reader turned off stay off, as before.
- **A `phone` that isn't usable** (an address that isn't a whole `http(s)` one with a host, a missing still, a size that is no number above 0) is left out, with one `console.error`. A video without `phone` is normal and says nothing; its HTML is what it was.
- **On a page the server wrote** the HTML names the computer's film, because a server doesn't know the width. A phone then fetches the computer's still as well as its own. A slot the app draws itself fetches only its own. A film started before the page's script runs is not swapped, because the change could be heard. Without script a phone gets the film it got before.
- **New in the root entry:** `readHelpVideoPhone` and the types `HelpVideoPhone` and `HelpVideoPhoneFilm`. `HelpReadyVideo` gains the optional `phone`.

**The opened picture keeps its place better:**

- The computer picture that takes a phone picture's place at 1280 px starts at its top left, or at its outline.
- A reader who went to an edge of the picture is at that edge again after a change of width. A side they didn't move along keeps its place.
- One move straight after a layout change that no resize announced is kept.

**What each app does:** pin `#v3.4.0`, together with `@rello-platform/help-content` 0.8.0 or later. An older loader leaves the phone film's addresses relative, and the slot then plays the computer's film. An app with a Content-Security-Policy needs nothing new: the phone films come from the same host.

## v3.3.0 — 2026-12-30

**Small screens** (HELP PAGES 589): the opened step picture is larger than the screen and can be moved around, "Tap to enlarge" stands under the picture, and a guide ends with room below it.

- **Below 1280 px the opened picture is large.** It sits in a box that scrolls both ways, by finger, wheel, trackpad or the arrow keys. A desktop picture is drawn 1,800 px wide and a phone picture 500 px, never wider than its file, by the file's own measures once it has loaded. It opens with its first outline in the middle, or at the top left when it has none. From 1280 px up the picture is the size it was in v3.1.0, and opens with its first outline in sight.
- **"Whole picture" / "Full size"**, one button of at least 44 px, shows all of it and goes back to the same place. Turning the phone or changing the window's width keeps the place the reader is looking at, on both sides of 1280 px.
- **Below 640 px a picture with a phone version opens as that version,** the one the reader pressed. Phone pictures carry no outlines. Where the window is widened to 1280 px or more, or the phone file can't be loaded, the computer picture takes its place and starts as if just opened.
- **A box smaller than its picture can be focused and has a name, at every width,** so the arrow keys move the picture. Below 1280 px Tab goes round the close button, the size button and the box. Escape, the close button, the caption, the return of focus and pinch to zoom work as before.
- **"Tap to enlarge" stands under the picture** at every width. Picture and label together are still the button.
- **The meaning of a word** stays whole: inside the page's own width (also on a phone, whose browser counts a wider window while the popover is out) and inside any box around it that cuts off what runs past it, such as the Help tab's panel on a computer. It is never wider than that room, is measured again when the window's width changes while it is open, and is placed the same way every time it opens.
- **A guide's page ends with room** for a round help button at 1024 px and below (the article page only, not the panel).
- **Full screen:** a refusal that arrives once film and strip already fill the screen (the second of two quick presses) leaves "Exit full screen" in place.
- **`StepScreenshotCopy` gains** `wholePicture`, `fullSize` and `pictureBox`, each with a default. They are optional, so a whole copy object from before still fits. `STEP_SCREENSHOT_DEFAULT_COPY` holds all of them and keeps the type it had in v3.1.0.

## v3.2.0 — 2026-12-30

**The Setup Guide covers less of the page, on a phone and a computer** (prompts 7152 and 7176, ruling 7093 O to AK). It avoids the overlaps it can see; it doesn't promise that nothing is ever covered.

- **Bottom bar.** An app says how tall its bottom bar is with the new CSS variable `--setup-guide-bottom-bar`, and the corner button, the open card and the phone's confirm panel are lifted by that much. Unset it is `0px`, the look before. The open phone card's greatest height falls by the bar's height: a card at that height keeps its top, a shorter one moves up.
- **The confirm panel, on a phone.** Its greatest height leaves out the bar, both margins and the safe areas, so a long one can be scrolled from its heading to its buttons.
- **Room below, on a phone.** While the card is open the page gets as much room below as the card (and the help button above it) reaches, on `<SetupGuideLayout>`'s content, or on `<body>` without it. For content that scrolls with the page, the last field can then be scrolled into view. Within one step, one window size, one bar and one state of the step list the room only grows, so the end of the page doesn't slip back when the card gets shorter. It goes when the guide is minimized or closed.
- **The help button, on a computer.** An open card, docked or floating, asks for the button to stand to its left, and it does if that fits. If not, the order is as before: at rest, above, or overlapping. Minimized, and on a phone, it prefers the place above.
- **The blue note.** For a section on the screen it takes the first place inside the visible part of the page that is clear of the words, fields, buttons and pictures it finds. On a computer: its usual place, above, below, or a side with enough room. On a phone: above, below, or pinned to the top. With none, its words show in blue inside the guide's card.
  - On a phone the place is chosen as if the card did not hold the words, so the choice doesn't change with the card's own height.
  - A section out of sight: on a phone the words are in the card. On a computer a note that would lie on other words is hidden until the section is back.
  - Not seen as something to avoid: drawings in SVG or CSS, background pictures and sticky backgrounds.
- **Scrolling to a section.** With something in the strip above it, at most 72 px are asked for above the section, not the note's height, so more of it shows above a phone's card.
- `HelpBubbleCornerOccupant` gains the optional `beside`. No export is removed or renamed.

**What each app does:**

- **Every app:** pin `#v3.2.0` (this also brings v3.1.0's caption strip to an app still on v3.0.1). The help button, the note and the phone's room need nothing else.
- **An app with a fixed bottom bar** says how tall it is, without the safe area, under the media query that shows the bar. Rallyroo's bar is 56 px below 768 px:

  ```css
  @media (max-width: 767px) { :root { --setup-guide-bottom-bar: 56px; } }
  ```

  A page with a taller bar, or a bar of its own, sets the variable there too.
- **An app with no bottom bar** (PathfinderPro): nothing.


## v3.1.0 — 2026-12-29

**`VideoSlot` draws the captions in a strip under the film** (HELP PAGES 576), so the words never lie on what the film is showing. A dark strip with large text and two buttons, "Captions on" and "Full screen".

- **Captions are on by default**, from the same `<track>`. The strip is in the server's HTML and has its height from the start: room for a caption of 113 characters at every width, and for a longer one as soon as the file is in. Nothing on the page moves when a caption comes or goes.
- **Off and on** by the strip's button (44 px, `aria-pressed`, its state in words) or the browser's own captions menu. Both turn the same switch.
  - While the file loads, the strip is there and empty, and its button works. Chrome's own menu reads "Off" for that moment, so to turn captions off then, use the strip's button. Turned off while the file loads and on again later, by either, the captions are in the strip like any others.
  - Another captions address gets a `<track>` of its own.
- **Full screen takes the strip along.**
  - Our button puts film and strip in full screen together. Escape leaves, and the focus is back on the button.
  - On a phone that can, it also turns the screen sideways for a film that is wider than high, and lets go on the way out. The captions are 16 px there, so that the film has most of the height.
  - In Chrome and Edge it takes the place of the browser's own button, which is switched off (`controlslist="nofullscreen"`) while there is a strip.
  - When the browser refuses our full screen, our button goes and the browser's own is there again.
  - In Safari and Firefox the film's own button stays. It brings the strip too: at the foot of the screen, with the film above it and without the two buttons.
  - Where the film plays in a phone's own player, or the browser has no popovers, the captions there are the browser's own.
- **The film plays in the page on an iPhone** (`playsinline`), with the strip under it.
- **No captions to come** (no file, a file that fails, a file with none in it): the strip goes, and the film and its own buttons are as they are without one. In full screen it stays until the reader leaves, because it has the button that does.
- **Focus:** when a button of the strip goes away while it has the focus, the focus goes to the film.
- **Before the page's script runs, or without it,** the browser draws the captions itself, if it can load the file from its address. A file on another site needs the script in browsers that refuse such a `<track>`, as in v3.0.1.
- **Screen readers:** the caption is plain text in the page, not a live region.
- **`VideoSlotCopy` gains** `captionsOn`, `captionsOff`, `fullScreen` and `exitFullScreen`, each with a default and overridable like the rest. They are optional, so a whole copy object from before still fits; `VIDEO_SLOT_DEFAULT_COPY` has all of them.
- **New optional CSS custom properties**, each with a fallback: `--help-strip-bg`, `--help-strip-text`, `--help-strip-border`, `--help-strip-hover`.

No prop or export changes. Chapters, `#video`, the running time, the poster, the transcript and the reading of the caption file are as in v3.0.1, and the page never starts a film by itself.

## v3.0.1 — 2026-12-27

**`VideoSlot` reads a caption file from another site itself** (HELP PAGES 540). A browser may refuse a `<track>` from another site unless its `<video>` is marked `crossorigin`, and a film marked so needs the header on its own answer too. The page now fetches the `.vtt` (no credentials) and gives the track an object URL. The `<video>` has no `crossorigin`, and it plays whatever happens to the captions.

- **The host of the caption file sends `Access-Control-Allow-Origin`** on it. The film needs no header.
- **Captions are on by default**, also when the reader presses play or a chapter before the file has arrived: they show once it is there.
- **The page reads the file once each time the slot is put on a page or gets another address** (`cache: "reload"`, about 1 KB; a re-render reads nothing), so a copy that a browser kept from an answer without the header is not used. The browser's own first load of the track may add one request.
- **A film doesn't wait for its captions.** While the file is read the track has no address.
- **A file that can't be used** (an error status, no answer within 15 seconds, empty, not WebVTT): no captions, the film and the transcript as they are, and one `console.error` with the article's title. If the browser refuses the read, the track gets the file's address, as before.
- **A caption file on the page's own site** is loaded by the track, as before, and the server's HTML is unchanged.
- **An app with a Content-Security-Policy** allows the caption host in `connect-src` and `blob:` in `media-src`.

No prop, export or label changes.

## v3.0.0 — 2026-12-22

**The help components have their own entry, `@rello-platform/ui/help`** (HELP PAGES 342). `dist/client.js` is one file, so every page that shows any component carries all of it. The help components had taken it from 90,058 bytes (v2.63.0, minified and compressed) to 119,607 (v2.69.0), for a Help page and an opened Help tab. It is now 91,977.

**Breaking:** these left `@rello-platform/ui/client`. Import them, and their `…Props` types, from `@rello-platform/ui/help`:

- `HelpArticle`, `HelpCenterHome`, `HelpSearch`, `HelpTab`, `HelpUnavailable`, `WasThisHelpful`
- the pieces only they use: `GlossaryTerm`, `PlanBadge`, `QuickAnswer`, `ScreenshotLightbox`, `StepScreenshot`, `VideoSlot`

```diff
-import { HelpBubble, HelpTab } from "@rello-platform/ui/client";
+import { HelpBubble } from "@rello-platform/ui/client";
+import { HelpTab } from "@rello-platform/ui/help";
```

- **Stay in `/client`:** `HelpBubble` (it imports no help component; the app hands it one through `tabs`), `WayThere` and `SetupGuide` (they draw with the same pieces), and everything else.
- **Stay in the root entry:** every help type, default word and pure helper.
- **A page still loads what it imports.** An app whose bubble is on every page keeps the help code off those pages only if it loads the Help tab when it is opened (`next/dynamic` or `React.lazy` over `@rello-platform/ui/help`).
- **No compatibility alias in `/client`:** an alias would put the code back in the file. Of the apps, only PathfinderPro imports any of these from `/client`; help-content's preview tool (`scripts/preview-app.ts`) imports three and changes its import when it next upgrades.

**New:** `HelpArticle` takes `showFeedback` (default `true`, as before). `false` leaves "Was this helpful?" out of the page, heading, buttons, note box and status line, for an app that records no answers.

**Guards:** `src/client-entry-size.test.ts` refuses a help component in the built client file, whether exported or imported by another component, and holds the file's size under a ceiling. `src/help-entry-shared-state.test.ts` refuses a React context, module-level store or counter in a module both files carry (`splitting` is off, so each file has its own copy). `src/help-entry-built-files.test.tsx` runs the two built files together.

No component looks or behaves differently apart from the new prop.

## v2.69.0 — 2026-12-11

**Help videos: a link to the video, its running time and chapters** (HELP PAGES; KA ruling R-111 points 3 and 4). Growth's First win emails send people to a guide's video with a Watch button and a still, and quote its running time; Kelly's doc also wants chapters. `VideoSlot` had no anchor, no running time and no chapters.

- **`id="video"` on a ready video's slot**, so `/dashboard/help/<slug>#video` lands on it. The bubble's panel view does not draw the slot, so a page holding the full article and the bubble has one `#video`. The slot also scrolls itself into view for `#video`, because WebKit does not jump to a slot drawn after the page loaded.
- **Running time** beside a "Video walk-through" title above the video, from the bundle's `durationSeconds`: m:ss, or h:mm:ss for an hour or more, with spoken words for screen readers and `<time datetime="PT…S">`.
  - A missing, zero, negative, NaN, fractional or non-number value shows no time (never "0:00").
  - A missing field (every bundle from before R-111) is a normal state and logs nothing. A value that is present but unusable is logged once with the article title, as an error.
- **Chapters**: a "Chapters" list under the video. Each chapter is a 44 px button, `id="video-<chapter id>"`, showing its start and title.
  - Pressing one moves the video to the chapter's start and puts focus on the video; it does not play it.
  - `#video-<chapter id>` in the address does the same on load and when the hash changes: the video is scrolled into view, at the chapter, not playing. Chrome's own jump to the chapter's anchor at the load event is undone, so the video stays in view.
  - An unknown chapter id, and `#video` alone, bring the video into view at its start (0:00) every time, also after an earlier seek, and never play it.
  - Without the page's script (server render), the time is text and the chapters are links to their own anchors.
- **A chapter list that breaks the contract is dropped whole**, and the video and its time stay. That covers: not a list, a bad id (lowercase-hyphen), a duplicate id, no title, a start that isn't a whole number, a first start other than 0, a start not after the one before, or a start at or past the end. It is logged once.
  - An empty list is allowed and silent, and a missing list (an older bundle) is silent; each reader returns its own value.
- **Types and readers (root entry, server-safe):** `HelpVideoChapter`, `HelpReadyVideo` (help-content's ready video plus optional `durationSeconds` and `chapters`), `HelpSlotVideo` (what `VideoSlot` now takes), `HelpVideoDuration`, `HelpVideoChapters`, `HELP_VIDEO_ANCHOR_ID`, `helpVideoChapterAnchorId`, `formatHelpVideoTime`, `helpSpokenDuration`, `readHelpVideoDuration`, `readHelpVideoChapters`.
- **`VideoSlotCopy` gains** `readyTitle`, `runningTimeLabel`, `chapters` and `chapterLabel`, each with a default and overridable like the rest.
- **A bundle with neither field renders as v2.68.0 did**, apart from the new `id="video"`. The coming-soon card is byte for byte the same. The player's sheet (`HELP_VIDEO_PLAYER_CSS`, CSS variables with fallbacks) is printed only when a video has a running time or chapters.
- No new dependency, no autoplay, no change to the coming-soon words.

## v2.68.0 — 2026-12-11

**Help pictures: no numbers over words** (HELP PAGES; KA rulings R-105, R-105b, R-105c, R-105d). Nearly every help picture carried an orange "1" (72 of 88 pictures in the help-content #25 manifest have one marker), and the 30 px badge, centred on the box's top-left corner, hid the first letters of the heading inside the box.

- **No picture shows a number, in any view** (R-105d): the article, the Help tab panel and the full-screen view all show the outlines and rings alone. The step text carries the meaning.
  - In dense menus and tab bars, no side of a marker stays clear of words at every width. Even in full screen at 1280–1400 px, one account-menu badge met the first letter of the name its ring circles. Moved below the ring, it pushed the other badge onto a menu row.
- **A circle marker is now a ring** (the circle alone) instead of a filled numbered dot, so the spot it points at stays visible.
- Phones with a phone picture still hide the desktop markers in the article and the panel. Markers stay `aria-hidden`; alt text and step text are unchanged.
- **The badge machinery stays, switched off:**
  - `HELP_PICTURE_NUMBERS_ON = false` is internal, in `help-picture.tsx`.
  - Turned on, the full-screen view numbers pictures with two or more markers, and only on viewports of at least 1280 px (`HELP_FULLSCREEN_NUMBERS_MIN_VIEWPORT`).
  - Badges sit beside a marker, never inside it: 22 px, white, with a `#B3401C` digit.
- **New optional CSS custom properties**, each with a fallback: `--help-marker-badge`, `--help-marker-ink`, `--rha-mk-s`, `--rha-mk-gap`, `--rha-ring-r`.
- **No change** to any export, public prop or the manifest format.

## v2.67.0 — 2026-12-10

**`WayThere`: a close button on the note** (HELP PAGES; KA ruling R-96). The "Take me there" highlight could only be cleared with Escape or by leaving the page, and nothing on screen said so.

- The note now has an X button (44 × 44 px, keyboard reachable, visible focus ring) that calls `onDismiss`, as Escape does. It is drawn only when `onDismiss` is passed.
- The button is the only part of the layer that takes pointer events; the fade, outline and note still block nothing.
- New `WayThereCopy.closeLabel`, the button's `aria-label` (default "Close highlight"), changed through `copy`.
- The note's announced name is unchanged, and `SetupGuide` is unchanged.

## v2.66.0 — 2026-12-10

**Help Center home, search, the bubble's Help tab, and the shared way there** (HELP PAGES P-7; SPEC-HELP-CENTER-PLATFORM §4.5; KA rulings R-3, R-5, R-6, R-10, R-13, R-14 D-6/D-10, R-15, R-19, R-34, R-38)

Built to the approved mockups M1 (the Help Center home) and M3 (the bubble's Help tab). Everything comes in as props, typed from `@rello-platform/help-content` (pin raised v0.2.0 → v0.4.0 for `HelpSearchResult` and its `reason`; `import type` only). No component fetches, reads env or decides plans (R-5).

New in `/client`:
- **`HelpSearch`**: a `role="combobox"` box with a `listbox` of results (`aria-expanded`, `aria-controls`, `aria-activedescendant`); ↓/↑ move (wrapping), Enter opens, Esc closes the list and a second Esc clears, in both layouts (HA-322); while the box holds words no Esc reaches a bubble around it, and an empty box lets Esc through. The inline list stays when focus leaves; typing or an arrow key brings it back after an Esc. Matched words in `<mark>`; the count in one `aria-live="polite"` line; M3's zero-result words; "Search isn't working right now…" when help-content says `unavailable` or the search throws. `layout: "popup" | "inline"`; optional "Try:" chips.
  - **`onZeroResults(query, { clientEventId })`** fires once per distinct query (trimmed, lowercased, ≤ 100 characters), on Enter or blur only, and only when help-content's result says `reason: "no-match"` for 2 or more characters. Never per keystroke; never for too-short, unavailable, or a result with no reason.
- **`HelpCenterHome`** (M1's order): the hero with the search; **Start here** (R-14 D-10: steps with an `articleSlug` are links, "(done)" in words beside the tick, "Read the full guide" only when `guideSlug` is set, the whole card left out when `startHere` is absent); **Popular this week** from `popular` only (R-13: left out when null, absent, or naming no article; never an invented list); **Browse by topic** (featured or first 3, then "All articles" as a link with `topicHref` or a disclosure); **Recently updated** (5); **Words to know** (4); **Still stuck?** with `names.supportName` and `names.supportEmail` (R-15); the footer "Help content <sha7> · updated <age>", plus "· couldn't refresh" when `footer.stale` (R-3).
- **`HelpTab`**, the body of the bubble's Help tab (M3), in this order (§4.5, HA-323): "Help for this page", then the inline search, "Browse the Help Center ↗" and "Message us". An article opens in the panel (`HelpArticle variant="panel"`).
  - Focus (HA-320, HA-321) follows every switch between the list and an article, whether it was pressed here, the app changed `openSlug`, the shown article stopped existing, or the tab remounted on an open article: an article → its heading; back at the list → where it was opened from (the search box when opened from the search, even when the page list has it too), else its list item, else the search box. Focus never lands on the page body. Focus the person put outside the tab (the page link that opened an article) stays there.
  - Controlled with `openSlug` + `onOpenSlugChange` (R-14 D-6): presses and Back only call `onOpenSlugChange`; the tab never switches on its own. An unknown slug shows the list and warns once. Omit `openSlug` for uncontrolled.
  - Hand-off: "Still need help? Message us" calls `onHandoff(article)`, then `api.openComposer("I read '<title>' and still need help: ")`.
  - Every new-tab link is `target="_blank" rel="noopener"` with an sr-only "(opens in a new tab)" (R-6).
- **`WayThere`** (R-19): the Setup Guide's outline, fade, note, gentle pulse and "↑/↓" scroll cue, for help. Pass the `data-guide` key from `HelpArticle`'s `onGoTo(goTo, step)` after navigating; it finds the target (waiting up to `findForMs` for it to render), scrolls it into view once, and outlines it with a "Help: <step title>" note. `pointer-events: none` on the overlay; no pulse under `prefers-reduced-motion`. Esc calls `onDismiss`; a key with no target warns and calls `onMissing` once.

New in the root entry (pure): the default words (`HELP_SEARCH_DEFAULT_COPY`, `HELP_CENTER_HOME_DEFAULT_COPY`, `HELP_TAB_DEFAULT_COPY`, `WAY_THERE_DEFAULT_COPY`), `HELP_CLIENT_EVENT_ID_PATTERN`, `mintHelpClientEventId`, `HELP_SEARCH_MIN_CHARS`, and the helpers `helpSearchCanRun`, `helpSearchQueryKey`, `helpSearchReason`, `helpHighlight`, `readHelpHits`, `helpSha7`, `helpAgeMinutes`, `formatHelpShortDate`, `helpRecentArticles`, `helpPopularArticles`; types `HelpEventMeta`, `HelpGoToStep`.

Changed, additively:
- **Event ids (R-34):** every help event a component reports carries `{ clientEventId }` matching `^[A-Za-z0-9_-]{8,100}$`, as a new last argument: `HelpArticle`'s `onFeedback(helpful, meta)` and `onNote(note, meta)`, `WasThisHelpful`'s `onFeedback` and `onNote` when `onNote` is passed, and `HelpSearch`/`HelpCenterHome`/`HelpTab`'s `onZeroResults(query, meta)`. The answer and the note are two events with two ids; a Retry of the same note words reuses its id, edited words get a new one. `WasThisHelpful` without `onNote` is unchanged (no meta).
- **`HelpArticle`'s `onGoTo(goTo, step)`** now also gets `{ title, stepNumber }`, for `WayThere`'s note.
- **`SetupGuide`** draws with the shared way-there pieces (one copy, R-19). Its behaviour, words and CSS are unchanged: its tests and snapshots are untouched and green.
- **Wording (HA-220, R-38):** `GlossaryTerm`'s comment and the v2.65.0 line below now say focus returns "if focus was lost". The rule itself is unchanged.

## v2.65.0 — 2026-12-10

**Help article components, `WasThisHelpful` + `onNote`, and HelpBubble's once-per-id warning** (HELP PAGES P-6; SPEC-HELP-CENTER-PLATFORM §4.5; KA rulings R-2, R-4, R-5, R-6, R-10, R-15, R-19, R-20, R-25)

The pieces that show one help article, for any app, built to the approved mockups M2 (the article page) and M3 (the article inside the bubble). They take everything as props, typed from `@rello-platform/help-content` (v0.2.0, `import type` only, never redeclared). They fetch nothing, read no env and decide no plan (R-5). Every word a person reads is a copy key (R-15: no brand word is typed in; the support address and app name come in as props). Tokens with fallbacks, 44 px touch targets, and a layout that follows the component's own width (page, 390 px phone, 380 px panel). Additive: nothing existing changes.

New in `/client`:
- **`HelpArticle`** (`variant: "page" | "panel"`).
  - **Page (M2):** h1; "N-minute read · Updated <date>" and the plan pill; Quick answer; the body; the video card after the steps; folds; "Was this helpful?"; Related (titles from `articleTitle`); an optional breadcrumb (`crumbs`). Beside it: "On this page" (from the steps), "Copy link" and "Still need help? Message us".
  - **Panel (M3):** "‹ Back" (`onBack`) and "Open full page ↗" on top, an h4 title, the body, then "See the full article, with large pictures ↗" and a "Still need help? Message us" bar. Both ↗ links are `target="_blank" rel="noopener"` with an sr-only "(opens in a new tab)" (R-6).
  - **R-19:** a step with `goTo` shows "Take me there" only when the app passes `onGoTo`. It is a real button that calls `onGoTo(goTo)`. The highlight on arrival and the shared way-there piece are P-7.
  - **Blocks:** "before-you-start" is a section; "good-to-know", "tip" and "troubleshooting" are folds titled "Good to know", "Pro tips" and "Troubleshooting". Consecutive Q&A blocks form one `<dl>`. A section heading whose section is only folds is kept for screen readers and not shown (M2's "More about this").
  - **Content safety:** links render only for http(s), mailto, an in-app path or an anchor. Anything else shows its words without a link. Unknown block or inline kinds are skipped and logged once.
- **`QuickAnswer`**: `<section aria-labelledby>` "Quick answer"; the click path is an `<ol aria-label="Path">`.
- **`PlanBadge`**, as R-20 item 2 rules (replacing the spec's "Comes with Rates · See plans"):
  - The pill always reads "Included in: Rates", as text plus an icon.
  - A reader known to be on another plan also gets "Part of the Rates plan. You're on Signature." and one "See plans" link.
  - An unknown plan (`userPlanKeys` null), or a plan the bundle can't name, leaves that line out. It is never a guess, and never a lock. The article always shows in full.
- **`StepScreenshot`** with **`ScreenshotLightbox`**.
  - **The picture:** a button "Open the picture for step N full screen". The image keeps its alt, and the markers are laid over it, aria-hidden (R-7). A "Stand-in" label shows on stand-ins. No picture means nothing is drawn, never a broken `<img>`; a missing image is logged with its id, while a stand-in with no picture yet stays quiet (R-22 D-1).
  - **The lightbox:** `role="dialog" aria-modal="true"`, named "Picture, full screen", portalled to `<body>`.
    - Focus goes to "Close picture" when it opens and back to the picture's button when it closes. Tab and Shift+Tab stay on the close button.
    - Esc, the close button or the backdrop close it. Its keys are stopped, so a HelpBubble around it stays open.
    - Page scroll is locked while it is open, and released on close and on unmount.
- **`VideoSlot`**: the "Video coming soon" card; or `<video controls preload="none">` with captions on by default and a "Read the transcript" fold; or nothing.
- **`GlossaryTerm`**: a dotted-underline `<button aria-expanded>` that opens a popover (`role="dialog"`, named by the term). Esc or a press outside closes it, and Esc returns focus to the word. A press outside on something that takes focus (a link, a button, a field) leaves focus there; a press on plain prose returns focus to the word, never leaving it on the page body (HA-104). "Takes focus" is judged by the element's effective state: a control that is `:disabled` (its fieldset's `disabled` included), inside `[inert]` or `[hidden]`, not rendered, or `tabindex="-1"` on a non-native element counts as not focusable, so focus returns to the word if focus was lost (HA-200; wording HA-220, v2.66.0). The word keeps its line, with a 44 px press area around it.
- **`HelpUnavailable`**, as R-20 item 3 words it:
  - "Help couldn't load right now." with "Try again" (`onRetry`) and "Message us" (`onMessageUs`).
  - With no `onMessageUs`, the `supportEmail` the app passes shows as a mail link.
  - A retry that returns a promise reads "Trying again…" until it settles.

Changed, additively:
- **`WasThisHelpful`**: new `onNote?: (note) => Promise<{ ok: true } | { ok: false; error }>` and `noteCopy?`.
  - With `onNote`, it is the M2 version: after "No", a labelled box "What were you looking for?" (≤ 1000 characters) and Send.
  - The thanks lines are "Thanks. Glad it helped." and "Thanks. Your note goes to the team that writes these guides."
  - A failed send keeps the words, shows the error and offers Retry. A second press while sending does nothing. One `aria-live="polite"` status line.
  - Yes, or a sent note, replaces the focused buttons with the thanks line. Focus moves to that line (`tabIndex={-1}`, still the polite status) only when focus was inside the widget when the buttons were replaced, never away from somewhere the reader moved during the send (HA-105).
  - **Without `onNote` it behaves exactly as v2.64.0.** The one internal change: its 1.2 s "thanked" timer is now cleared if it unmounts first.
- **`HelpBubble`** (HA-01, R-25): the unknown-`activeTab` warning now fires once per id per mounted bubble. An id returning after a known id doesn't warn again, and neither does StrictMode's effect replay. No other HelpBubble change.

New in the root entry (pure):
- The default words (`HELP_ARTICLE_DEFAULT_COPY`, `PLAN_BADGE_DEFAULT_COPY`, …) and `resolveHelpCopy`.
- `readHelpPlans`, `helpArticlePlans`, `collectHelpSteps`, `helpStepAnchorId`, `readHelpGoTo`, `findHelpGlossaryTerm`, `helpInlineText`, `safeHelpHref`, `formatHelpUpdated`, `helpReadMinutes`, `helpSupportEmail`, `helpMarkerBox`, `helpOrList`, `helpAndList`, `HELP_NOTE_MAX_CHARS`, plus their types.

Colours an app may set (each has a fallback): `--help-tint` and `--help-tint-border` (Quick answer, the pill; M2's #EEF4FB / #CFE0F5), `--help-soft` (the feedback box, #F3F4F6), `--help-marker` (markers, #E4572E), `--help-standin-bg` / `--help-standin-fg`. Everything else reads the existing tokens (`--brand-primary`, `--foreground`, `--card-background`, `--card-border`, …).

Dependency: `@rello-platform/help-content` `github:rello-platform/help-content#v0.2.0`, for types only (the declarations reference it). No runtime import. The spec's P-6 row names v0.3.0; the pin stays at v0.2.0 by KA ruling (R-33), because every type used here is the same in v0.3.0 (v0.2.0 → v0.3.0 adds to `src/types.ts`, +38 −0, and removes nothing).

Breadcrumb links are at least 44 px wide as well as 44 px tall. Links inside a sentence keep their text size (WCAG 2.5.8's inline exception, R-33).

Consumers: no change for an app that uses none of the new pieces. Storybook: "Components/HelpArticle (v2.65.0)".

## v2.64.0 — 2026-12-09

**HelpBubble: an optional controlled tab, `activeTab` + `onActiveTabChange`** (HELP PAGES P-5; SPEC-HELP-CENTER-PLATFORM §4.5, KA ruling R-5)

The Help Center's "Still stuck? Message us" button sits on the page, outside the bubble, and must open the bubble on a tab. Until now an app could only do that with the tab `api` it kept from a tab's `render`, which works only while that tab is the one showing. Additive and optional.

- **`activeTab?: string`** (an app tab's id, or `HELP_BUBBLE_COMPOSER_TAB_ID`). Given as a string, the bubble shows that tab and `initialTab` is not used.
  - A tab click, an arrow press, the tab API's `selectTab` and its `openComposer` each call `onActiveTabChange(id)` and switch nothing on their own. The app sets `activeTab` to switch.
  - `openComposer(prefill)` still fills an empty composer; the words show once the app switches to the composer's tab.
  - An id no tab has (an empty one included) shows the composer's tab, and a `console.warn` names the id once per id. If a later `tabs` list has that id, its tab shows.
- **`onActiveTabChange?: (id: string) => void`** is called with the id asked for, whether or not `activeTab` is given (as `onOpenChange` is for `open`). A throw inside it is caught and logged with the id.
- **`activeTab` omitted (or not a string): the bubble keeps its own tab exactly as in v2.63.0.** Every earlier HelpBubble test file passes unchanged (93 of 93).
- **Consumers:** no change for an app that passes neither prop. An app that passes `activeTab` must handle `onActiveTabChange`, including the composer's id from `openComposer`, or the tab never moves.
- Storybook: "Components/HelpBubble/Controlled tab (v2.64.0)".

## v2.63.0 — 2026-12-09

**Setup guide: `guideKey` on nav items and tabs, and a mark on the phone menu button** (Home Insight setup guide U0; merged as #59, audited CLEAR)

The setup guide finds the places it points at by one attribute, `data-guide`. The shell's menu and the tab bar draw their own buttons, so an app could not mark them. Additive and optional.

- **`DashboardNavItem.guideKey?: string`** is rendered as `data-guide="<key>"` on the element a click lands on: the rail (collapsed and hovered), the phone panel, and a locked item; links, buttons, locked and variant items alike.
- **`UnderlineTab.guideKey?: string`** is rendered as `data-guide="<key>"` on the tab itself (`role="tab"`), whether it is a link, a button, locked or disabled.
- **The phone "Open menu" button** carries `data-guide="menu"`.
- **Absent or empty `guideKey`: nothing is rendered.** The markup is byte for byte what v2.62.0 drew (golden HTML captured from v2.62.0 for the collapsed rail, the hovered rail, the phone panel and two tab bars), except the menu button's new attribute.
- **A key is not unique in the document:** the desktop rail and the phone panel each draw the item, so each carries its key (one is hidden at any breakpoint).
- **Consumers:** no change for an app that sets no `guideKey`, apart from the menu button's `data-guide="menu"`. No change to `SetupGuide` or `SetupProgressCard`.

## v2.62.0 — 2026-12-08

**Setup guide: "Minimize" always minimizes; only the X closes, finished or not** (PFP GATEWAY 1953; Kelly Q317, 2026-12-08, replacing D-25a / pattern L25)

Kelly's case (PFP 1949): the last step turned done while the card was open, the header button under his cursor changed from "Minimize" to "Close guide", he pressed what he knew as Minimize, and the guide was gone with nothing in the corner.

- **The header button** is always "Minimize" and always minimizes, whether or not every step is done. It never relabels in place. Escape does what it does.
- **The X** now shows on every finished guide (card and corner bar), with or without `closeEarly`. On a finished guide it closes at once: no warning panel (nothing is unfinished), `onClose({ allDone: true })` once, no `closedEarly` in the state and no `closeEarly.onClosed` call. That is exactly what "Close guide" reported, so an app saves it the same way. On a finished guide the X has no `aria-haspopup`.
- **Unchanged:** the X on an unfinished guide opens the S-32 warning panel; an unfinished guide without `closeEarly` has no X; "You're all set" is the finished card's text; Menu > Setup guide reopens in any state; `reopenedExit="close"` on a reopened unfinished guide still reads "Close guide" (no app passes it).
- **`reopenedExit="close"` covers only an UNFINISHED reopened guide** (A-8649, AUDIT 146): a reopened guide that is finished, or that finishes while open, reads "Minimize" and minimizes (button and Escape); its X closes it.
- **Consumers:** PathfinderPro is the only app that renders `SetupGuide` (measured 2026-12-08 across the app repos that pin this package). An app that relied on a finished guide's button closing it now gets a minimized bar from that button; its X closes.

## v2.61.0 — 2026-12-04

**Email shell: an optional reference line, centred and bold** (TRANS-EMAIL 775, amended 778; Kelly's approved support-email look, 2026-12-04)

- New optional `reference?: string | null` on `RelloEmailInput`, a short line such as "Ticket #12" or "Reference #12".
  - **Where:** its own row where `detail` is drawn (after the header band, before the paragraphs).
  - **How it looks:** centred (`align="center"` for Outlook, `text-align:center` for the rest), 18px, weight 700, in the body text colour `#1f2937`.
  - **With a badge or detail too:** the reference comes first, and the badge and detail row follows 8px under it (24px when there is no reference).
  - **Text part:** the line goes where `detail` would, before the badge and detail.
  - **Cleaning:** escaped like every other text value. It is one line: line breaks are flattened and C0/C1 controls removed.
  - **Absent, null, empty or blank** (or not a string): every byte of the HTML and text is as at v2.60.0. The census renders 3,287 existing cases × 4 absent/blank forms against v2.60.0: 0 of 52,592 outputs changed.
- **Not in this release:** `"pathfinder-pro"` is **not** added to `RELLO_EMAIL_LOGO_SLUGS` (KA amendment 778). PathfinderPro's own emails pass their hosted logo through `brand`, so no image address in them is on a Rallyroo domain.
- **Caller note:** under a `brand`, pro mail's default kicker names the platform ("Rallyroo · <company>", unchanged since v2.33.0). A PathfinderPro email under its own brand must pass `kicker`.

## v2.60.0 — 2026-12-04

**Help bubble: the panel reads like a conversation after a send** (PFP GATEWAY 1765, Kelly's yes 2026-12-04)

Kelly's test from PathfinderPro (RALLY-000035) showed the old order after Send: the emptied box, then "We got your message…", then Send, with his own words gone. Now:
- **What each confirmed send leaves:** a pair under the intro. First the words that were sent, as the person's own message: right-aligned in the brand colour, line breaks kept, rendered as text (never HTML), with a screen-reader label "You". Then the same confirmation note as before, right under it.
- **More sends:** a second send in the same page adds a second pair under the first, oldest at the top. The composer (box + Send) is always last and stays in view.
- **What the pair shows:** only the words actually sent, never what is in the box when the answer comes. Words typed while a send waits stay in the box (A-7877 unchanged).
- **A failed or unconfirmed send:** adds no pair and shows today's error line.
- **Storage:** the pairs live in this page's memory only, never in localStorage. A reload starts with none.
- **Live region:** the intro and composer are unchanged. The polite live region now wraps the conversation: one `role="status"`, `aria-live="polite"`, `aria-atomic="false"` region that holds the pairs and the progress line ("Sending your message…", "Uploading the screenshot…"). A new pair is announced as it is added. The progress line now shows under the last pair instead of between the box and Send.
- **onSent and the tab props are unchanged** (Rallyroo, Rello #2887):
  - `onSent` still fires once, just after the confirmation shows, and its guard is untouched.
  - A pair is added in the success path itself, so it never depends on `onSent`, which can throw or, past 200 confirmations, repeat (SA-501).
  - An `onSent` that calls `selectTab` still switches tabs. The pairs live in the composer's tab and are there on coming back.
- **New copy key `youLabel`** (default "You"). Consumers pass `Partial<HelpBubbleCopy>` (Rello `beacon-props.ts`; PathfinderPro passes none), so the added member breaks no one.
- **Styles:** new classes `.rhb-convo`, `.rhb-pair`, `.rhb-you`, `.rhb-you-text` and `.rhb-sr`. Every colour is `var(--…, fallback)`, and there is no horizontal scroll at 320 px.
- **Not here:** replies from support inside the bubble (bucket 2, N-16). No change to `send`, the send-intent store or the draft storage.

## v2.59.0 — 2026-12-04

**Help bubble: an app's tabs can open first, open each other, and follow a send** (Support U5b, prompt 280; for Rallyroo's Help Beacon on the shared bubble, Rello #2887)

Three optional props on `HelpBubble`. Each one omitted leaves v2.58.0's behaviour unchanged, and v2.58.0's tests and stories are byte-identical.
- `initialTab?: string`: the tab shown the first time the panel opens (an app tab's id, or the composer's). After that the panel keeps the last tab shown, as before. An id no tab has falls back to the composer's tab.
- `composerTabPosition?: "first" | "last"`: `"last"` puts the composer's tab after the app's tabs, and the arrow keys follow that order.
- `onSent?: (sent, api) => void`:
  - **When it runs:** once per send the bubble confirms, just after the confirmation shows. `sent` is `{ ticketNumber, clientRequestId }`, the number as the app answered it; `api` is the tab API.
  - **When it doesn't:** never on a failure, and never twice for one id on a page. A retry the app answers `ok: true` after an unconfirmed try is that message's first confirmation, so it runs then. It doesn't run when the bubble unmounts before the answer.
  - **If it throws:** the throw is caught and logged with `console.error`, and the confirmation stays.
- `initialDraft?: { text, category?, clientRequestId?, screenshot? }` (SA-499):
  - **What it does:** a draft the app hands the bubble. Its words show in the composer, and a send of the same words reuses its `clientRequestId`.
  - **When it's used:** only when the bubble's own store holds nothing for this app and person.
  - **Full storage:** the draft is held in the page's memory even when localStorage refuses writes, so a full quota no longer loses the words or the id. Rallyroo hands over its older composer's unsent draft when moving it into the bubble's store fails.
  - **Without words:** ignored. Root type `HelpBubbleInitialDraft`.
- The tab API gains `selectTab(id)`:
  - it shows that tab and moves focus to its tab button, as a click or an arrow key does;
  - with an unknown id it changes nothing and logs a `console.warn` that names the id.

  No consumer builds a `HelpBubbleTabApi` itself (Rello, PathfinderPro @ 942526e9: 0), so the added member breaks no one.
- Root entry (pure): `HELP_BUBBLE_COMPOSER_TAB_ID` (`"message"`, the id v2.58.0 already reserved), and the types `HelpBubbleSent` and `HelpBubbleComposerTabPosition`. `HelpBubbleSent` is also re-exported beside `HelpBubble` on `/client`.
- A new story file, `HelpBubble.tab-props.stories.tsx`.

## v2.58.0 — 2026-12-04

**Shared help bubble** (PFP Gateway bucket 2 N-10 unit 2, prompt 1688; scope SUPPORT SYSTEM/SCOPE-PFP-HELP-BUBBLE-261202.md §3 unit 2)

- New `HelpBubble` (client entry), moved from Rello's Help Beacon (`src/components/help-beacon` @ Rello 57075496):
  the launcher, the dialog shell (role="dialog", aria-modal, focus moved in and trapped, Escape closes, focus back to
  the launcher), the composer, the send-intent store and the send's failure handling. No Ably, softphone, Sentry,
  Prisma types or app routes inside: the app passes `send(draft, { signal }) → { ok: true, ticketNumber } |
  { ok: false, error?, code? }`, `appSlug`, `userId` and optionally `userEmail`, `formatTicketNumber`, `tabs`,
  `unreadCount`, `copy`, `uploadScreenshot` (screenshot field off without it), `categories`, `bottomOffset`,
  `open`/`onOpenChange`.
- One message, one id: the `clientRequestId` is kept per app and user in localStorage until the app answers (memory
  only when the user is unknown), so a retry, a double tap or a re-send after a closed tab is the same message;
  different words get a new id; `REQUEST_ID_REUSED` starts a new one. A send that doesn't answer in 60 s is told as
  unconfirmed, and the words stay.
- The panel's accessible name is its visible title (Rello's extra `aria-label="Help Beacon"` is not carried over).
  44 px targets, `aria-live` for sending/sent, `role="alert"` for failures, reduced motion, a full-screen panel under
  640 px inside the safe areas with no sideways scroll; z-index from `--z-modal` with fallbacks.
- The corner is shared with the Setup Guide: `SetupGuide` now reports the box of its minimized pill, floating card or
  phone card (nothing is drawn for it, so its snapshots are unchanged) and the bubble sits above it, beside a card too
  tall to clear; docked, the corner is free.
- Root entry (pure): `HELP_BUBBLE_CODES`, `HELP_BUBBLE_DEFAULT_COPY` (the scope's §5 proposals; "Rallyroo" only from
  `PLATFORM_BRAND.name`), `resolveHelpBubbleCopy`, `helpBubbleFailure`, `helpBubbleScreenshotProblem`,
  `HELP_BUBBLE_SCREENSHOT_ACCEPT`/`_MAX_BYTES`, `HELP_BUBBLE_SEND_TIMEOUT_MS`, `helpBubbleCornerPlacement`, and the types.

## v2.57.0 — 2026-12-02

**Setup Guide: close before finished; shared split handle; shared builder top card** (PFP Gateway bucket 1 S-32/S-33/S-34, Platform 2701/2703/2705)

- `SetupGuide` new optional `closeEarly: { lines, onClosed, reopenHint? }`. With it, while any step is unfinished, an X
  ("Close the setup guide", 44 px) shows on the open card and beside the corner button. It opens a confirm panel
  (role="dialog", aria-modal, focus trapped, Escape keeps the guide, focus returns to the X) listing the app's line for
  each unfinished step that has one, then "You can get back to it any time at Menu > Setup guide." (`reopenHint`
  overrides it), then "Close the guide" / "Keep setting up". "Close the guide" runs the existing close (`onClose({
  allDone: false })` once) and calls `onClosed({ unfinishedStepIds })` exactly once.
- The early close is kept in the saved state: `SetupGuideState.closedEarly?: true` (kept by `parseSetupGuideState`
  only when exactly `true`). "Close the guide" reports it through `onStateChange`; a guide handed a state with it stays
  hidden until the app's menu reopens it (`open`), and that reopen reports the state without it once. App contract: at
  visit start, render or open the guide only when `closedEarly` is absent. Every step done keeps today's "Close guide"
  with no X (D-25 unchanged).
- New `SplitHandle` (client entry): the bar between a two-column builder's columns, rebuilt from PathfinderPro's
  signature separator. role="separator" with aria values and the app's label; mouse/touch drag measured against the
  app's `rowRef`; arrow keys by `step`, Home/End to the limits; double-click back to `defaultValue`; `min`/`max` keep
  each column readable (default 35–75, step 2, reset 58); hidden below `stackBelow` px (default 860); 44 px grab area.
  Pure bounds in the root entry: `SPLIT_HANDLE_DEFAULTS`, `resolveSplitBounds`, `clampSplitValue`.
- New `BuilderTopCard` (client entry), in the signature top card's look: "Load <things>" listbox with
  "Duplicate <current name>" as its last entry, "<Thing> name" (every keystroke reported raw; blur reports it trimmed;
  the app owns the save timing), "+ New <thing>", and the save status ("✓ All changes saved", "Saving…", or the app's
  error line, "Changes not saved." when blank, with an optional action button). Every word comes from props.
- Everything is opt-in: an app that passes none of the new props, and whose saved state has no `closedEarly`, gets
  today's behaviour (the SetupGuide compat snapshots are unchanged).

## v2.56.0 — 2026-12-02

**Setup Guide: the welcome button reads "Get set up"** (Kelly, PFP walk 2026-12-02; Platform 2691)

- `SetupGuide`'s welcome card's primary button now reads "Get set up" in every app, replacing the welcome label of
  v2.55.0 and earlier. Copy only: no API change, no new prop, no behaviour or style change.
- Apps whose tests assert the previous welcome label update them at their bump. PathfinderPro is the one known consumer
  that does (1 file).

## v2.55.0 — 2026-12-02

**ImageCropUpload: a logo of any shape can be saved whole; SetupGuide: the way-there button's words** (PFP Gateway, Platform 2686/2688)

- `ImageCropUpload` new optional `allowFitWhole` (opt-in, default false). The zoom goes below 1.00 ("cover") down to
  the zoom at which the whole image fits inside the window, and the window starts there, so a square or 8:1 logo is
  saved whole unless the person zooms in. Where the image is smaller than the window it can be moved anywhere inside
  it. The output's empty area is transparent for a PNG and white for a JPEG, and the preview shows it that way
  (checkerboard / white). When the image's shape differs from the output's by more than 1.25× either way, a polite
  line says so (`labels.shapeAdvice`, optional, with a default); it never disables Save. The save uses the window's
  true output shape, including outputs beyond 1:4–8:1.
- `SetupGuide` new optional `wayThereLabel` (default "Take me there"; empty or whitespace → the default). It is the
  button's text and the words in the card's and the announced "how" line. PathfinderPro passes "Show me where".
- No change for callers that pass neither: with `allowFitWhole` absent the crop helpers return v2.54.0's results (zoom
  1.00–3.00, the 1:4–8:1 clamp), and SetupGuide reads "Take me there" as before. `ImageCropUploadLabels.shapeAdvice`
  is optional, so a complete v2.54.0 labels object still compiles. Nothing is added to the root entry.
- Closes DISCOVERED-RELLO-UI-IMAGE-CROP-UPLOAD-PNG-NO-FILL-UNTESTED-261201: a PNG output is now tested to fill nothing
  and a JPEG output to fill `#FFFFFF`.

## v2.54.0 — 2026-12-01

**ImageCropUpload: one shared image upload window with preview, crop and zoom** (PFP D-16a, Platform 2625)

- New `ImageCropUpload` (from `@rello-platform/ui/client`, client entry only). One window for every app that takes a
  logo or a headshot: the person picks a file, sees a preview, crops it, zooms, and sees the output size the result will
  have. It returns a cropped `File` to the caller and uploads nothing: the app keeps its own upload path.
- The caller sets the output size and shape, `accept`, `maxBytes`, the guidance text, the labels, the messages and the
  `advise` hook. The file checks (type and size) run before the window opens.
- New exported props type `ImageCropUploadProps` and its helpers ship beside the component (see
  `src/components/image-crop-upload/index.ts`).
- Additive: no existing export changes. Nothing is added to the root entry; `dist/index.js` carries no new code.
- Known follow-up, not in this release: the test named "a PNG keeps transparency" never renders a PNG
  (DISCOVERED-RELLO-UI-IMAGE-CROP-UPLOAD-PNG-NO-FILL-UNTESTED-261201).

## v2.53.0 — 2026-12-01

**Setup Guide: "Close guide" when every step is done, and reopen from the account menu** (PFP D-25, pattern rule L25)

- When EVERY step is done (every `done === true`), the header button reads "Close guide" instead of "Minimize". It
  removes the guide at once (no card, no corner button, the docked column goes away) and calls the new optional
  `onClose({ allDone })`. Escape does the same on a finished guide. A step put off with "Do this later", or one the app
  couldn't check, is not done, so those guides keep "Minimize" as before.
- Reopen: an app opens the guide again, whatever its saved state, with `open` (controlled), `onOpenChange` (called with
  `false` when the reopened guide is dismissed), `openerRef` (where focus goes back to; omitted, the guide remembers what
  had focus when it opened) and `reopenedExit` (`"minimize"` by default, or `"close"`: what the button and Escape do on a
  reopened guide that is not finished). Reopened, the card lists every step with its done mark in words (Done, Not done,
  Not checked, Later, plus Required) and a link to the step's page; a plain left click goes through `onNavigate(href)`.
  Focus moves into the guide when it opens and returns to the opener when it is dismissed. The polite announcement
  says when the guide opened and when it closed.
- New exported types: `SetupGuideCloseInfo`, `SetupGuideReopenedExit` (from `@rello-platform/ui/client`, beside
  `SetupGuide`).
- Unchanged: a caller that passes none of the new props renders byte for byte as in v2.52.0 in every state that is not
  "every step done" (the all-done "Minimize" becomes "Close guide" for every app, Kelly's ruling). Pinned by
  `src/components/setup-guide/SetupGuide.compat.test.tsx`, whose snapshots were written from v2.52.0 before the change.
- Known follow-up, not in this release: a reopened, unfinished guide that is minimized does not announce "Setup guide
  minimized" (DISCOVERED-RELLO-UI-SETUP-GUIDE-REOPENED-MINIMIZE-NOT-ANNOUNCED-261201).

## v2.52.0 — 2026-12-01

**Email: a brand's logo sits on a white strip at the top** (TRANS-EMAIL 746)

- Consumer and pro mail under a `brand` with a usable logo (the same rule as before: a clean https URL whose path ends
  .png/.jpg/.jpeg/.gif) now draw that logo on its own white strip at the top of the card, centred, with the same
  200×64 caps. The coloured band below it keeps the kicker and headline, and the strip takes over its rounded top.
  If there is nothing to print on the band (a nameless brand, no company, no headline), the brand colour stays as a
  6 px rule.
- Why: Kelly (2026-11-30), on PreQual Pro's sign-in email: "I like when the logo is at the top". Most lender logos
  are a dark mark on a clear background, and those read badly on a dark brand colour.
- The strip is a fixed white (`bgcolor` and `background`), never transparent. Clients that keep author colours
  (Gmail web; Apple Mail, as generally reported for email with explicit colours; not device-tested) show it white. Clients that recolour light backgrounds in dark
  mode (the Gmail apps, Outlook) may darken the strip as they darken the rest of the card. Images are not
  recoloured, so a logo saved with its own white background stays readable everywhere.
- Unchanged, byte for byte against v2.51.0: no brand (the app's own logo), admin mail, a brand with no usable logo
  (the name as text on the band), and every text part. Pinned by `src/email/logo-strip.test.ts` against
  `fixtures/v2.51.0-before-logo-strip.json`. The older hash baselines map the strip back with
  `src/test/before-logo-strip.ts`. That equality proves the strip is the only difference.

## v2.51.0 — 2026-11-30

**Setup Guide: "Take me there" goes straight there** (PFP GATEWAY K-1731)

- New prop `wayThere?: "direct" | "menu"` on `<SetupGuide>` (`type SetupGuideWayThere`, exported from `/client`).
- `"direct"` is the default. Away from a step's page, nothing in the app's menu pulses and there is no "Click here"
  label. The card shows the step's `coach.find` as written (write it as what to do on arrival), and "Take me there"
  calls `onNavigate(href)`. When the page's `section` appears, it is outlined with the coach note, as before.
- `"menu"` keeps the original Find phase: `findPath` pulsed hop by hop, "Click here", "Click the highlighted item."
- Why: Kelly's first real walk (PathfinderPro, 2026-11-30). The pulse sent him through the menu to a page that looked
  like the one he was on. Kelly: "That is confusing."
- Consumers: PathfinderPro only (code search across every app repo, 2026-11-30), so the new default changes no other app.
  `findPath` stays in the step type; it is read only in `"menu"` mode.
- Correction to the v2.49.0 entry below: with two or more plain-string `missing` items, v2.49.0 renders each one as a
  button, joined by ", " and " and " ("Still needed: A and B." with A and B as buttons). It is not "the same sentence as
  before", which had no buttons (a5-1110B point 5).

## v2.50.0 — 2026-11-30

**Email: the signer's photo, and a header that never says the sender's name twice** (TRANS-EMAIL 731)

- `RelloEmailSigner.photoUrl` (optional). Drawn as a 48 px round image (`width`/`height` set, `alt` = the
  signer's name, on the avatar colour so a transparent photo is never white on white) in place of the
  initials, only when it passes the brand-logo rule (a clean https URL whose path ends .png, .jpg, .jpeg or
  .gif). Anything else keeps the initials circle byte for byte. The text part is unchanged.
- Default kicker: when the header prints a name as TEXT (a brand with no usable logo), a default kicker that
  contains that name as whole words (case, spacing and control characters ignored) is skipped for the next
  default, else there is no kicker.
  - Pro: "Rello · Summit Peak" under a "Summit Peak" header becomes "Rello".
  - Consumer: "From Summit Peak" becomes no kicker; "From Reyes Home Loans" under "Dana Reyes" stays.
  - A header with a logo, mail with no brand, and a kicker the caller passes are exactly as before.
- Golden check: 25,920 renders of v2.49.0 vs v2.50.0 differ only by the photo cell (6,480) or the removed
  repeat kicker (2,080); 0 other differences. Four existing tests had pinned the repeat; they now pin its
  absence, and their escaping/control checks moved under a logo where the kicker still prints.

## v2.49.0 — 2026-11-30

**Setup Guide: what's still needed is a way there; the current step does something** (PFP GATEWAY K-1716)

- `SetupGuideStep.missing` also takes items `{ label, field? }` (`type SetupGuideMissing`), beside plain strings.
  The root entry exports `setupMissingItems(step)` (never throws; blanks and malformed entries dropped).
- "Still needed: A and B." renders each item as a button (44 px tall). Pressing one scrolls the outlined section
  into view and focuses that item's field (`[data-guide="<field>"]`). With no field it focuses the section's first
  focusable element, for example another site's editor frame.
- Pressing the CURRENT step in the list:
  - while it is being filled on this page, scrolls to the section, focuses its first missing field and calls
    `onRefresh`;
  - anywhere else, calls `onNavigate(step.href)`.
  Before this, re-selecting it changed nothing. Other steps still just become the current one.
- A disabled "Done, next step" is `aria-describedby` the "Still needed" line.
- Plain-string `missing` renders the same sentence as before. No prop or state change.

## v2.48.0 — 2026-11-30

**Added: the shared Setup Guide** (PFP GATEWAY K-1622 + K-1623; pattern `PLATFORM-SETUP-GUIDE/PATTERN-SETUP-GUIDE-ALL-APPS-261130.md`)

- Root entry (server-safe): `type SetupDone`, `interface SetupGuideStep`, `interface SetupGuideState`,
  `SETUP_GUIDE_STATE_INITIAL` (frozen), `parseSetupGuideState(x)` (never throws; bad input → the initial
  state; a wrong-typed field → that field's initial value) and `nextSetupStep(steps, state)` (the next step
  after the current one, wrapping round, that isn't done or put off; then any required step not done;
  `null` = finished; only `done === true` counts as done).
- Client entry: `<SetupGuide>` (props `steps`, `state`, `onStateChange`, `onNavigate`, `onRefresh?`,
  `planLabel?`, `firstName?`) and `<SetupGuideLayout guide={…}>` (the app's content and the guide side by side).
  - The app owns the data. The guide never writes data and never marks a step done: "Done, next step" is
    enabled only at `done === true`; `"unknown"` shows "We couldn't check this step just now" and Retry.
  - Required steps have no "Do this later".
  - Find: pulses the deepest `findPath` key present (`[data-guide="<key>"]`), following the person's clicks,
    with a "Click here" label beside it. Fill: outlines `[data-guide="<section>"]`, puts the coach note
    above it and fades the rest of the page; every overlay is `pointer-events: none`.
  - Computer (> 640 px): docked in a sticky ~340 px column inside `<SetupGuideLayout>` (a floating card
    without one). Phone: a short card along the bottom with "Steps". Minimized: a corner button.
  - "↑ Scroll up to see it" / "↓ Scroll down to see it" only when the target is entirely out of view
    (on a phone the view ends at the card's top).
  - `?setup-step=<id>` opens that step, then is removed from the URL.
  - `<aside aria-label="Setup guide">`, polite announcements, Escape minimizes, 44 px controls, reduced
    motion (no pulse animation, no smooth scroll). Tokens only, each with a fallback.
  - Theming hooks (optional): `--setup-guide-dock-width`, `--setup-guide-dock-top`.
  - Audit follow-ups before release (K-1626): restoring a docked guide waits until the column is shown,
    then focuses the heading (A4-1); a `visibility: hidden` copy of a `data-guide` key never takes the pulse,
    with a computed-style fallback where `checkVisibility` is missing (A4-2).

## v2.47.1 — 2026-11-28

**Fixed: UnderlineTabBar keyboard skip** (HOME INSIGHT HA-60)

- UnderlineTabBar: arrow keys and Home/End skip locked and disabled tabs in the direction of travel.
  Before, the skip always stepped forward, so ArrowLeft onto a locked or disabled tab went back to
  the current tab (or past it), and End onto a locked last tab wrapped to the first tab. ArrowRight
  and Home were already correct. No API, prop, style or markup change.

## v2.47.0 — 2026-11-28

**Added: locked nav items and tabs; six as-you-type inputs** (HOME INSIGHT HI-05)

- `UnderlineTab` and `DashboardNavItem` take `locked?`, `lockedLabel?` (default "Locked"; the spoke
  passes its own copy, e.g. "Part of full <brand>") and `onLockedClick?`. A locked item is always a
  focusable `<button>` (never a link, even with `href`), shows `LockedBadge`, keeps the 44 px target,
  names its state to assistive tech, is never active or `aria-current`, and a click or Enter fires
  `onLockedClick` instead of `onChange` / `onNavClick`. Arrow keys in the tab bar skip it. The
  collapsed sidebar rail shows a small lock on the icon.
- New client components `PhoneInput`, `DateInput`, `EmailInput`, `UrlInput`, `CurrencyInput`,
  `PercentInput`: each wraps `Input`, takes `label` or `aria-label`, is 44 px tall, sets `inputMode`,
  formats as you type and emits through `onValueChange` (E.164 phone, ISO date, lowercased email,
  URL with `https://` added on blur, dollars, percent; `null` when empty or invalid, never NaN).
- Root entry: the pure rules behind them (`digitsOnly`, `formatUsPhone`, `usPhoneToE164`,
  `formatDateDigits`, `parseUsDate`, `isoDateToUs`, `normalizeEmail`, `normalizeUrl`,
  `sanitizeDecimal`, `formatCurrencyDisplay`, `parseDecimal`, `caretAfterFormat`), server-safe.
- `Input`: every `var()` now has a fallback, and an `error` / `hint` line is tied to the field with
  `aria-describedby` (an error is `role="alert"`). No visual change.
- Not in this release: the bottom tab bar. It is the consumer's own component, not part of this
  package.

## v2.46.0 — 2026-11-27

**Changed: the email shell's own addresses are on hellorallyroo.com** (RALLYROO Level 2, U3)

- Email (`./email`): the header logo is served from `PLATFORM_BRAND.appUrl` + `/email/logos/`, the
  consumer "Powered by Rallyroo" link goes to `PLATFORM_BRAND.appUrl`, and the text footer reads
  "Powered by Rallyroo (hellorallyroo.com)". Logo files keep their names and pixels.
- `RELLO_EMAIL_LOGO_BASE_URL` and `RELLO_EMAIL_POWERED_BY_URL` keep their names; their declared type
  is now `string`.
- Caller-supplied strings and URLs are passed through as given.
- Tests only: `asLegacyBrand`, which lets frozen recordings be compared with current renders, maps
  those three addresses back only where the shell writes them, so a change to a caller's own address
  is no longer hidden.

## v2.45.0 — 2026-11-25

**Changed: the product name in visible copy is `PLATFORM_BRAND.name` ("Rallyroo")** (RALLYROO Phase 3)

Every visible "Rello" in this package now reads `PLATFORM_BRAND.name` from `@rello-platform/slugs`
(bumped `#v0.8.0` → `#v0.14.0`, which added `PLATFORM_BRAND`). No export, component, prop, CSS token,
file or slug is renamed; logo files keep their names and pixels (Kelly 2026-11-25: same logo).

- `RelloUpsellNudge`: default CTA "Upgrade to Rallyroo"; region label "Rallyroo upgrade option".
- `TrialCountdownBanner`: "Your Rallyroo trial ends in …"; region label "Rallyroo trial"; default CTA.
- `TrialStartModal`: default upgrade label and description; "Your Rallyroo trial has started." /
  "You've already used your Rallyroo trial."
- Email (`./email`): `RELLO_EMAIL_APP_NAMES.rello` (so the platform logo's `alt` and admin kickers),
  the unknown-app and under-a-brand fallbacks, and the consumer "Powered by Rallyroo" footer line
  (HTML and text). The logo image URL and the "Powered by" link still point at hellorello.app: domains
  are a later phase. `RELLO_EMAIL_APP_NAMES` gains `"tracking-engine": "Tracking Engine"` (slugs v0.13.0).
- Caller-supplied strings are passed through as given.
- `PLATFORM_BRAND` is inlined into `dist/` (`noExternal`), so consumers on any slugs version, and
  PreQual Pro with none, render the same name.

**Added: lint, one rule.** `npm run lint` runs only `@rello-platform/platform-rules/no-legacy-brand-in-visible-text`
(eslint-plugin-platform-rules `#v0.6.0`) over `src/`, inside `npm test`, so the pre-push hook and
publish.yml run it. Inline disables are off (`noInlineConfig`). Reports: 17 before this change, 0 after.

**Fixed: publish.yml.** `setup-node` (Node 22) now runs before the tag gate. ubuntu-latest moved to
ubuntu-26.04 (Node 24), and the gate's install was refused by engine-strict, so v2.43.0, v2.44.0 and
v2.44.1 never published to GitHub Packages. (Consumers install by git tag, so none was affected.)

**Tests.** Frozen fixtures are untouched. Suites that pin older renders map the new name back to the
legacy one before comparing (`src/test/legacy-brand.ts`), so equality proves the name is the only change.
Byte-for-byte suites skip `tracking-engine`, which no fixture holds (`src/test/fixture-slugs.ts`).

## v2.44.1 — 2026-11-21 (untagged until the GROWTH audit; the KA tags)

**Fixed: Escape in a Select inside a Popover closed both (consumers on a newer Popover)**

`@radix-ui/react-popover` is now pinned **exactly** to `1.1.15` (was `^1.1.15`). Radix pins its internals
exactly, and a consumer resolving `^1.1.15` got 1.3.1, whose `@radix-ui/react-dismissable-layer` 1.2.1 is a
second copy beside the 1.1.11 that Select (2.2.6), Dialog (1.1.15) and DropdownMenu (2.1.16) use. Two copies
keep two layer stacks, so neither knew the other was open: in Rello, one Escape inside a Select opened in a
Popover closed the Select AND the Popover. With one shared dismiss layer, Escape closes only the innermost
layer: the first closes the Select, the second the Popover, and focus returns to the trigger.
`~1.1.15` would not do: it resolves 1.1.23, whose dismiss layer is 1.1.19, still a second copy.
Tests pin the alignment (an exact version; Popover's dismiss layer = Select's, Dialog's and DropdownMenu's
menu) and the Escape order. No API change; `dist/` unchanged (Radix stays external).

## v2.44.0 — 2026-11-20 (untagged until the GROWTH audit; the KA tags)

**Added: `DropdownMenu` and `Popover` (client entry)**

RELLO GROWTH MARKETING, Audience redesign (KA K371 Q4 + K388): the saved-cohort "⋯" menu and the
"+ Add filter" chip editors. Kelly's rule: builds use Rello UI, never native or one-off controls; v2.43.0
had neither. Additive only: no existing export renamed or removed; Select, Dialog and tokens untouched.
New dependencies: `@radix-ui/react-dropdown-menu` ^2.1.16 (the range Rello already uses) and
`@radix-ui/react-popover` ^1.1.15 (shares the Radix internals already installed: popper 1.2.8,
dismissable-layer 1.1.11, focus-scope 1.1.7).

- `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuLabel`,
  `DropdownMenuSeparator`, `DropdownMenuGroup`, `DropdownMenuPortal` (+ prop types). Radix keyboard:
  Enter / Space / ArrowDown open on the first item, arrows move (no loop, Radix default), Home / End,
  typeahead, Escape closes and focus returns to the trigger. `DropdownMenuItem` takes
  `disabledReason?: string`: the item is `aria-disabled`, the reason shows as text under the label and is
  its accessible description, and selecting it does nothing (the menu stays open). A locked item stays
  focusable (WAI-ARIA menu pattern) so its reason can be reached by keyboard; plain `disabled` behaves the
  same, without a reason line.
- `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverAnchor`, `PopoverClose` (+ prop types).
  `PopoverContent` takes `showCloseButton?` (default true) and `closeLabel?` (default "Close"); name the
  content with `aria-label`. Escape and outside click close; focus moves to the first control on open and
  back to the trigger on close; a Select opened inside does not close it. `collisionPadding` 16 and a
  width/height cap from Radix's measured available space keep it on a 390px screen. Default `align="start"`.
- Both use Select content's surface (z-50, rounded-md, border, shadow-md; `min-w-[8rem] p-1` on the menu)
  with every colour a token with a fallback, and `--card-background` instead of a literal white, so a
  dark token set turns them dark. Triggers and items are at least 44px.

## v2.43.0 — 2026-11-19 (untagged until the PFP GATEWAY audit; the KA tags)

**Added: the shared locked-feature pattern: five components (client entry)**

PFP GATEWAY (Kelly D58–D60; Platform KA 1417 ruling, 1425 API GO; KA ruling K-757). A smaller plan
still sees the whole app; locked items carry a lock and explain themselves. PFP is the first
consumer; Rello's Home Insight adopts it later. Additive only: no existing export renamed or removed.

- `LockedFeatureBanner` — `{ title, body, variant: "page" | "section" | "card", primary, learnMore?, seam, onEvent? }`.
  A note labelled by its title. `primary` is `{ label, href }` (a link, optional `onClick`) or
  `{ label, onClick }` (a button). `learnMore` opens a new tab (`rel="noopener noreferrer"`), with a
  screen-reader "(opens in a new tab)" (`newTabHint`, "" to omit). Events reuse `UPSELL_EVENTS`
  (imported from `rello-upsell-nudge/events`, not redeclared): `shown` once per mount, the first time it
  is in view (on mount where IntersectionObserver is unavailable); `clicked` on either button.
- `LockedBadge` — `{ label, size: "sm" | "md" }`. Lock icon aria-hidden; the label is the accessible name.
- `LockedFeatureDialog` — `{ open, onClose, eyebrow?, title, body, primary, learnMore?, seam, onEvent?, closeLabel? }`.
  Radix dialog: role=dialog, aria-modal, aria-labelledby the title; Escape, × and backdrop close;
  focus trapped and returned to the opener. Events: `shown` per opening, `clicked`, `dismissed`.
- `PreviewFrame` — `{ children, mode?: "sample" | "greyed", sampleLabel?, blockedHint?, onBlockedInteract? }`
  (+ `PREVIEW_BLOCKED_HINT_MS`). "sample" (default): explorable (tabs, expanders, links); form controls
  read-only, including ones rendered later; a try to change one shows `blockedHint` (aria-live polite)
  and calls `onBlockedInteract` once per attempt; the frame is described by `sampleLabel`. A refused change or submit
  never reaches the sample's own handlers (AUDIT 33 A-797): `onChange`, `onInput`, `onSubmit`, `onReset`, `onPaste`,
  `onCut`, `onDrop` and value keys stop at the frame, so a controlled sample's React state cannot move; a value a
  synthetic `input`/`change` moved is put back. Tabs, expanders, links and focus still work. "greyed" (Home Insight,
  Platform 1425): dimmed, no label, `aria-hidden` + `inert`, nothing focusable.
- `SetupProgressCard` — `{ title, steps: { id, label, where, rule, done, href }[], compact?, hideWhenComplete? (default true), progressText?, doneLabel?, notDoneLabel? }`.
  "N of M done" (aria-live polite) + a progressbar. Each step links to where its data is saved; its
  mark is a status (role="img", "done" / "not done"), never a control. There is deliberately **no**
  toggle / onCheck prop (Kelly, K-750): `done` comes from saved data only. Only `done === true` counts.

No product words, prices or routes inside any component: every string is a prop. Colours by tokens
with fallbacks equal to the token defaults; 44px targets; wraps at phone width.

## v2.42.0 — 2026-11-12 (untagged until audit + merge)

**Added: `spotlights`, several spotlight panels in one email**

Home Scout Rate Watch (Platform KA prompt 1021, U0) sends a lead their own scenario's rates as
several priced options, each with its own rate, APR, points, fees, payment and term (Kelly's
GoRascal model). `spotlight` draws one panel; this draws one per option.

- New optional `RelloEmailInput.spotlights` (`ReadonlyArray<RelloEmailSpotlight | null | undefined>`).
  Each entry is drawn exactly as `spotlight` is (same panel, same styles), followed by its own
  `disclosures` directly under it, then the next panel.
- **Order:** `spotlight` first, then `spotlights` in the order given. Neither replaces the other;
  both render.
- An entry that is not an object, or has neither a panel nor a disclosure, is skipped. A
  non-array value is ignored.
- Plain text prints each entry's block in the same order.
- **Byte-identical when unused:** with `spotlights` absent, null, `[]` or all-empty, every email
  renders byte for byte as v2.41.0. Checked on 627 corpus cases × 8 `spotlight` forms (5,016
  html + text hashes before/after the refactor, 0 differ) and in `spotlights.test.ts`.
- Internal: the spotlight's field preparation moved into `prepareSpotlight` (one reader for
  `spotlight` and each `spotlights` entry). No output change.

## v2.41.0 — 2026-11-12 (Kelly approved the look 11-12; untagged until the KA's audit)

**Added: `spotlight`, one large figure as the email's hero**

Kelly, 2026-11-11, on Home Scout's rate email: "look how rascal spotlights the rate? We need
to do that". A rate printed as a sentence and a small card row reads like body text; the
figure should be the first thing the reader sees.

- New optional `RelloEmailInput.spotlight` (`RelloEmailSpotlight`, `RelloEmailSpotlightFact`
  exported from `@rello-platform/ui/email`), drawn in the card position: after the
  paragraphs, before any `card` and the button. A white panel with a 1px card border and the
  app/brand color as a 4px top edge. Everything in the panel is centered (TE 686):
  - `label`: small, above the figure;
  - `value`: 40px, weight 800;
  - `secondary`: beside `value` after " / ", in the same style (one constant draws both), so a
    rate's APR is never smaller than the rate (Reg Z 1026.24);
  - `change`: the caller's words with an arrow, link-colored (≥ 4.5:1 on white);
  - `facts`: a two-column grid, centered, value 20px bold, caption 13px grey under it; an odd
    last fact spans both columns; a fact missing its value or label is left out;
  - `note`: small grey text at the foot of the panel ("\n" = line break);
  - `byline` (`RelloEmailSpotlightByline` / `RelloEmailSpotlightParty`): at the foot of the
    panel under a hairline, a small uppercase label ("Brought to you by") and the parties two to a
    row (name 15px bold, detail 13px grey), an odd last one centered alone. Unnamed parties are
    dropped; no party, no byline (its label included);
  - `disclosures`: small print directly under the panel (13px, line-height 1.55, the palette's
    secondary text), in order. They print even when the panel has nothing to show.
- Plain text, before the button: `<label>: <value>[ / <secondary>]`, the change line,
  `<caption>: <value>` per fact, the note, `<label>: <name> (<detail>) · <name> (<detail>)`,
  then each disclosure as its own paragraph.
- No value, no secondary and no fact: no panel. Every value is escaped; long unbroken runs
  get break points as in every other text slot. Tables and inline styles only.
- Unchanged: every input without a spotlight (absent, null, or nothing to show) renders byte
  for byte as v2.40.0: 627 cases (every slug × consumer/pro/admin × 11 variants) × 4 empty
  forms, checked against `src/email/fixtures/v2.40.0-before-spotlight.json`, hashes written
  by v2.40.0's own renderer (706e854).

## v2.40.0 — 2026-11-10

**Changed: consumer email names the sender in its header and says "Powered by Rello" in its footer**

Kelly, 2026-11-10, asked whether "Rello" should come out of the header of consumer
email: "yes it should be branded for the MLO sending it but the footer could mention
rello as a small marketing piece". This replaces the earlier "Rello · from <company>"
consumer kicker. Pro and admin mail are unchanged, byte for byte.

- **Consumer default kicker** (only when `kicker` is not given; a given kicker still
  wins, written as given):
  - a company is known (`companyName`): `From <company>`;
  - no company, under a `brand`: `From <brand>` (the brand's name as the text part's
    first line prints it: C0/C1 controls removed). A brand with no name gets no kicker
    at all, so the header and text never fall back to "Rello";
  - no company, no brand: the app's name, as at v2.39.0.
  - TE-1340: the company in the consumer kicker gets the same rule as the brand's
    name: C0/C1 controls removed, then whitespace collapsed and trimmed (one helper,
    `plainName`, now serves both). A company that is all controls counts as no
    company and falls through to the brand, then the app's name. Pro and admin keep
    the company as given, byte for byte (342 renders checked against v2.39.0).
  - TE-1341: consumer mail under a brand prints one sender name, the same cleaned string
    in the HTML header (name text or logo alt) and as the plain-text part's first line:
    `plainName` of the brand, else of the company, else of the signer; nothing usable
    names nobody (a brand never shows the app's name). Before, the HTML kept the brand's
    raw name, C0/C1 controls and all, while the kicker and text were clean. Never held.
    Pro and admin unchanged: 342 of 342 renders, plus 152 with control or nameless
    brands and companies, byte-identical to v2.39.0.
- **Consumer footer**: a last line, `Powered by Rello`, linked to
  `https://hellorello.app` (new export `RELLO_EMAIL_POWERED_BY_URL`), in the same small
  muted footer color as the other footer lines. The plain-text part ends with
  `Powered by Rello (hellorello.app)`. Consumer mail with no other footer facts now has a
  footer row holding just that line.
- **Opt-out**: `footer.poweredBy?: boolean` on `RelloEmailFooter`. Default on; `false`
  leaves the line out (HTML and text); any other value keeps it. Pro and admin mail never
  carry the line, whatever it says.
- **Pro and admin**: every byte of the HTML and text is as at v2.39.0 (and v2.38.0:
  v2.39.0 changed nothing under `src/email/`). A new fixture
  (`src/email/fixtures/v2.38.0-before-consumer-kicker.json`, captured from 19f04a9 and
  re-checked against 9c054e7, v2.39.0) pins 342 pro and admin renders across every slug,
  plus 38 consumer renders with the old kicker passed and `poweredBy: false`, which match
  exactly: the kicker and the one footer line are the only consumer changes. The older
  v2.32.0 and v2.33.0 consumer hash pins now render through `asBeforeV240` (src/test) for
  the same reason; their pro and admin pins are untouched.
- Callers that pass their own consumer kicker keep it. A caller whose own kicker says
  "Rello · from …" needs to drop it to get the new default.

Consumers pick this up on their next pin bump to `#v2.40.0` (published after audit).

## v2.39.0 — 2026-11-10

**Added: an "unknown" outcome for `<TrialStartModal>` (Platform KA 875, GD-541)**

A spoke whose trial-start request may or may not have started the trial (the
response was lost or timed out, a gateway 5xx, Rello answered
`rello_state_unknown`) had only `{ status: "error" }` to return, and the modal
prefixes every error with "We couldn't start your trial." and offers Try again,
which calls `onConfirm` again. Seen live in Harvest Home: the trial started, the
response was lost, the modal said it failed, and Try again sent a second start.

- **`TrialStartResult` gains `{ status: "unknown"; message?: string }`**
  (`TrialStartUnknown`, exported from the root entry and the client entry).
- The modal renders it as "We couldn't confirm whether your trial started."
  plus the message (default "Check your plan to see whether it did."), in
  neutral text with `role="alert"`. It never says "couldn't start".
- Its action is **"Check my plan"**, which calls `onConfirm` again under the
  same one-in-flight guard. The spoke reads the tenant's plan first on that
  call and posts a new start only when the plan says the tenant is definitely
  not entitled (the platform's send rule: after an unknown outcome, read the
  provider's record before any retry). The modal itself still never calls Rello.
- Closing and reopening keeps the unknown state, so the next action is still
  "Check my plan", never a fresh "Start trial". An error still starts fresh.
- **Every v2.38.0 outcome renders byte for byte as before.** A test drives a
  16-case corpus (confirm step, started, already-used, error, an unreadable
  result) through the v2.38.0 build at 19f04a9 and through the current source
  and requires equal dialog HTML.

## v2.38.0 — 2026-11-08

**Added: the RELLO UPSELL Phase 3 components, a 5th upsell event and price/ROI tokens**

The eight standalone apps will show an Upgrade nav item, a trial countdown and a
trial-start modal, and the existing upsell nudge gains the `engaged` event and
`{{monthlyPrice}}` / `{{roiCopy}}` copy. Everything is additive: no export was
removed or renamed and no existing prop changed meaning. On 2026-11-08 no app
mounts any of these (0 of 8 standalone spokes; 0 of 12 consumers import
`RelloUpsellNudge`). RELLO UPSELL Phase 4 changes that.

- **`<RelloUpsellNudge>`** (client)
  - `onEngaged` is the 5th event. It fires at most once per mount: after 3 s of
    continuous hover, after 3 s of keyboard focus inside the nudge (the keyboard
    counterpart of hover), or on the first expand of the new optional detail
    panel (`details`, `detailsLabel`, default "How it works"; `aria-expanded`
    and `aria-controls`, 44 px target). Its timer is cleared on unmount.
  - `monthlyPrice` and `roiCopy` fill `{{monthlyPrice}}` / `{{roiCopy}}` in
    `headline`, `body` and `ctaLabel`. Prices are never typed in this package;
    the spoke passes the values from Rello's config. When a value is missing,
    blank, or (for the price) has no non-zero digit, the sentence that uses it
    is omitted. The nudge still renders, and the copy never shows "$0", an
    empty "/mo" or a raw `{{token}}` (any unfilled token, e.g. `{{leadName}}`,
    omits its sentence too).
  - **Copy without `{{` is unchanged, per field.** A headline, body or CTA
    label with no `{{` renders exactly as at v2.37.1. Literal or unbalanced
    braces stay as written (`"Literal }} text"`), an empty headline or body
    keeps its element, and an explicit `ctaLabel=""` stays empty. A test
    renders a fixed corpus (the v2.37.1 stories plus audit cases) and requires
    HTML byte-equal to the v2.37.1 build at 2d5e639. Only a field that contains
    `{{` is templated, and only there can a sentence be omitted for a leftover
    brace. A templated headline or body that substitution empties is left out,
    and a templated CTA label it empties falls back to "Upgrade to Rello".
  - **Only the sentence holding the token is omitted.** A sentence ends at
    `.`, `!`, `?` or `…` (runs such as "..." count as one end), optionally
    followed by closing quotes or brackets (`" ” ’ ' ) ]`), and then whitespace
    or the end. A newline also ends one, and paragraph breaks survive. So
    `Before. "Price {{monthlyPrice}}/mo." After.` with no price gives
    `Before. After.`. A full stop with no space after it ("$1.99",
    "rello.com") does not split a sentence.
  - Fixed: a caller's `onKeyDown` used to replace the nudge's Escape-to-dismiss
    handler, because the props spread came after it. Caller `onKeyDown`,
    `onMouseEnter`, `onMouseLeave`, `onFocus` and `onBlur` are now composed with
    the nudge's own (both run); the same spread would otherwise have disabled
    `engaged`. No caller passes any of them today.
- **`<TrialCountdownBanner>`** (client): a full-width strip for the top of the
  agent/MLO chrome. It reads `trialEndsAt` (Date, ISO string or epoch ms) and
  shows days, then hours in the last 24 h, then minutes in the last hour. It
  renders nothing with no trial, an unreadable date or an ended trial, and
  disappears by itself when the trial ends. The last 48 h add a warning icon,
  an error-tinted accent and `data-urgent="true"`, so colour is not the only
  signal. The text is in `role="status"` / `aria-live="polite"`. Optional CTA
  (`ctaHref` link or `onCtaClick` button, 44 px). `onShown` fires once per
  mount. The 30 s clock is cleared on unmount and stops when the trial ends.
- **`<TrialStartModal>`** (client): confirm-to-start, transport-agnostic. It
  never calls Rello; the spoke's `onConfirm(): Promise<TrialStartResult>` calls
  `POST /api/v1/billing/trial-start` and maps the answer. States: confirm,
  pending (disabled, `aria-busy`), started (end date, optional `successAction`
  deep link), already used (409: the existing end date and the required
  `upgradeHref` link), and error with "Try again" (`role="alert"`; a rejection,
  a throw or an unreadable result is an error, never a success). A ref guard
  calls `onConfirm` once even when two confirms land before React re-renders,
  and releases on error so retry works. Radix dialog: `role="dialog"`,
  `aria-modal`, `aria-label`, Escape and outside click close, focus trapped and
  returned to the element that opened it (Radix alone drops it on `<body>` when
  there is no `Dialog.Trigger`). An outcome that lands after unmount sets no
  state but still reaches `onResult`, because the trial did start.
- **`<UpgradeMenuItem>`** (client): the always-on primary-nav "Upgrade" link
  (`next/link`). It renders nothing when `isEntitled` or `isEmbed` is true (both
  required). `onShown` (once per mount), `onClick`, `active` → `aria-current`,
  44 px target.
- **Root entry (server-safe):** `renderUpsellCopy` + `UpsellCopyValues`,
  `UPSELL_EVENTS` + `UpsellEvent` + `UPSELL_ENGAGED_DWELL_MS`,
  `getTrialTimeRemaining`, `parseTrialEndsAt`, `formatTrialTimeRemaining`,
  `TRIAL_URGENT_WINDOW_MS` and their types, and the `TrialStartResult` types.
- **Token:** `--brand-primary-foreground` (default `#FFFFFF`), the text colour on
  a `--brand-primary` fill. A tenant with a light brand colour overrides it.

No flag. Every colour is a token with a fallback.

## v2.37.1 — 2026-11-07

**Fixed: web addresses in caller text stay whole, so mail clients link them (TE-1189, TE-1187)**

v2.36.0 (TE-1043) put a `<wbr>` every 10 characters into any run of 40 or more
unbroken characters in caller text, and a web address is such a run. Gmail web then
linked a fragment: out of `consumerfi<wbr>nance.gov/…` only `nance.gov/`, a different
website, and out of `https://ww<wbr>w.consumer…` only `https://ww` (three real
sends, read in Gmail on 2026-11-07). That release's own note said whether a URL over the
threshold is still auto-linked was not tested.

- An address in a run that TE-1043 would have chunked is now emitted whole, escaped as
  one piece, with no `<wbr>` inside it, in
  `<span style="overflow-wrap:anywhere;word-break:break-word;">`. That rule lets a phone
  break the address only where a line must. Measured in headless Chromium:
  - At 375 px, a 90-character https address as a card value is 454 px wide without the
    rule and 375 px with it.
  - At 320 px, `….realestate/…` as a card value is 566 px without it.
  - A 90-character IDN address and the `.realestate` path, in body text and as a card
    value, fit at 320 and 375 px. They fit with the full rule, and with only the
    `word-break:break-word` that Gmail keeps.
- What counts as an address:
  - **After a scheme or `www.`:** `http://`, `https://` or `www.` followed by a letter
    or digit in any script. The address then runs on through every character up to
    whitespace, `<`, `>`, `"` or a control character, Unicode letters, marks and numbers
    included, so an IDN host or path such as `https://bücher.de/…` stays one piece
    (TE-1261).
  - **Email addresses:** `local@host`.
  - **Bare host with no scheme:** two or more dotted labels, in any script, whose last
    label is 2-63 letters in any script, or a punycode `xn--` label. "Last" means last
    (TE-1262): the host takes in every following `.label` before its ending is judged, so
    `a.b.c.123` is not cut back to `a.b.c`. A full stop followed by a space, `/` or the
    end of the run still ends the host. It counts with or
    without a `:port` or `/path`. There is no list of endings any more (TE-1260):
    `….realestate/…`, `….xyz/…`, `xn--bcher-kva.de/…` and `bücher.de/…` are addresses.
  - **Where it can start:** at the start of a run, or after a character that is not a
    letter, mark or digit in any script, nor one of `. _ % + @ / \ -`.
  - **Trailing punctuation:** trailing `. , ; : ! ? ' " *`, any quotation mark, any
    non-ASCII full stop, comma or closing bracket, and an unmatched `)`, `]` or `}` are
    not part of the address. They stay where the caller wrote them.
- Not addresses, so they keep TE-1043's `<wbr>` exactly as before:
  - a run with no dot, such as `tel:+1801…`;
  - a dotted run whose last label is numeric, or mixes letters and digits: `v2.37.0`,
    `10.0.0.1/…`, `ref-2026.07a…`, and (TE-1262) `mortgage.application.processing.123…`
    or `….reference2026`. These are byte-equal to v2.37.0; no prefix of them is spanned;
  - letters glued in front of a scheme (`Visithttps://…`);
  - a Windows path;
  - `ftp:` and other schemes, whose host follows a `/`;
  - an address the caller broke with a line break: each line is its own run, as before.

  A long run with no address keeps TE-1043's `<wbr>` exactly as before.
- Whole or nothing (TE-1262): a run that holds an address goes into the span in full, so
  no part of a 40+ run is left outside it unbroken. Inside the span each address is one
  piece with no `<wbr>`. Text glued to the address keeps TE-1043's `<wbr>` only when it
  is itself 40 or more characters, else the span's CSS breaks it.
  - Before this, the span held the address alone. Text glued to it was left outside, with
    no `<wbr>` when under 40 characters.
  - On RELLO-E43's `buildCriticalDriftEmail` metadata card, AUDIT 30's
    `mortgage.application.processing.123456789012345678901` made the email 382 px wide at
    320 and 375 px. It now fits, with the full CSS and with Gmail's.
  - An address followed by 39 `)` made a card 396 px wide; that now fits too.
  - `MortgageApplicationReferenceNumber.Ph.D.` was spanned only up to `.Ph`. Its last
    label `D` is a single letter, so it is no address, and it is byte-equal to v2.37.0.
- Accepted side effect (KA ruling, 2026-11-07): a long dotted file name ending in
  letters, such as `averyveryverylongreportname-final-version.pdf`, now counts as a bare
  host. It is kept whole inside the span rather than split by `<wbr>`. The span's CSS
  still keeps it inside a phone screen.
- A run in a script the browser breaks by itself (Thai, Han, Hangul and others, TE-1060)
  is still left whole with no span, as at v2.36.0, even when it holds an address.
- TE-1187: a signer name with an unbroken piece of 16 or more characters is wrapped in
  the same span. A piece ends at a space or after a hyphen. On v2.37.0, 16 "W"
  overflow a 320 px screen and 20 overflow 375 px; a 36-character unbroken name made the
  email 391 px wide at 375 px, and now fits. Ordinary names are unchanged.
- Visible text, the plain-text part, the subject, every href, src and alt, and every
  render with no address are byte-equal to v2.37.0. Across a 65,934-render corpus, every
  slot, audience and brand shape was compared against the v2.37.0 dist, with 0 failures.
  The corpus includes AUDIT 30's inputs and shapes, and its 591 edge inputs.
- One v2.36.0 test (`long-run-break.test.ts`, "the test is per run") used a long URL as
  its example of a run that is still chunked. It now uses a long id, because a URL no
  longer is.

No new export, prop or type. Consumers pick this up on their next pin bump.

## v2.37.0 — 2026-11-06

**Changed: under a brand, the plain-text part opens with the brand's name (TE-1207)**

`renderRelloEmail` already drew the sender's brand in the HTML header (the business's
logo, or its name as header text). The plain-text part never named it: it began with the
kicker, so a text-only reader of mail sent for an agent or business saw an app word and
no business. Kelly's rule (2026-10-30, 2026-11-06): client mail carries the agent's
business; the app name may appear small, never as the main branding.

- When a brand is passed on consumer or pro mail and it has a name, the text part's first
  line is that name, the same one the header prints (the logo's alt text, or the header
  text): whitespace and line breaks collapsed, nothing else changed. The kicker follows on
  line 2 exactly as before, and every line after it is as it was.
- A brand with no name names nobody, in the header and now in the text: the text opens
  with the kicker as at v2.36.0.
- TE-1222: the text name line drops every C0 and C1 control character (U+0000-U+001F,
  U+007F-U+009F) after the flattening, then collapses and trims; a name that is only
  controls names nobody. The HTML header is unchanged and still prints the name as it was.
- With no brand (absent, undefined or null) and on admin mail, which ignores a brand, every
  byte of the text and the HTML is as at v2.36.0. The HTML never changes, branded or not.
- No new export, prop or type. Callers need no change. A caller that already writes the
  business name into its own kicker (Home Scout, Newsletter Studio, PreQual Pro) will now
  see it on line 1 and again in the kicker; that is the ruled shape.

Consumers pick this up on their next pin bump to `#v2.37.0` (published after audit).

## v2.36.0 — 2026-11-03

**Fixed: a very long unbroken run no longer stretches an email**

An auto-layout table sizes itself to the widest thing it cannot break. A caller's
900-character unbroken string (a URL, an id, a pasted blob) made a 600 px email
thousands of pixels wide on every audience; measured in headless Chromium before
this change, 900 ASCII characters in one slot gave a document 5,563 to 12,303 px
wide (TE-1043; The-Home-Scout's `breakLongRuns` workaround, TE-1050, split emoji).

- `renderRelloEmail` gives a very long run a place to break. A run is what lies
  between two characters a browser can already wrap a line at: ASCII space, tab,
  CR, LF, U+0085, U+1680, U+2000-U+2006, U+2008-U+200B, U+2028, U+2029, U+205F
  and U+3000 (so a sentence spaced with U+2003 is ordinary prose, TE-1052; the
  list was measured in Chromium with Latin words around each character). A
  run of 40 or more characters (counted as user-perceived characters) that holds
  no Thai, Lao, Khmer, Myanmar, Han, Hiragana, Katakana or Hangul gets a
  `<wbr>` between chunks of 10, in every slot that holds caller text: kicker, headline,
  badge, detail, paragraphs, card title / label / value, button label and note,
  secondary and further link labels, signer reply line, name, title and phone,
  the three footer lines, the preference link, and the brand name shown as
  header text. `<wbr>` is an element, not a character: no text is added and the
  visible text equals the input.
- Each chunk is escaped on its own after the split, so a boundary never falls
  inside an entity (`&amp;`); the split is on `Intl.Segmenter` graphemes, so an
  emoji, a flag or a family emoji is never cut. Where `Intl.Segmenter` is missing
  the text is escaped and left whole, as before.
- **Ordinary mail is byte-identical to v2.35.0**: nothing is added to any email
  with no run of 40 or more unbroken characters, so the v2.32.0 / v2.33.0 render
  hashes pass unmodified. No CSS is added, so no table is re-laid-out (a
  `overflow-wrap:anywhere` style on the cells did re-lay-out them and broke
  ordinary words on a phone, TE-1051, and added 9,315 bytes to a 100-row digest).
  Plain-text parts, hrefs, the button URL and every other attribute are untouched.
- Characters a browser cannot wrap at (no-break space U+00A0, figure space
  U+2007, narrow no-break space U+202F, word joiner U+2060, U+FEFF, the joiners,
  form feed and vertical tab) do not end a run: 45 characters of words joined by
  them are one unbroken run and get the `<wbr>`.
- **Text in a script a browser breaks by itself is left whole** (TE-1060). Thai,
  Lao, Khmer and Myanmar have no spaces between words and the browser finds the
  boundaries from a dictionary; Han, Hiragana, Katakana and Hangul break between
  nearly any two characters. A run holding any character of those eight scripts
  renders exactly as at v2.35.0, byte for byte: a `<wbr>` every 10 characters
  would cut words the browser keeps whole (Thai "ข้อมูล" became "ข้" / "อมูล").
  A long URL pasted straight against such text with no space is part of the same
  run and stays unbroken, as at v2.35.0 (never worse than before); with a space
  between them it is its own run and still gets the `<wbr>`.
- A token of 24 to 39 characters is below the threshold and renders as before:
  on a narrow phone it can still be as wide as it was at v2.35.0.
- Left alone on purpose: the fallback link (already `word-break:break-all`), the
  hidden preheader, the `<title>`, the signer's initials (cut to 3 characters),
  and every attribute.
- Not proved here: no mail client was opened. How Gmail, Outlook and Apple Mail
  treat `<wbr>`, and whether an address or URL over the threshold is still
  auto-linked, is not tested.

## v2.35.0 — 2026-10-30

**Added: PreQual Pro's email colors, and `./email` for CommonJS apps**

- `tokens/app-overrides.json` gains a `prequal-pro` block from PreQual Pro's own
  brand (primary #4060DE). Its consumer and pro mail used `defaults` until now. Its
  logo was already hosted at `https://hellorello.app/email/logos/prequal-pro.png`.
- `@rello-platform/ui/email` gains a `require` condition (`dist/email.cjs`). PreQual
  Pro is CommonJS Express with synchronous email builders. `dist/email.js` is
  unchanged apart from the new tokens.
- Renders for every other app are byte-identical to v2.34.0, and PreQual Pro's
  admin html and text parts are too. The hash baselines name that one exception
  (`hasNewTokens`).

## v2.34.0 — 2026-10-29

**Added: consumer and pro email can carry the sender's brand (`brand` input)**

`renderRelloEmail` takes an optional `brand: { name, logoUrl?, primary? }`
(`RelloEmailBrand`). On `consumer` and `pro` mail it replaces the sending app's logo,
name and colors with the agent's or tenant's. KA ruling 2026-10-29 (prompt 097), on
Kelly's report: *"Home Scout CTA emails should NOT have home scout branding. They need
to have the branding of the tenant or agent."* Widened to `pro` by KA amended 121
(2026-10-30), Kelly: *"Open House Hub, like Home Scout should not tout itself as an app
but instead feature the tenant or agent."*

- Header: the brand logo when `logoUrl` is a clean https URL whose path ends .png,
  .jpg, .jpeg or .gif (no credentials, whitespace or control characters), drawn with
  a `width="200"` attribute only (no height, so Outlook scales it in proportion) and
  `alt` = the brand name; CSS caps it at 200×64 (`max-width`, `max-height`,
  `height:auto`). Otherwise the brand name is the header text; an empty name shows
  nothing.
- The app's name and hosted logo appear nowhere: not in the header, logo, alt text or
  default kicker. A given `kicker` is written as given; the default kicker reads
  "Rello · from <company>" (or "Rello").
- Header band, button, links and signer initials use `brand.primary` when it is a
  `#rgb`/`#rrggbb` hex, darkened until white text on it reaches 3:1 and links 4.5:1.
  Otherwise the neutral default (the `defaults` tokens, as Rello reads them), never the
  sending app's color. Badge, detail text and card use the neutral default as well, so
  no app color shows under a brand.
- Nothing is gated: a brand with no usable logo, color or name still renders the whole
  email.
- `admin` mail ignores `brand`.
- `resolveRelloEmailBrand({ agentName, business, tenant })` is the one brand rule every
  app uses (KA amended 121): the agent's business wins as a whole, with a missing logo
  or color left missing, never taken from the tenant; otherwise the tenant. A business
  whose name is the leading words of the tenant's (or the reverse) is the tenant.
- Without `brand` (absent, undefined or null) every render is byte-identical to v2.33.0:
  `src/email/consumer-brand.test.ts` hashes every platform slug × {consumer, pro,
  admin} against `src/email/fixtures/v2.33.0-no-brand-<audience>.json` (written at
  b320298d), compares one full home-scout render per audience character for character,
  and re-checks the v2.32.0 logo-cut baseline.
- `moreLinks`: optional text links after `secondaryLink`, in the HTML and the text part,
  for an email with more than two choices (Open House Hub's showing feedback).
- New exports: `resolveRelloEmailBrand` and types `RelloEmailBrand`,
  `RelloEmailBrandLevelInput`, `ResolvedRelloEmailBrand`. No component, token or CSS
  change.

## v2.33.0 — 2026-10-29

**Changed: `pro` email draws the sending app's logo**

`renderRelloEmail` with `audience: "pro"` now draws the sending app's logo
(`relloEmailLogoUrl(app)`), as `consumer` already did. Only `admin` mail keeps
the Rello logo and palette. KA ruling 2026-10-29, on Kelly's report about Market
Intel's agent-facing emails: *"those dont include the Market intel logo or are the
correct colors for the app in rello ui."* Every app's email carries that app's logo,
whoever receives it. This also changes Harvest Home and The Drumbeat, whose emails are
`pro`.

- An app with no hosted logo (`pathfinder-pro`, `the-oven`, the engines…) shows its
  name as text in the header on `pro` mail, as on `consumer` mail. An unknown app
  still falls back to Rello.
- Nothing else in the output changes. `src/email/logo-by-audience.test.ts` renders
  every platform slug × {consumer, pro, admin}. With the header logo cut out, each
  render hashes the same as at v2.32.0 (`src/email/fixtures/v2.32.0-logo-baseline.json`),
  and the text part is identical.
- No export, type or signature change. No component, token or CSS change.

## v2.32.0 — 2026-10-28

**New: `@rello-platform/ui/email` — the shared transactional email shell**

A new pure-TypeScript subpath entry (`dist/email.js`, no `"use client"` banner, no
React/DOM/env) with one renderer, `renderRelloEmail(input) → { subject, preheader,
html, text }`, for the Rello-family transactional emails (sign-in links, invites,
notices, alerts). Layout is Kelly's "option A" (2026-10-28): the app logo, 96 px and
centered on the app's color, the kicker "<App> · from <Company>", the headline, then
body paragraphs, an optional info card, one button (+ the full link under it), an
optional secondary link, the signer and the footer. Three audiences: `consumer` (the
app's logo, the app's colors), `pro` (Rello logo, the app's colors) and `admin`
(Rello logo, Rello's colors).

- Every text value is HTML-escaped inside the renderer; button/link URLs must be
  absolute http(s) with no whitespace, control character or U+2028/U+2029 inside,
  or the button/link is dropped (so the plain-text part cannot gain a second link
  line); empty fields are omitted.
- App-slug and badge-tone lookups read own keys only, so an inherited name such as
  `constructor` or `__proto__` falls back like any unknown value.
- Colors are each app's own rello-ui colors (Kelly 2026-10-29: "I don't like the
  black. Each app has its own colors in Rello ui that should match."), read at render
  time from `tokens/app-overrides.json` — `apps.<key>.<field>`, else
  `defaults.<field>`; no hex is copied into the renderer. Header band and button =
  `primary`; badge = a tint of `accent`; detail line, card labels, notes and footer =
  `secondaryText`; info card = `rowBackground` + `cardBorder`. Slugs whose JSON key
  differs are mapped explicitly (`RELLO_EMAIL_TOKEN_KEY_FOR_SLUG`): `home-stretch` →
  `the-homestretch`, `home-scout` → `the-home-scout`; a slug with no block
  (`prequal-pro`, `the-oven`, the engines) gets `defaults`; the `conversations` block is
  not a platform slug and is unused. Admin mail uses Rello's colors (no more
  `#111827`). Readability is enforced in the renderer: white header text ≥ 3:1 (a
  primary under that is darkened — none is today), links, badge, secondary text and
  signer initials ≥ 4.5:1 (links are darkened for the-drumbeat, open-house-hub,
  newsletter-studio, market-intel and harvest-home). `resolveRelloEmailPalette()` and
  `relloEmailContrast()` are exported.
- **Removed before release (no consumer uses `/email` yet):** the `brandColor` input
  (the tenant color no longer drives the header or button), `resolveRelloEmailColor()`,
  `RELLO_EMAIL_DEFAULT_BRAND_COLOR` and `RELLO_EMAIL_ADMIN_COLOR`. `badge.tone` is still
  accepted but no longer picks a color (deprecated); the label carries the meaning.
- App names come from a `Record<PlatformSlug, string>`, so a new slug in
  `@rello-platform/slugs` fails the typecheck until it is named. Logos are PNGs at
  `https://hellorello.app/email/logos/<slug>.png` (served by Rello); apps without one
  get the app name as text.
- It renders only: no sending, no consent logic, no compliance footer rules.

Also: `@rello-platform/slugs` v0.7.0 → v0.8.0 (adds `prequal-pro`).

## v2.28.0 — 2026-06-24

**Fix: `UnderlineTabBar` — overflowing tab rows were silently clipped at desktop widths (no scroll affordance)**

The two scroll-edge fade gradients were classed `sm:hidden` — they only rendered
below the `sm` breakpoint (<640px). The scroll container is `overflow-x-auto
no-scrollbar`, so at desktop widths (≥640px) an overflowing tab row had ZERO visual
affordance: no fade, no scrollbar, no arrow. Tabs hidden off the right edge (e.g.
Closings' "Trust / Escrow" sub-tab clipped at ~1073px) were reachable by scroll/keyboard
but undiscoverable.

Fix (presentation-only, additive — no public API change): the component now detects
its own scroll state via a `ref` on the scroll container + a `scroll` listener and a
`ResizeObserver` (cleaned up on unmount), computing `canScrollLeft` / `canScrollRight`.
Edge fade gradients now render at ALL breakpoints, gated on the scroll-state booleans
instead of `sm:hidden`. Clickable scroll-chevron buttons (left/right, `aria-label`
"Scroll tabs left/right", 44px min touch target, focus-visible outline) appear on
whichever side has hidden tabs and scroll by ~one tab-width per click. The existing
ArrowLeft/Right/Home/End roving-tabindex keyboard nav is unchanged. `UnderlineTab` /
`UnderlineTabBarProps` are byte-for-byte identical — minor (additive behavior), not major.

Added `UnderlineTabBar.test.tsx` (6 tests asserting the affordance appears on overflow,
hides when the row fits, appears on both edges mid-scroll, scrolls on chevron click,
updates on scroll, and keyboard nav still cycles) + an `Overflow` Storybook story.

## v2.20.1 — 2026-06-22

**Fix: "Five Before 9" (`before-9`) dashboard illustration rendered washed-out / broken on light cards**

The `before-9` entry in `DASHBOARD_ILLUSTRATIONS` was the only illustration flagged
`dark: true`. The dark branch in `CardIllustration` renders the icon white (`#fff`)
inside a near-invisible white-tinted container (`rgba(255,255,255,0.06)`) — correct
only on a dark card surface. Every Rello dashboard hero-card surface is LIGHT
(`var(--hero-card-background, var(--card-background))`), so on `/mlo` the Dawn
illustration showed as a faded/ghosted ("broken") graphic while its siblings
(`conversations`, `market-intel`, `neighborhood-intel` — all light) rendered crisp
accent-colored icons in accent-tinted tiles.

Fix: drop the `dark: true` flag from `before-9` so it renders the accent (`#D4943A`)
Dawn icon in an accent-tinted container, consistent with every other dashboard card.
The `DawnIcon` SVG and `RadialBurst` pattern were already valid vectors — the defect
was purely in the dark-mode rendering branch being applied on a light surface.
(Finding 13B / smoke BUG-09.) No API/export surface change; patch-level.

## v2.15.0 — 2026-05-28

**UnderlineTabBar — canonical hoist (RELLO II T4)**

Hoisted Rello CRM's `UnderlineTabBar` primitive into `@rello-platform/ui/client` per
RELLO II CONSOLIDATED-GATED-LOCKS-260526 Block D #3. Rello had 12 in-app consumers
(leads pipeline, settings hubs, conversations, today, team, daily-plan, brand-white-label,
PageHeader composite, HubTabBar wrapper) all importing from a single source file —
hoisting makes the primitive available to every other spoke + future RELLO II surfaces
without copy-paste.

```ts
import { UnderlineTabBar, type UnderlineTab } from "@rello-platform/ui/client";
```

Surface:

- **Button mode** (`onChange` driven) — caller wires URL state (`router.replace`) and/or
  analytics side-effects.
- **Link mode** (per-tab `href`) — tab renders as `<Link href={href} scroll={false}>` so
  middle-click + right-click + cmd-click open in a new tab natively. `onChange` still
  fires via the Link's `onClick` so analytics side-effects survive the migration.
- Bold-on-active (icon stroke + label weight heavier on active tab), `border-b-2`
  brand-primary on active, horizontal-scroll overflow with mobile fade gradient at scroll
  edges, ArrowLeft/Right/Home/End keyboard nav, 44px minimum touch targets, design-token
  fallbacks throughout (`var(--brand-primary, #2563eb)`, `var(--neutral-200, #e5e7eb)`, …).
- Optional `count` badge (rendered only when `> 0`), optional `hidden` / `disabled` per
  tab, optional `replace` (paired with `href` → `router.replace` semantics for tab
  surfaces that don't want each tab visit to push a history entry).
- WAI-ARIA tabs pattern (`role="tablist"` + `role="tab"` + `aria-selected` +
  `aria-controls={"tabpanel-" + id}`); `ariaLabel` required.

**Consumer note:** zero behavior change relative to the in-repo Rello copy this hoist
replaces. Mechanical refactor. The Rello pin bump to `#v2.15.0` lands in the same wave;
all 12 import sites swap from `@/components/ui/UnderlineTabBar` to
`@rello-platform/ui/client` and the local copy is deleted.

## v2.13.0 — 2026-05-21

**DashboardShell nav items migrate from `<button>` to `<Link>` for right-click "Open in new tab/window"**

Sidebar + mobile nav items now render as Next.js `<Link href={item.href}>` when `href` is present, instead of `<button onClick={...}>`. Right-click "Open in new tab/window", middle-click, Cmd-click, and Cmd-Shift-click all work browser-native — the multi-window MLO / RE-agent workflow no longer requires copy-pasting URLs.

```ts
// Type contract — href stays optional (backwards-compatible)
interface DashboardNavItem {
  icon: React.ReactNode;
  label: string;
  href?: string;                 // when present → renders <Link>
  onClick?: () => void;
  ariaLabel?: string;
  variant?: "primary" | "accent" | "danger";
}
```

When `href` is absent, the item renders as a `<button>` and `onNavClick(item)` is the only handler — preserves the variant action-button pattern (`variant: "danger"` "Sign out", etc.).

**`onNavClick` semantics change:** Previously consumers passed `onNavClick={(item) => router.push(item.href)}` to do navigation. The `<Link>` now handles navigation itself. `onNavClick` still fires from the `<Link>` `onClick` handler (no `preventDefault`) and should be used for analytics-side-effects only. Consumers that currently use it for `router.push` should drop the push call — keeping it produces a benign double-navigation but is wasted work.

**Peer dependency:** `next` is added as an optional peer dependency (`>=14.0.0`). All Rello-ecosystem consumers are Next.js apps; non-Next consumers that import `DashboardShell` will fail at module-resolve time. `next/link` is marked external in the build so the consumer's own Next.js install provides it.

**Plus:** ~22 `var(--token)` sites in `DashboardShell.tsx` gained hex fallbacks per `~/.claude/CLAUDE.md` Design-system invariant — every CSS var now degrades gracefully when its token is missing.

**Migration:** Spokes that always pass `href` on every nav item need no code changes — bump `@rello-platform/ui` to `2.13.0` and right-click works. Spokes that omit `href` on some nav items (action buttons) continue to render those as `<button>` unchanged. Coordinated per-spoke sweep tracked in `RELLO II SPEC-RIGHT-CLICK-NAVIGATION-FULL-BUILD.md` Wave 2.

## v2.12.0 — 2026-05-19

**DashboardShell.footerCustom is now collapse-aware (render-prop form)**

`footerCustom` accepts a function in addition to a ReactNode:

```ts
footerCustom?:
  | React.ReactNode
  | ((state: { collapsed: boolean }) => React.ReactNode);
```

When passed as a function, the Sidebar invokes it with `{ collapsed: !hovered }` so consumers can swap shapes between the 60px collapsed icon-rail and the 190px hovered/expanded pill. MobileNav always invokes the function with `collapsed: false` (the slide panel is always full-width at 280px).

**Why:** Drumbeat is the only spoke with a collapsible icon-rail. The v2.11.0 raw-ReactNode form forced consumers to either render a full-width pill that wrapped text inside the 60px rail, or reach into rello-ui DOM internals via a `ResizeObserver` hack to derive collapsed state. The render-prop variant is the clean structural fix.

**Consumer note:** Backwards-compatible — passing a `ReactNode` continues to work unchanged. Migrate to the function form only when you need shape-swap on collapse (currently Drumbeat). New Storybook story `WithFooterCustomCollapseAware` demonstrates the icon-square ⇄ full-pill swap.

## v2.11.0 — 2026-05-18

**DashboardShell.footerCustom slot (raw-element rendering)**

Adds `footerCustom?: React.ReactNode` to `DashboardShell` for downstream apps that need to render footer-action elements outside the `variant` system (hardcoded brand colors, bespoke shapes). The slot renders unchanged at the very bottom of the sidebar — caller owns all styling.

Use case: cross-app "Return to Rello" pill, locked to HR's `#c05621` warm-orange visual. The existing nav-item `variant` props (`primary` / `accent` / `danger`) bind to per-app brand CSS variables, so they can't express the platform-wide visual lock; `footerCustom` lets the consumer pass a raw `<button>` with hardcoded color.

**Consumer note:** Additive — existing apps unaffected. New Storybook story `WithFooterCustomReturnToRello` demonstrates the canonical shape.

## v2.10.0 — 2026-05-17

**DashboardCardIllustration default is now viewport-responsive**

- Default size (when prop omitted): `clamp(48px, calc(40px + 3vw), 88px)`
  - 320px viewport → ~49px
  - 1024px viewport → ~71px
  - 1440px+ viewport → 88px (capped)
- Explicit `size={N}` (number) callers unaffected — explicit always wins.

**New prop on CardIllustration:** `sizeOverride?: string` — CSS-expression dimension override (used by DashboardCardIllustration to inject the clamp). Track + App variants unchanged.

**Why:** Fixed-pixel illustration sizes don't adapt to screen width. Kelly UX lock 2026-05-17: large on desktop, smaller on mobile. The clamp range matches the canonical pre-v2.9.0 88px on wide desktops while shrinking gracefully.

**Consumer note:** Rello cards passing explicit `size={56}` continue rendering at 56px. Paired Rello-side dispatch removes those explicit values so they inherit the responsive default.

## v2.9.0 — 2026-05-17

**Tuned — DashboardCardIllustration defaults (smaller + lighter)**

- `DashboardCardIllustration` defaults updated to match the canonical Rello dashboard chrome:
  - `size` default 88 → 56
  - `iconSize` default 48 → 28
  - `bgOpacity` default 0.14 → 0.08
- Cards passing explicit values continue to render at those values — explicit always wins.
- CardIllustration (the underlying primitive) defaults unchanged; only the Dashboard variant.
- TrackCardIllustration + AppCardIllustration unaffected.

**Why:** Rello dashboard cards that don't pass explicit size/iconSize/bgOpacity rendered larger + denser than the canonical lock established by the Hero cards + Welcome modal tiles (all use 56/28/0.08). Tuning the defaults normalizes the un-touched refit cards automatically without per-card edits.

**Consumer note:** No code change required at consumer side beyond pin bump. Cards that omit the props pick up the new defaults; cards that pass explicit values are unaffected.

## v2.8.1 — 2026-05-16

**Fix — `CardIllustration` icon centering**

- `src/components/card-illustration/CardIllustration.tsx` — wrap Layer 3
  icon in `<div className="relative flex items-center justify-center">`
  instead of `<div className="relative">`. The wrapper now flex-centers
  the SVG within itself, neutralizing the line-box descender that SVG's
  default `display: inline` introduces. Without this, the icon sat at the
  top of the wrapper (above the descender space), making it visually
  shift up by a few pixels inside the 88px bounding box.

**Why:** Visible-UI bug reported by Kelly 2026-05-16 against The Oven
dashboard after the v2.8.0 chrome refit landed — illustrations were
clearly not centered in their tinted-tile bounding boxes. Affects every
consumer of `CardIllustration`, `DashboardCardIllustration`,
`TrackCardIllustration`, and `AppCardIllustration` (all share the same
underlying primitive).

**Consumer note:** Patch-only fix, no API changes. Spokes on v2.8.0
(Rello, The Oven as of 2026-05-16) should bump pin to v2.8.1.

## v2.8.0 — 2026-05-15

**Additions — Dashboard Illustration Expansion (22 new icons + 22 new entries)**

- `src/icons/dashboard-icons.tsx` — 22 new icon function exports, in-style with the existing 4 (DawnIcon / SignalIcon / PulseIcon / AtlasIcon). 48×48 viewBox, 5-layer composition, single-accent theming. New icons: `MyPipelineIcon`, `ActionsIcon`, `BrainIcon`, `FlowIcon`, `DocsIcon`, `RateAlertIcon`, `PreQualIcon`, `LoanVolumeIcon`, `ClosingIcon`, `HRAssessmentsIcon`, `HSProgressIcon`, `OpenHouseIcon`, `MailboxIcon`, `FollowupIcon`, `AppGridIcon`, `FunnelIcon`, `TrophyIcon`, `TeamPipelineIcon`, `LeadPoolIcon`, `RoutingIcon`, `TeamActivityIcon`, `TeamDawnIcon`.
- `src/icons/index.ts` — 22 new names added to the dashboard-icons re-export.
- `src/components/card-illustration/dashboard-illustrations.tsx` — 22 new entries in `DASHBOARD_ILLUSTRATIONS`: `my-pipeline`, `actions`, `brain`, `flow`, `docs`, `rate-alert`, `pre-qual`, `loan-volume`, `closing`, `hr-assessments`, `hs-progress`, `open-house`, `mailbox`, `followup`, `app-grid`, `funnel`, `trophy`, `team-pipeline`, `lead-pool`, `routing`, `team-activity`, `team-dawn`. Each entry: codename (in "The X" pattern) + section + accent hex + pattern (cycled across the existing 6 primitives) + icon ref + optional `dark` flag.
- Cohesion: no consecutive entry shares pattern + accent-hue family. `team-dawn` is the sibling-variant of `before-9` for the Team Before 9 surface; same horizon-and-sun motif, distinguishable via smaller sun + two-figure silhouettes.

**Why:** Resolves `DISCOVERED-DASHBOARD-CARD-CHROME-DRIFT-2026-05-15.md`. Honors Kelly's stated unique-illustration-per-card visual contract. Additive surface only — no breaking changes.

**Consumer note:** All 22 new illustration keys are available immediately after pin bump. Rello consumer refit ships in a paired PR (see `BUILD-|-FEATURE-ADDS/DASHBOARD-CARD-CHROME-AND-VISUAL-INTEREST/` build spec).

## v2.4.0 — 2026-05-10

### Added — DRUMBEAT RELLO-UPSELL Phase 4 PR-1

- **`RelloUpsellNudge`** (`@rello-platform/ui/client`) — ghost-styled, never-modal,
  dismissible upgrade-to-Rello nudge primitive. Six-seam upgrade pattern shipped by
  `SPEC-DRUM-RELLO-UPSELL` §Component primitive decision. Props per §Desired State:
  `seam`, `headline`, `body`, `ctaLabel?`, `onClick`, `onDismiss`, `icon?`. No business
  logic — consumer wires entitlement read, embedded-mode suppression, telemetry, and
  session-scoped dismiss persistence at the Drumbeat-side `<RelloUpsellSeam>` wrapper.
  Sibling spokes (HH / SCOUT / OHH / PFP / NS / CO-MARKETING) adopt the same primitive
  per `feedback-per-app-rebuilds-inherit-platform-admin-rebuild-precedent`.

### Notes

- Component ships through `src/client.ts` only (carries `"use client"` semantics).
- Prop interface co-located in `src/components/rello-upsell-nudge/index.ts` per Rule E.
- ARIA: `role="region"`, `aria-label="Rello upgrade option"`; dismiss button
  `aria-label="Dismiss upgrade nudge"`; Escape-key dismisses while focus is inside.
- 44px-minimum touch target on both CTA and dismiss × controls.
- Composes existing `Button` primitive — no new third-party deps.

## v2.3.0 — 2026-05-09

### Added — DRUMBEAT Wave 0 hoisted shared primitives

- **`SessionRetryBanner`** (`@rello-platform/ui/client`) — session/network retry banner with
  parameterized headline + retry label. Hoisted from `~/The-Drumbeat/src/components/AppLayout.tsx`
  per `DISCOVERED-PLATFORM-TOAST-RETRY-PATTERN-HOIST-RELLO-UI-2026-05-08`.
- **`ErrorBanner`** (`@rello-platform/ui/client`) — two-mode error banner: retry-mode
  (when `onRetry` provided) + reason-mode (when `reason` provided + no `onRetry`). Covers
  Rello campaigns + lead-conversion canonical patterns.
- **`WizardShell`** (`@rello-platform/ui/client`) — multi-step wizard container composing
  `SegmentedProgress` + `Badge` + `Button`. Pure container; consumer holds form state +
  validation + autosave debounce.
- **`MultiFeedbackWidget`** (`@rello-platform/ui/client`) — N-option feedback widget with
  optional per-option correction-text gate. Extends the `WasThisHelpful` pattern.
- **`VoiceCorpusInput`** (`@rello-platform/ui/client`) — paste-or-upload writing-samples
  multi-entry input with min/max gating, word-count badges, and `.txt` upload support.

### Notes

- All five components ship through `src/client.ts` only (carry `"use client"` semantics).
- Prop interfaces co-located in each component's `index.ts` per Rule E type-discipline.
- Composes existing primitives (`Button`, `Badge`, `SegmentedProgress`, `Textarea`) — no
  new third-party deps.

## v2.2.0 — 2026-05-09

- DashboardShell a11y — aria-label sweep + 44px touch targets. `DashboardNavItem.ariaLabel?`
  added (additive, optional). Mobile hamburger sized to 44×44px. Active nav button gets
  `aria-current="page"`. Closes axe button-name violations on collapsed-sidebar icon-only
  buttons surfaced by RCAL Phase 5 /calendar live smoke 2026-05-09.

## v2.1.0 — 2026-04-?? (pre-CHANGELOG)

- `DialButton` extracted from softphone-aware dial flow
  (`DISCOVERED-PLATFORM-DIAL-BUTTON-EXTRACTION-20260507`).

## v2.0.x — 2026-04-?? (pre-CHANGELOG)

- Two-entry split (`src/index.ts` server-safe, `src/client.ts` client-only) per
  `DISCOVERED-RELLO-UI-RUNTIME-IMPORT-FAILURE-ON-RAILWAY-041726`.
