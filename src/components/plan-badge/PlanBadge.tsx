"use client";

import * as React from "react";
import type { HelpPlan } from "@rello-platform/help-content";
import { PLAN_BADGE_DEFAULT_COPY, readHelpPlans, resolveHelpCopy, safeHelpHref, type PlanBadgeCopy } from "../../lib/help-article";
import { HelpStyles } from "../help-article/help-styles";
import { TagIcon } from "../help-article/help-icons";
import { cn } from "../../lib/cn";

/*
 * PlanBadge (v2.65.0, HELP PAGES P-6; platform spec §4.5 as ruled by R-10 and R-20 item 2).
 *   - The pill always reads "Included in: Rates" (the article's plans), text plus an icon, never colour alone.
 *   - The reader has none of the article's plans and their plan is known: under it, "Part of the Rates plan. You're on
 *     Signature." and one link, "See plans", to the app's plans page.
 *   - The reader's plan unknown (`userPlanKeys` null), or a plan we can't name: that line is left out, never a guess.
 *   - It decides nothing (R-5, R-10): the article always shows in full; this only picks the words.
 */

export interface PlanBadgeProps {
  /** The article's plans. */
  plans: HelpPlan[];
  /** The reader's plan keys, decided by the app; null when it doesn't know. */
  userPlanKeys: string[] | null;
  /** The app's plans page ("See plans"). */
  seePlansHref: string;
  /** Every plan (the bundle's `plans`), to name the reader's plan. Default: `plans`. */
  allPlans?: HelpPlan[];
  copy?: Partial<PlanBadgeCopy>;
  className?: string;
}

export function PlanBadge({ plans, userPlanKeys, seePlansHref, allPlans, copy: copyIn, className }: PlanBadgeProps) {
  const copy = resolveHelpCopy(PLAN_BADGE_DEFAULT_COPY, copyIn);
  const reading = readHelpPlans(plans, userPlanKeys, allPlans);
  if (reading.articlePlanNames.length === 0) return null;
  const href = safeHelpHref(seePlansHref);
  const youreOn = reading.readerPlanNames ? copy.youreOn(reading.readerPlanNames) : "";
  return (
    <div className={cn("rha-plan", className)} data-plan-status={reading.status}>
      <HelpStyles />
      <span className="rha-pill">
        <TagIcon />
        {copy.includedIn(reading.articlePlanNames)}
      </span>
      {reading.showPlanLine ? (
        <p className="rha-planline">
          <span>{[copy.partOf(reading.articlePlanNames), youreOn].filter((w) => w.trim() !== "").join(" ")}</span>
          {href ? <a href={href}>{copy.seePlans}</a> : null}
        </p>
      ) : null}
    </div>
  );
}
