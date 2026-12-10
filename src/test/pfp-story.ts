import type * as React from "react";
import type { HelpImage } from "@rello-platform/help-content";
import accountMenu from "../components/help-article/story-assets/account-menu.svg?no-inline";
import widgetsList from "../components/help-article/story-assets/widgets-list.svg?no-inline";
import loans from "../components/help-article/story-assets/loans.svg?no-inline";
import look from "../components/help-article/story-assets/look.svg?no-inline";
import buttons from "../components/help-article/story-assets/buttons.svg?no-inline";
import addToWebsite from "../components/help-article/story-assets/add-to-website.svg?no-inline";
import pasteCode from "../components/help-article/story-assets/paste-code.svg?no-inline";

/*
 * Story-only: PathfinderPro's tokens and the drawn stand-in pictures for "Put your rates on your website", shared by the
 * HelpArticle (v2.65.0) and Help Center (v2.66.0) stories. Imported `?no-inline`: Vite would inline small files as
 * `data:` URLs, which the article refuses on purpose. Not exported from the package.
 */
export const PFP_TOKENS = {
  "--brand-primary": "#1E3A5F",
  "--brand-accent": "#3B82F6",
  "--background": "#F8FAFB",
  "--card-background": "#FFFFFF",
  "--card-border": "#E5E7EB",
  "--foreground": "#111827",
  "--secondary-text": "#6B7280",
  "--row-background": "#F9FAFB",
  fontFamily: '"Open Sans", system-ui, sans-serif',
  background: "#F8FAFB",
} as React.CSSProperties;

function img(id: string, src: string, markers: HelpImage["markers"], alt: string): HelpImage {
  return { id, alt, desktop: { src, w: 1280, h: 800 }, markers, standIn: true, shotAt: null };
}

export const IMAGES: Record<string, HelpImage> = {
  "pfp.account-menu.open": img("pfp.account-menu.open", accountMenu, [{ n: 1, kind: "circle", x: 0.892, y: 0.035 }, { n: 2, kind: "circle", x: 0.77, y: 0.297 }, { kind: "box", x: 0.781, y: 0.27, w: 0.188, h: 0.055 }], "PathfinderPro with the account menu open in the top right. Rate Widget is the fourth item."),
  "pfp.rate-widget.list": img("pfp.rate-widget.list", widgetsList, [{ n: 1, kind: "circle", x: 0.857, y: 0.178 }, { kind: "box", x: 0.79, y: 0.15, w: 0.134, h: 0.055 }], "The Rate Widgets list with the + New rate widget button in the top right."),
  "pfp.rate-widget.loans": img("pfp.rate-widget.loans", loans, [{ n: 1, kind: "circle", x: 0.155, y: 0.265 }, { n: 2, kind: "circle", x: 0.488, y: 0.902 }, { kind: "box", x: 0.1, y: 0.237, w: 0.109, h: 0.055 }], "Step 1, Loans. Preset buttons at the top, Most Popular first."),
  "pfp.rate-widget.look": img("pfp.rate-widget.look", look, [{ n: 1, kind: "circle", x: 0.4, y: 0.31 }, { n: 2, kind: "circle", x: 0.47, y: 0.902 }], "Step 2, Look. Six look choices: Table, Tiles, Rounded, Stack, Strip and Ticker."),
  "pfp.rate-widget.buttons": img("pfp.rate-widget.buttons", buttons, [{ n: 1, kind: "circle", x: 0.11, y: 0.36 }, { kind: "box", x: 0.1, y: 0.237, w: 0.438, h: 0.225 }], "Step 4, Buttons. Button text and Link boxes."),
  "pfp.rate-widget.add-to-website": img("pfp.rate-widget.add-to-website", addToWebsite, [{ n: 1, kind: "circle", x: 0.172, y: 0.34 }, { kind: "box", x: 0.125, y: 0.312, w: 0.094, h: 0.055 }], "Add to Website. The first row has a dark Copy code button."),
  "pfp.illustration.paste-code": img("pfp.illustration.paste-code", pasteCode, [], "A website page with a box marked Paste your code here, and your rates below it."),
};

