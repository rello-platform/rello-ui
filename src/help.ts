/**
 * @rello-platform/ui/help
 *
 * The help components: the article, the Help Center home, the search, the bubble's Help tab, "help couldn't load",
 * "Was this helpful?" and the pieces they are made of. Client components, like `@rello-platform/ui/client` (tsup emits
 * `"use client"` at the top of this entry's dist bundle).
 *
 * Consumers:
 *   import { HelpArticle, HelpTab } from "@rello-platform/ui/help";
 *   import { HelpBubble, WayThere } from "@rello-platform/ui/client";
 *
 * Why this entry exists (v3.0.0): `dist/client.js` is one file, so a page that imports one Button carries all of it.
 * Only a Help page and an opened Help tab use these, and they had added about a third to that file.
 *
 * What stays in `/client`: HelpBubble (on every page, and it imports none of these: the app hands it HelpTab through
 * `tabs[].render`), and WayThere (it draws with the Setup Guide's pieces).
 *
 * `splitting` is off, so a module both entries import is copied into both files. Nothing here may therefore share a
 * React context or module-level state with anything in `/client`; src/help-entry-shared-state.test.ts checks that.
 * Their words, types and pure helpers are in the root entry, `@rello-platform/ui`.
 */

export * from "./components/help-article";
export * from "./components/help-center-home";
export * from "./components/help-search";
export * from "./components/help-tab";
export * from "./components/help-unavailable";
export * from "./components/was-this-helpful";

/* The pieces HelpArticle is made of; also usable on their own. */
export * from "./components/glossary-term";
export * from "./components/plan-badge";
export * from "./components/quick-answer";
export * from "./components/step-screenshot";
export * from "./components/video-slot";
