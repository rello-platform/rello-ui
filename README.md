# @rello/ui

Shared UI component library for Rello applications.

## Installation

```bash
npm install @rello/ui
```

## Setup

Import the styles in your app:

```css
@import "@rello/ui/styles";
```

## Usage

```tsx
import { Button, Card, Input, Badge } from "@rello/ui";

function MyComponent() {
  return (
    <Card>
      <Input label="Email" placeholder="Enter your email" />
      <Button variant="primary">Submit</Button>
      <Badge variant="success">Active</Badge>
    </Card>
  );
}
```

## Components

- **Button** - primary, secondary, accent, ghost, danger, outline, link
- **Card** - CardHeader, CardTitle, CardDescription, CardContent, CardFooter
- **Input** - with label, error, hint, icons
- **Textarea** - multi-line input
- **Select** - Radix UI dropdown
- **Checkbox** - Radix UI checkbox
- **Label** - form label
- **Badge** - status badges with pipeline variants (hot, qualified, engaged, warming, cold)
- **Avatar** - with fallback
- **Dialog** - modal dialog
- **Spinner** - LoadingOverlay, PageLoader, CardLoader
- **EmptyState** - empty content placeholder
- **Pagination** - page navigation
- **Table** - data table with sorting
- **Progress** - progress bar

## Help Center components (`@rello-platform/ui/help`)

Their own entry since v3.0.0, so that pages which show no help don't carry them. In an app with the bubble on every page, load **HelpTab** when the tab is opened (`next/dynamic` or `React.lazy`), or every page carries them again. **HelpBubble**, **WayThere** and **SetupGuide** are in `@rello-platform/ui/client`.

Typed from `@rello-platform/help-content`; everything comes in as props (no env, no plan decisions, and no fetching but one: **VideoSlot** reads the public caption file whose address it was given).

- **HelpCenterHome** - the Help Center home: search, Start here, Popular this week, topics, Recently updated, Words to know, Still stuck, footer (v2.66.0)
- **HelpSearch** - the combobox search with `onZeroResults` once per distinct "no-match" query (v2.66.0)
- **HelpTab** - the HelpBubble's Help tab, controlled (`openSlug`) or uncontrolled, with the hand-off to Message us (v2.66.0)
- **WayThere** (`/client`) - outlines a `data-guide` target after "Take me there", shared with SetupGuide (v2.66.0); close button on its note (v2.67.0)
- **HelpArticle** - one article, `variant="page" | "panel"` (v2.65.0); `showFeedback={false}` leaves out "Was this helpful?" (v3.0.0)
- **QuickAnswer**, **PlanBadge**, **StepScreenshot** / **ScreenshotLightbox**, **VideoSlot**, **GlossaryTerm**, **HelpUnavailable** (v2.65.0); pictures show outlines and rings only, no numbers in any view (v2.68.0); a ready video has an `#video` anchor, its running time and chapter buttons (v2.69.0); captions from another site are read by the page, and that host sends `Access-Control-Allow-Origin` (v3.0.1); they stand in a strip under the film, with buttons for captions and full screen (v3.1.0)
- **WasThisHelpful** (with `onNote`); **HelpBubble**, **SetupGuide** (`/client`)

Their words and pure helpers (`HELP_*_DEFAULT_COPY`, `mintHelpClientEventId`, `helpSearchCanRun`, …) are in the root entry.

## Design Tokens

Brand colors, pipeline stages, and status colors are defined as CSS variables:

- `--brand-primary` / `--brand-accent`
- `--hot`, `--qualified`, `--engaged`, `--warming`, `--cold`
- `--success`, `--warning`, `--error`, `--info`

## Contributor setup

After cloning, run `npm run hooks` once to wire the husky hooks (`core.hooksPath .husky`). This used to be the `prepare` script; C-33 (2026-09-16) moved it off the `prepare` name because npm runs a nested, lockfile-less install inside every git dependency whose manifest carries `prepare` (or `build`), and one such install failed two app builds on a registry blip.
