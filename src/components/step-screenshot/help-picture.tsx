"use client";

import * as React from "react";
import type { HelpImage } from "@rello-platform/help-content";
import { helpMarkerBox, safeHelpHref } from "../../lib/help-article";

/*
 * A help picture with its markings laid on top (R-7: positions over the image, never drawn into it). The markings are
 * aria-hidden: the step's words carry the meaning. With a phone variant, phones get the phone picture and the desktop
 * markings are not laid over it (they were placed on the desktop picture).
 */

/** The picture we can show, or null (a stand-in with no picture yet, or an address we won't load). */
export function usableHelpPicture(image: HelpImage | null | undefined): { src: string; w: number; h: number } | null {
  const d = image && typeof image === "object" ? image.desktop : null;
  if (!d || typeof d !== "object") return null;
  const src = safeHelpHref(d.src);
  if (!src) return null;
  return { src, w: d.w, h: d.h };
}

function dims(n: unknown): number | undefined {
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.round(n) : undefined;
}

export function HelpPicture({ image, phone = true, eager = false }: { image: HelpImage; phone?: boolean; eager?: boolean }) {
  const desk = usableHelpPicture(image);
  if (!desk) return null;
  const phoneSrc = phone && image.phone && typeof image.phone === "object" ? safeHelpHref(image.phone.src) : null;
  const alt = typeof image.alt === "string" ? image.alt : "";
  const img = (
    <img
      src={desk.src}
      alt={alt}
      width={dims(desk.w)}
      height={dims(desk.h)}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
  const markers = Array.isArray(image.markers) ? image.markers.map(helpMarkerBox) : [];
  return (
    <span className="rha-iw" data-has-phone={phoneSrc ? "" : undefined}>
      {phoneSrc ? (
        <picture>
          <source media="(max-width: 639.98px)" srcSet={phoneSrc} width={dims(image.phone?.w)} height={dims(image.phone?.h)} />
          {img}
        </picture>
      ) : (
        img
      )}
      {markers.map((m, i) => {
        if (!m) return null;
        if (m.kind === "circle") {
          return (
            <span key={i} className="rha-mk" aria-hidden="true" style={{ left: `${m.left}%`, top: `${m.top}%` }}>
              {m.n ?? ""}
            </span>
          );
        }
        return (
          <span
            key={i}
            className="rha-hl"
            aria-hidden="true"
            style={{ left: `${m.left}%`, top: `${m.top}%`, width: `${m.width}%`, height: `${m.height}%` }}
          >
            {m.n !== null ? <span className="rha-mk">{m.n}</span> : null}
          </span>
        );
      })}
    </span>
  );
}
