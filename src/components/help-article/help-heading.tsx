"use client";

import * as React from "react";

export type HelpHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** Clamps a heading level to 1–6 (the panel starts at h4, so its sections and steps are h5 and h6). */
export function clampHeading(level: number): HelpHeadingLevel {
  const n = Number.isFinite(level) ? Math.round(level) : 2;
  return Math.min(6, Math.max(1, n)) as HelpHeadingLevel;
}

export function HelpHeading({ level, ...props }: { level: number } & React.HTMLAttributes<HTMLHeadingElement>) {
  const Tag = `h${clampHeading(level)}` as "h1";
  return <Tag {...props} />;
}
