"use client";

import React from "react";
import { usePathname } from "next/navigation";

/**
 * Global Afro-Stamp visual atmosphere:
 * - Inline SVG filters (#ink-bleed, #grain-filter)
 * - Layer 1: Cultural stamp wallpaper (flora & Adinkra motifs at ~10% opacity, higher on landing hero)
 * - Layer 2: Drifting cream thread paths with twinkling dots
 * - Layer 3: Paper grain overlay (8% opacity, mix-blend-mode: overlay)
 * - Layer 4: Soft dark vignette so reading areas stay calm
 */
export function AfroGlobalChrome() {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  return (
    <>
      {/* Hidden global SVG filter definitions */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter id="ink-bleed">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.04"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="1.5"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <filter id="grain-filter">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="2"
              stitchTiles="stitch"
            />
          </filter>

          {/* 220px tiled cultural motif wallpaper pattern */}
          <pattern
            id="afro-wallpaper-tile"
            width="220"
            height="220"
            patternUnits="userSpaceOnUse"
          >
            {/* Forest green lotus motif */}
            <g transform="translate(26 24) rotate(-3)">
              <rect x="0" y="0" width="44" height="44" rx="4" fill="#2E7D4F" />
              <path
                d="M22 10 C28 18 28 28 22 34 C16 28 16 18 22 10 Z"
                fill="#EE7D9B"
              />
              <path
                d="M12 24 C18 20 26 20 32 24 C26 30 18 30 12 24 Z"
                fill="#B9D39B"
              />
            </g>

            {/* Mustard sunburst glyph */}
            <g transform="translate(132 30) rotate(3)">
              <circle cx="20" cy="20" r="7" fill="#EBC66A" />
              <path
                d="M20 4 V10 M20 30 V36 M4 20 H10 M30 20 H36 M9 9 L13 13 M27 27 L31 31 M31 9 L27 13 M13 27 L9 31"
                stroke="#EBC66A"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>

            {/* Coral Adinkra X-cross */}
            <g transform="translate(36 134) rotate(2)">
              <rect x="0" y="0" width="42" height="42" rx="4" fill="#EC8A5E" />
              <path
                d="M12 12 L30 30 M30 12 L12 30"
                stroke="#1B1B1A"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle cx="21" cy="21" r="4" fill="#F1E8D8" />
            </g>

            {/* Crimson seed-in-leaf stamp */}
            <g transform="translate(134 128) rotate(-4)">
              <rect x="0" y="0" width="48" height="48" rx="4" fill="#C23B3B" />
              <path
                d="M24 10 C34 16 34 32 24 38 C14 32 14 16 24 10 Z"
                fill="#B9D39B"
              />
              <ellipse cx="24" cy="24" rx="5" ry="9" fill="#1B1B1A" />
            </g>

            {/* Cream four-petal flower */}
            <g transform="translate(92 92) rotate(2)">
              <circle cx="14" cy="6" r="5" fill="#F1E8D8" />
              <circle cx="14" cy="22" r="5" fill="#F1E8D8" />
              <circle cx="6" cy="14" r="5" fill="#F1E8D8" />
              <circle cx="22" cy="14" r="5" fill="#F1E8D8" />
              <circle cx="14" cy="14" r="3" fill="#1B1B1A" />
            </g>
          </pattern>
        </defs>
      </svg>

      {/* Layer 1: Cultural Wallpaper */}
      <div
        aria-hidden="true"
        className="animate-wallpaper-bob pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{
          opacity: isLanding ? 0.16 : "var(--wallpaper-opacity)",
          filter: "blur(0.5px)",
        }}
      >
        <svg className="h-full w-full" preserveAspectRatio="none">
          <rect width="100%" height="100%" fill="url(#afro-wallpaper-tile)" />
        </svg>
      </div>

      {/* Layer 2: Drifting Cream Threads */}
      <div
        aria-hidden="true"
        className="animate-thread-drift pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-25"
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M-60 140 C 220 40, 340 380, 620 260 C 900 140, 1040 460, 1500 280"
            stroke="#F1E8D8"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="animate-thread-draw"
          />
          <path
            d="M-40 720 C 280 560, 520 840, 840 640 C 1100 480, 1280 780, 1500 660"
            stroke="#F1E8D8"
            strokeWidth="3"
            strokeLinecap="round"
            className="animate-thread-draw"
          />
          <circle cx="240" cy="180" r="5" fill="#F1E8D8" className="animate-dot-twinkle" />
          <circle cx="620" cy="260" r="6" fill="#EBC66A" className="animate-dot-twinkle" />
          <circle cx="1120" cy="340" r="4" fill="#F1E8D8" className="animate-dot-twinkle" />
          <circle cx="840" cy="640" r="5" fill="#B9D39B" className="animate-dot-twinkle" />
        </svg>
      </div>

      {/* Layer 4: Dark Vignette for Calm Center Reading Area */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(27,27,26,0.12) 0%, rgba(27,27,26,0.58) 72%, rgba(16,16,15,0.86) 100%)",
        }}
      />

      {/* Layer 3: Paper Grain Noise Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50"
        style={{
          opacity: "var(--grain-opacity)",
          mixBlendMode: "overlay",
        }}
      >
        <svg className="h-full w-full">
          <rect width="100%" height="100%" filter="url(#grain-filter)" />
        </svg>
      </div>
    </>
  );
}
