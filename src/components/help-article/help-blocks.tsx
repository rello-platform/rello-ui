"use client";

import * as React from "react";
import type { HelpBlock, HelpBundle, HelpCalloutKind, HelpGoTo, HelpStep } from "@rello-platform/help-content";
import { helpStepAnchorId, readHelpGoTo, type HelpArticleCopy, type StepScreenshotCopy } from "../../lib/help-article";
import type { HelpGoToStep } from "../../lib/help-home";
import { StepScreenshot } from "../step-screenshot/StepScreenshot";
import { HelpPicture, usableHelpPicture } from "../step-screenshot/help-picture";
import { HelpHeading } from "./help-heading";
import { ChevronRight } from "./help-icons";
import { HelpInlines, useHelpInlineSettings } from "./help-inline";

/*
 * The body of a help article (v2.65.0, P-6), block by block, to the approved M2/M3 layout:
 *   - "before-you-start" callout → a section with its heading and list; "good-to-know", "tip" and "troubleshooting"
 *     → folds (<details>) titled "Good to know", "Pro tips", "Troubleshooting" (or the callout's own title).
 *   - consecutive Q&A blocks → one <dl>.
 *   - a section heading whose section holds only folds is read by screen readers but not shown (M2's "More about this").
 *   - steps → numbered, each with its picture (StepScreenshot) and, when the step has `goTo` AND the app passes `onGoTo`,
 *     a real "Take me there" button that calls it (R-19). The highlight on arrival is the app's / P-7's.
 * Unknown kinds are skipped and logged once; nothing here throws on odd content.
 */

export interface HelpBlocksSettings {
  variant: "page" | "panel";
  images: HelpBundle["images"];
  /** The heading level for a section ("h2" block): 2 on the page, 5 in the panel. Steps are one below. */
  sectionLevel: number;
  /** Prefix for heading ids, so two articles on one screen don't share ids. */
  idPrefix: string;
  copy: Pick<HelpArticleCopy, "takeMeThere" | "calloutBeforeYouStart" | "calloutGoodToKnow" | "calloutTip" | "calloutTroubleshooting">;
  stepCopy?: Partial<StepScreenshotCopy>;
  /** v2.66.0: the second argument names the step, for the way-there note (WayThere). */
  onGoTo?: (goTo: HelpGoTo, step: HelpGoToStep) => void;
  /** Each step's number in reading order (`numberHelpSteps`), so several steps blocks count on. */
  stepNumbers: ReadonlyMap<HelpStep, number>;
}

/**
 * Numbers every step in reading order, the same walk as `collectHelpSteps` ("On this page"): steps blocks, and steps
 * inside callouts and Q&A answers. Computed from the content each render, so a re-render can't renumber.
 */
export function numberHelpSteps(blocks: readonly HelpBlock[] | null | undefined): Map<HelpStep, number> {
  const out = new Map<HelpStep, number>();
  const walk = (list: readonly HelpBlock[]) => {
    for (const b of list) {
      if (!b || typeof b !== "object") continue;
      if (b.t === "steps" && Array.isArray(b.items)) {
        for (const st of b.items) if (st && typeof st.title === "string" && !out.has(st)) out.set(st, out.size + 1);
      } else if (b.t === "callout" && Array.isArray(b.c)) walk(b.c);
      else if (b.t === "qa" && Array.isArray(b.a)) walk(b.a);
    }
  };
  if (Array.isArray(blocks)) walk(blocks);
  return out;
}

const FOLD_KINDS: ReadonlySet<string> = new Set(["good-to-know", "tip", "troubleshooting"]);

function isFold(b: HelpBlock | undefined): boolean {
  return !!b && b.t === "callout" && FOLD_KINDS.has(b.kind);
}

function calloutTitle(kind: HelpCalloutKind, title: string | undefined, copy: HelpBlocksSettings["copy"]): string {
  if (typeof title === "string" && title.trim() !== "") return title;
  switch (kind) {
    case "before-you-start":
      return copy.calloutBeforeYouStart;
    case "good-to-know":
      return copy.calloutGoodToKnow;
    case "tip":
      return copy.calloutTip;
    case "troubleshooting":
      return copy.calloutTroubleshooting;
    default:
      return "";
  }
}

export function HelpBlocks({
  blocks,
  settings,
  insertAfter,
}: {
  blocks: readonly HelpBlock[] | null | undefined;
  settings: HelpBlocksSettings;
  /** Puts a node after the block at this index (the video goes after the steps). */
  insertAfter?: { index: number; node: React.ReactNode };
}) {
  const inline = useHelpInlineSettings();
  if (!Array.isArray(blocks)) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (!b || typeof b !== "object") continue;
    if (b.t === "qa") {
      // Gather the run of Q&A blocks into one definition list.
      const run: Extract<HelpBlock, { t: "qa" }>[] = [];
      let j = i;
      for (; j < blocks.length && blocks[j]?.t === "qa"; j++) run.push(blocks[j] as Extract<HelpBlock, { t: "qa" }>);
      out.push(
        <dl key={`qa-${i}`} className="rha-dl">
          {run.map((q, k) => (
            <div key={k}>
              <dt>
                <HelpInlines nodes={q.q} />
              </dt>
              <dd>
                <HelpBlocks blocks={q.a} settings={settings} />
              </dd>
            </div>
          ))}
        </dl>,
      );
      if (insertAfter && insertAfter.index >= i && insertAfter.index < j) out.push(<React.Fragment key="ins">{insertAfter.node}</React.Fragment>);
      i = j - 1;
      continue;
    }
    out.push(<React.Fragment key={i}>{renderBlock(b, i, blocks, settings, inline.warnOnce)}</React.Fragment>);
    if (insertAfter && insertAfter.index === i) out.push(<React.Fragment key="ins">{insertAfter.node}</React.Fragment>);
  }
  return <>{out}</>;
}

