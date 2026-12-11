import React from "react";

export interface GlyphProps {
  className?: string;
  "aria-label"?: string;
  "aria-hidden"?: boolean;
}

function glyphA11y(props: GlyphProps) {
  const hasLabel = Boolean(props["aria-label"]);
  return {
    role: hasLabel ? "img" : undefined,
    "aria-label": props["aria-label"],
    "aria-hidden": hasLabel ? undefined : (props["aria-hidden"] ?? true),
  };
}

/** Double spiral heart — love, favourites, saved */
export function GlyphSpiralHeart({ className = "h-5 w-5", ...rest }: GlyphProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...glyphA11y(rest)}>
      <path
        d="M16 27 C9 21 4 16 4 10.5 C4 6.8 6.8 4.5 10 4.5 C12.4 4.5 14.4 6 16 8.2 C17.6 6 19.6 4.5 22 4.5 C25.2 4.5 28 6.8 28 10.5 C28 16 23 21 16 27 Z"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 10.5 C10.5 9 12 9 12 10.5 C12 12 9.5 12.5 9.5 10.5 M21.5 10.5 C21.5 9 20 9 20 10.5 C20 12 22.5 12.5 22.5 10.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Fern tree with curled branches — growth, analytics */
export function GlyphFernTree({ className = "h-5 w-5", ...rest }: GlyphProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...glyphA11y(rest)}>
      <path d="M16 28 V6" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
      <path
        d="M16 11 C12 9 8 10 8 13 C8 15 10 15 11 14 M16 11 C20 9 24 10 24 13 C24 15 22 15 21 14"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M16 19 C11 17 7 18 7 21 C7 23 9 23 10.5 22 M16 19 C21 17 25 18 25 21 C25 23 23 23 21.5 22"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="16" cy="5.5" r="2.2" fill="currentColor" />
    </svg>
  );
}

/** Four-lobed X cross — close, cancel, add */
export function GlyphFourCross({ className = "h-5 w-5", ...rest }: GlyphProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...glyphA11y(rest)}>
      <path
        d="M8 8 L24 24 M24 8 L8 24"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="8" cy="8" r="2.5" fill="currentColor" />
      <circle cx="24" cy="8" r="2.5" fill="currentColor" />
      <circle cx="8" cy="24" r="2.5" fill="currentColor" />
      <circle cx="24" cy="24" r="2.5" fill="currentColor" />
    </svg>
  );
}

/** Looking-back bird (Sankofa inspired) — history, versions, repurpose */
export function GlyphSankofaBird({ className = "h-5 w-5", ...rest }: GlyphProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...glyphA11y(rest)}>
      <path
        d="M8 22 C8 15 13 12 19 13 C23 13.7 26 16.5 25 20 C24 23 19 25 13 24 L8 26 Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M18 13 C18 8 14 6 11 8 C9.5 9 10 11 12 11"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="12.5" cy="8.8" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** Sunburst star — new, highlight, AI magic */
export function GlyphSunburst({ className = "h-5 w-5", ...rest }: GlyphProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...glyphA11y(rest)}>
      <circle cx="16" cy="16" r="5" fill="currentColor" />
      <path
        d="M16 3 V8 M16 24 V29 M3 16 H8 M24 16 H29 M6.8 6.8 L10.3 10.3 M21.7 21.7 L25.2 25.2 M25.2 6.8 L21.7 10.3 M10.3 21.7 L6.8 25.2"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Four-petal brand flower with center hole — logo, loader */
export function GlyphBrandFlower({ className = "h-6 w-6", ...rest }: GlyphProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} {...glyphA11y(rest)}>
      <circle cx="18" cy="9" r="7" fill="currentColor" />
      <circle cx="18" cy="27" r="7" fill="currentColor" />
      <circle cx="9" cy="18" r="7" fill="currentColor" />
      <circle cx="27" cy="18" r="7" fill="currentColor" />
      <circle cx="18" cy="18" r="4.2" fill="#1B1B1A" />
    </svg>
  );
}

/** Striped mound — drafts, creator profile */
export function GlyphStripedMound({ className = "h-5 w-5", ...rest }: GlyphProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...glyphA11y(rest)}>
      <path
        d="M4 24 C4 14 9 8 16 8 C23 8 28 14 28 24 Z"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M8 19 H24 M11 14 H21"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Stacked bars — calendar, schedule, settings */
export function GlyphStackedBars({ className = "h-5 w-5", ...rest }: GlyphProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} {...glyphA11y(rest)}>
      <rect x="5" y="6" width="22" height="4.5" rx="2" fill="currentColor" />
      <rect x="8" y="13.75" width="16" height="4.5" rx="2" fill="currentColor" />
      <rect x="5" y="21.5" width="22" height="4.5" rx="2" fill="currentColor" />
    </svg>
  );
}

/** Decorative Flora: Lotus bloom (success, onboarding) */
export function FloraLotus({ className = "h-12 w-12", ...rest }: GlyphProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} {...glyphA11y(rest)}>
      <path d="M12 44 C20 34 44 34 52 44 C42 52 22 52 12 44 Z" fill="#2E7D4F" />
      <path d="M32 10 C40 20 40 34 32 42 C24 34 24 20 32 10 Z" fill="#EE7D9B" />
      <path d="M16 22 C26 24 30 34 28 42 C18 38 14 30 16 22 Z" fill="#EC8A5E" />
      <path d="M48 22 C38 24 34 34 36 42 C46 38 50 30 48 22 Z" fill="#EBC66A" />
      <circle cx="32" cy="30" r="4" fill="#F1E8D8" />
    </svg>
  );
}

/** Decorative Object: Steam train with puff cloud (scheduled / moving forward) */
export function SteamTrain({ className = "h-12 w-20", ...rest }: GlyphProps) {
  return (
    <svg viewBox="0 0 96 56" fill="none" className={className} {...glyphA11y(rest)}>
      <circle cx="24" cy="14" r="7" fill="#F1E8D8" opacity="0.85" />
      <circle cx="34" cy="10" r="5" fill="#EBC66A" opacity="0.85" />
      <rect x="18" y="22" width="10" height="12" fill="#1F5A38" />
      <rect x="14" y="30" width="44" height="14" rx="2" fill="#2E7D4F" />
      <rect x="52" y="18" width="22" height="26" rx="2" fill="#EC8A5E" />
      <rect x="57" y="22" width="12" height="9" rx="1" fill="#F1E8D8" />
      <circle cx="26" cy="46" r="5.5" fill="#EBC66A" stroke="#1B1B1A" strokeWidth="2" />
      <circle cx="44" cy="46" r="5.5" fill="#EBC66A" stroke="#1B1B1A" strokeWidth="2" />
      <circle cx="64" cy="46" r="6.5" fill="#C23B3B" stroke="#1B1B1A" strokeWidth="2" />
    </svg>
  );
}

/** Poster-2 style row of 5 Adinkra glyphs used as section dividers */
export function GlyphDividerRow({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-5 py-2 text-mustard/80 ${className}`}
    >
      <GlyphSpiralHeart className="h-4 w-4 text-pink" />
      <GlyphFernTree className="h-4 w-4 text-sage" />
      <GlyphSunburst className="h-4 w-4 text-mustard" />
      <GlyphSankofaBird className="h-4 w-4 text-coral" />
      <GlyphFourCross className="h-4 w-4 text-cream/80" />
    </div>
  );
}
