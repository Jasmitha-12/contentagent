"use client";

import React from "react";

/**
 * Warm oat-paper (#EBE4D1) textured backdrop with subtle organic paper speckle
 * and gentle ambient hand-drawn corner starbursts (pointer-events-none).
 */
export function PaperBackdrop() {
  return (
    <>
      {/* Subtle paper texture grain (non-intrusive, 5% opacity) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-[0.06]"
      >
        <filter id="oat-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.75"
            numOctaves="2"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#oat-paper-grain)" />
      </svg>

      {/* Soft ambient organic paper wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 12% 14%, rgba(220, 154, 160, 0.14) 0%, transparent 38%), radial-gradient(circle at 88% 18%, rgba(122, 163, 146, 0.14) 0%, transparent 36%), radial-gradient(circle at 82% 85%, rgba(235, 199, 130, 0.16) 0%, transparent 40%)",
        }}
      />
    </>
  );
}