function renderBlock(
  b: HelpBlock,
  i: number,
  all: readonly HelpBlock[],
  s: HelpBlocksSettings,
  warnOnce: (key: string, message: string, detail: Record<string, unknown>) => void,
): React.ReactNode {
  switch (b.t) {
    case "p":
      return (
        <p>
          <HelpInlines nodes={b.c} />
        </p>
      );
    case "h2": {
      // A heading whose section is only folds: the folds' titles do the showing (M2 "More about this").
      let k = i + 1;
      while (k < all.length && all[k]?.t !== "h2" && isFold(all[k])) k++;
      const onlyFolds = k > i + 1 && (k === all.length || all[k]?.t === "h2");
      const id = typeof b.id === "string" && b.id !== "" ? `${s.idPrefix}${b.id}` : undefined;
      return (
        <HelpHeading level={s.sectionLevel} id={id} className={onlyFolds ? "rha-sr" : "rha-h2"}>
          <HelpInlines nodes={b.c} />
        </HelpHeading>
      );
    }
    case "ul":
    case "ol": {
      const items = Array.isArray(b.items) ? b.items : [];
      const List = b.t;
      return (
        <List>
          {items.map((it, k) => (
            <li key={k}>
              <HelpInlines nodes={it} />
            </li>
          ))}
        </List>
      );
    }
    case "steps":
      return <HelpSteps items={Array.isArray(b.items) ? b.items : []} settings={s} />;
    case "callout": {
      const title = calloutTitle(b.kind, b.title, s.copy);
      if (FOLD_KINDS.has(b.kind)) {
        return (
          <details className="rha-fold" data-kind={b.kind}>
            <summary>
              <span>{title}</span>
              <ChevronRight />
            </summary>
            <div className="rha-fold-in">
              <HelpBlocks blocks={b.c} settings={s} />
            </div>
          </details>
        );
      }
      if (b.kind !== "before-you-start") {
        warnOnce(`callout:${String(b.kind)}`, "[rello-ui.help-article] unknown callout kind; showing its content plainly", { kind: b.kind });
      }
      return (
        <section className="rha-callout" data-kind={b.kind}>
          {title ? (
            <HelpHeading level={s.sectionLevel} className="rha-h2">
              {title}
            </HelpHeading>
          ) : null}
          <HelpBlocks blocks={b.c} settings={s} />
        </section>
      );
    }
    case "figure": {
      const image = s.images?.[b.imageId];
      if (!usableHelpPicture(image)) {
        if (!image || image.standIn !== true) {
          warnOnce(`figure:${String(b.imageId)}`, "[rello-ui.help-article] figure has no picture to show; left out", { imageId: b.imageId });
        }
        return null;
      }
      return (
        <figure className="rha-figure">
          <HelpPicture image={image!} />
          {Array.isArray(b.caption) && b.caption.length > 0 ? (
            <figcaption>
              <HelpInlines nodes={b.caption} />
            </figcaption>
          ) : null}
        </figure>
      );
    }
    default:
      warnOnce(`block:${String((b as { t?: unknown }).t)}`, "[rello-ui.help-article] unknown block kind skipped", { t: (b as { t?: unknown }).t });
      return null;
  }
}

function HelpSteps({ items, settings: s }: { items: readonly HelpStep[]; settings: HelpBlocksSettings }) {
  const numbered = items
    .filter((st): st is HelpStep => !!st && typeof st.title === "string")
    .map((st, k) => ({ st, n: s.stepNumbers.get(st) ?? k + 1 }));
  if (numbered.length === 0) return null;
  return (
    <ol className="rha-steps" role="list" start={numbered[0]!.n}>
      {numbered.map(({ st, n }) => {
        const goTo = readHelpGoTo(st.goTo);
        return (
          <li key={n} className="rha-step" id={s.variant === "page" ? helpStepAnchorId(n) : undefined}>
            <HelpHeading level={s.sectionLevel + 1} className="rha-step-h">
              <span className="rha-stepnum">{n}</span> {st.title}
            </HelpHeading>
            <HelpBlocks blocks={st.body} settings={s} />
            {typeof st.shotId === "string" && st.shotId !== "" ? (
              <StepScreenshot image={s.images?.[st.shotId]} imageId={st.shotId} stepNumber={n} title={st.title} copy={s.stepCopy} />
            ) : null}
            {goTo && s.onGoTo ? (
              <button
                type="button"
                className="rha-btn rha-btn--primary rha-go"
                onClick={() => {
                  try {
                    s.onGoTo?.(goTo, { title: st.title, stepNumber: n });
                  } catch (err) {
                    console.error("[rello-ui.help-article] onGoTo threw", { goTo, err });
                  }
                }}
              >
                {s.copy.takeMeThere}
              </button>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
