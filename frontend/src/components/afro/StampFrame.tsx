import React from "react";

export type StampTone =
  | "charcoal"
  | "forest"
  | "mustard"
  | "coral"
  | "crimson"
  | "pink"
  | "sage"
  | "berry"
  | "sunset"
  | "garden";

const TONE_CLASSES: Record<StampTone, string> = {
  charcoal: "bg-surface text-cream",
  forest: "bg-forest text-cream",
  mustard: "bg-mustard text-bg",
  coral: "bg-coral text-bg",
  crimson: "bg-crimson text-cream",
  pink: "bg-pink text-bg",
  sage: "bg-sage text-bg",
  berry: "bg-berry text-cream",
  sunset: "halftone-sunset text-bg",
  garden: "halftone-garden text-bg",
};

interface StampFrameProps {
  children: React.ReactNode;
  tone?: StampTone;
  rotation?: number;
  halftone?: boolean;
  interactive?: boolean;
  className?: string;
  innerClassName?: string;
  style?: React.CSSProperties;
}

/**
 * Postage-stamp container with scalloped perforated edges, hard offset shadow,
 * optional halftone dot texture, and slight hand-placed rotation.
 */
export function StampFrame({
  children,
  tone = "charcoal",
  rotation = 0,
  halftone = false,
  interactive = false,
  className = "",
  innerClassName = "p-6",
  style,
}: StampFrameProps) {
  return (
    <div
      style={{
        transform: rotation ? `rotate(${rotation}deg)` : undefined,
        filter: "drop-shadow(4px 4px 0 rgba(0, 0, 0, 0.62))",
        ...style,
      }}
      className={`transition-transform duration-300 ease-bounce ${
        interactive
          ? "hover:-translate-y-1.5 hover:rotate-1 hover:drop-shadow-[8px_8px_0_rgba(0,0,0,0.72)]"
          : ""
      } ${className}`}
    >
      <div
        className={`stamp-perforated relative overflow-hidden ${TONE_CLASSES[tone]} ${innerClassName}`}
      >
        {halftone && (
          <div
            aria-hidden="true"
            className="halftone-overlay pointer-events-none absolute inset-0 opacity-60"
          />
        )}
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
}

/**
 * Poster-2 inner perforated frame for the main dashboard and reading panels.
 * Uses 88% charcoal fill so background wallpaper never reduces WCAG AA readability.
 */
export function PerforatedFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`reading-panel relative border-2 border-dashed border-cream/35 p-4 shadow-hard sm:p-6 ${className}`}
    >
      {/* Notched corner markers */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full bg-mustard"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-1.5 -top-1.5 h-3 w-3 rounded-full bg-sage"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-3 w-3 rounded-full bg-coral"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-3 w-3 rounded-full bg-pink"
      />
      {children}
    </div>
  );
}
