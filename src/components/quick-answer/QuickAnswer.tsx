"use client";

import * as React from "react";
import type { HelpArticle } from "@rello-platform/help-content";
import { QUICK_ANSWER_DEFAULT_COPY, resolveHelpCopy, type QuickAnswerCopy } from "../../lib/help-article";
import { HelpStyles } from "../help-article/help-styles";
import { ChevronRight } from "../help-article/help-icons";
import { HelpHeading } from "../help-article/help-heading";
import { HelpInlines } from "../help-article/help-inline";
import { cn } from "../../lib/cn";

/*
 * QuickAnswer (v2.65.0, HELP PAGES P-6; platform spec §4.5). The box at the top of an article (M2): "Quick answer",
 * the answer in a sentence or two, then the click path ("Your name › Rate Widget › …") as an ordered list named
 * "Path". Nothing to say (no answer and no path) → nothing is drawn.
 */

export interface QuickAnswerProps {
  article: Pick<HelpArticle, "quickAnswer" | "path">;
  copy?: Partial<QuickAnswerCopy>;
  /** The heading's level: 2 on the article page (default), 5 inside the bubble's panel. */
  headingLevel?: number;
  className?: string;
}

export function QuickAnswer({ article, copy: copyIn, headingLevel = 2, className }: QuickAnswerProps) {
  const copy = resolveHelpCopy(QUICK_ANSWER_DEFAULT_COPY, copyIn);
  const id = React.useId();
  const answer = Array.isArray(article?.quickAnswer) ? article.quickAnswer : [];
  const path = Array.isArray(article?.path) ? article.path.filter((p) => typeof p === "string" && p.trim() !== "") : [];
  if (answer.length === 0 && path.length === 0) return null;
  const headingId = `${id}-qa`;
  return (
    <section className={cn("rha-qa", className)} aria-labelledby={headingId}>
      <HelpStyles />
      <HelpHeading level={headingLevel} id={headingId} className="rha-qa-h">
        {copy.heading}
      </HelpHeading>
      {answer.length > 0 ? (
        <p>
          <HelpInlines nodes={answer} />
        </p>
      ) : null}
      {path.length > 0 ? (
        <ol className="rha-path" aria-label={copy.pathLabel}>
          {path.map((p, i) => (
            <li key={i}>
              <span>{p}</span>
              {i < path.length - 1 ? <ChevronRight /> : null}
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
