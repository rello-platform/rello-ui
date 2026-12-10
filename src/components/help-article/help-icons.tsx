"use client";

import * as React from "react";

/* Small line icons for the help pieces. Decorative: every one is aria-hidden; the words beside them carry the meaning. */

const P = { viewBox: "0 0 24 24", "aria-hidden": true, focusable: false, className: "rha-ic" } as const;

export const ChevronRight = () => (
  <svg {...P}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);
export const ChevronLeft = () => (
  <svg {...P}>
    <path d="M15 6l-6 6 6 6" />
  </svg>
);
export const ExternalIcon = () => (
  <svg {...P}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);
export const ZoomIcon = () => (
  <svg {...P}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);
export const CloseIcon = () => (
  <svg {...P}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
export const PlayIcon = () => (
  <svg {...P}>
    <circle cx="12" cy="12" r="9" />
    <path d="M10 8.5v7l6-3.5z" />
  </svg>
);
export const LinkIcon = () => (
  <svg {...P}>
    <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
  </svg>
);
export const TagIcon = () => (
  <svg {...P}>
    <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" />
    <circle cx="8" cy="8" r="1.5" />
  </svg>
);
