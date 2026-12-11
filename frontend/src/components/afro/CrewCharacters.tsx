"use client";

import React, { useState } from "react";
import { CREW_MEMBERS, type CrewId } from "@/components/afro/crew-data";
import { StampFrame } from "@/components/afro/StampFrame";

interface CrewCharacterProps {
  id: CrewId;
  size?: "sm" | "md" | "lg";
  worried?: boolean;
  showLabel?: boolean;
  className?: string;
}

/**
 * Bug-eyed fruit character with curly noodle limbs, stem, named animated parts,
 * and cursor-following pupils held inside a scalloped StampFrame.
 */
export function CrewCharacter({
  id,
  size = "md",
  worried = false,
  showLabel = false,
  className = "",
}: CrewCharacterProps) {
  const meta = CREW_MEMBERS.find((c) => c.id === id) ?? CREW_MEMBERS[0];
  const [pupil, setPupil] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 4.5;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 4.5;
    setPupil({ x: Number(dx.toFixed(1)), y: Number(dy.toFixed(1)) });
  };

  const handlePointerLeave = () => setPupil({ x: 0, y: 0 });

  const svgSize =
    size === "sm" ? "h-16 w-16" : size === "lg" ? "h-32 w-32" : "h-24 w-24";

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`crew-card inline-block ${className}`}
    >
      <StampFrame
        tone={worried ? "crimson" : meta.tone}
        rotation={meta.rotation}
        halftone
        interactive
        innerClassName={size === "sm" ? "p-2.5" : "p-4"}
      >
        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 120 120"
            fill="none"
            className={`${svgSize} overflow-visible`}
            aria-label={`${meta.name} — ${meta.role}`}
            role="img"
          >
            {/* Stem on top */}
            <g className="crew-stem" style={{ transformOrigin: "60px 28px" }}>
              <path
                d="M60 28 C60 18, 66 12, 72 14"
                stroke="#1B1B1A"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <ellipse cx="75" cy="14" rx="6" ry="3.5" fill="#B9D39B" stroke="#1B1B1A" strokeWidth="2" />
            </g>

            {/* Curly noodle left arm */}
            <g className="crew-arm-left" style={{ transformOrigin: "36px 62px" }}>
              <path
                d={
                  worried
                    ? "M36 64 C24 72, 20 82, 24 88"
                    : "M36 62 C22 56, 16 44, 22 36"
                }
                stroke="#1B1B1A"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              {/* Prop in left hand by character */}
              {id === "snap" && !worried && (
                <g transform="translate(10 26)">
                  <rect x="0" y="0" width="20" height="14" rx="2" fill="#F1E8D8" stroke="#1B1B1A" strokeWidth="2.2" />
                  <circle cx="10" cy="7" r="4" fill="#2E7D4F" stroke="#1B1B1A" strokeWidth="2" />
                </g>
              )}
              {id === "pixel" && !worried && (
                <ellipse cx="18" cy="36" rx="9" ry="6" fill="#F1E8D8" stroke="#1B1B1A" strokeWidth="2" />
              )}
            </g>

            {/* Curly noodle right arm */}
            <g className="crew-arm-right" style={{ transformOrigin: "84px 62px" }}>
              <path
                d={
                  worried
                    ? "M84 64 C96 72, 100 82, 96 88"
                    : "M84 62 C98 54, 104 42, 98 34"
                }
                stroke="#1B1B1A"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              {id === "reel" && !worried && (
                <polygon
                  points="94,24 110,33 94,42"
                  fill="#EBC66A"
                  stroke="#1B1B1A"
                  strokeWidth="2.2"
                />
              )}
              {id === "quill" && !worried && (
                <path
                  d="M96 36 L112 16"
                  stroke="#1B1B1A"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              )}
              {id === "echo" && !worried && (
                <g transform="translate(94 20)">
                  <rect x="2" y="0" width="8" height="14" rx="4" fill="#EBC66A" stroke="#1B1B1A" strokeWidth="2" />
                </g>
              )}
            </g>

            {/* Curly noodle legs */}
            <path
              d="M48 86 C46 98, 42 106, 36 108 M72 86 C74 98, 78 106, 84 108"
              stroke="#1B1B1A"
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Main fruit body */}
            <g className="crew-body" style={{ transformOrigin: "60px 64px" }}>
              {/* Hard print misregistration shadow */}
              <circle cx="63" cy="63" r="28" fill="#1B1B1A" opacity="0.35" />
              <circle
                cx="60"
                cy="60"
                r="28"
                fill={meta.bodyFill}
                stroke="#1B1B1A"
                strokeWidth="3.5"
              />

              {/* Character headgear / belly detail */}
              {id === "reel" && (
                <rect
                  x="42"
                  y="24"
                  width="36"
                  height="9"
                  rx="2"
                  fill="#F1E8D8"
                  stroke="#1B1B1A"
                  strokeWidth="2.2"
                />
              )}
              {id === "echo" && (
                <path
                  d="M32 58 C32 34, 88 34, 88 58"
                  stroke="#EBC66A"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              )}
              {id === "tick" && (
                <g transform="translate(60 75)">
                  <circle cx="0" cy="0" r="7" fill="#F1E8D8" stroke="#1B1B1A" strokeWidth="2" />
                  <path d="M0 -4 V0 L3 2" stroke="#1B1B1A" strokeWidth="1.8" strokeLinecap="round" />
                </g>
              )}

              {/* Two big staring eyes */}
              <circle
                cx="49"
                cy="56"
                r={worried ? 7.5 : 9.5}
                fill="#F1E8D8"
                stroke="#1B1B1A"
                strokeWidth="2.4"
              />
              <circle
                cx="71"
                cy="56"
                r={worried ? 7.5 : 9.5}
                fill="#F1E8D8"
                stroke="#1B1B1A"
                strokeWidth="2.4"
              />

              {/* Cursor-tracking pupils */}
              <circle
                cx={49 + pupil.x}
                cy={56 + pupil.y}
                r={worried ? 2.5 : 3.5}
                fill="#1B1B1A"
              />
              <circle
                cx={71 + pupil.x}
                cy={56 + pupil.y}
                r={worried ? 2.5 : 3.5}
                fill="#1B1B1A"
              />

              {/* Mouth */}
              <path
                d={
                  worried
                    ? "M53 73 Q60 67 67 73"
                    : "M52 70 Q60 76 68 70"
                }
                stroke="#F1E8D8"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </g>
          </svg>

          {showLabel && (
            <div className="mt-2 text-center">
              <div className="font-heading text-sm font-extrabold leading-tight">
                {meta.name}
              </div>
              <div className="text-[11px] font-medium opacity-85">{meta.role}</div>
            </div>
          )}
        </div>
      </StampFrame>
    </div>
  );
}
