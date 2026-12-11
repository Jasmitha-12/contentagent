import React from "react";

interface ThreadProps {
  variant?: "horizontal" | "loop" | "connector";
  className?: string;
}

/**
 * Continuous cream SVG thread with smooth loops, round caps, stroke-dashoffset
 * draw-in, and scattered dots at its endpoints.
 */
export function Thread({ variant = "horizontal", className = "" }: ThreadProps) {
  if (variant === "loop") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 220 220"
        fill="none"
        className={`h-44 w-44 ${className}`}
      >
        <path
          d="M30 110 C 30 35, 190 35, 190 110 C 190 185, 30 185, 30 110 Z"
          stroke="#F1E8D8"
          strokeWidth="3.5"
          strokeLinecap="round"
          className="animate-thread-draw"
        />
        <circle cx="30" cy="110" r="5" fill="#EBC66A" className="animate-dot-twinkle" />
        <circle cx="190" cy="110" r="5" fill="#B9D39B" className="animate-dot-twinkle" />
        <circle cx="110" cy="40" r="4" fill="#EC8A5E" className="animate-dot-twinkle" />
      </svg>
    );
  }

  if (variant === "connector") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 120 36"
        fill="none"
        className={`h-9 w-24 shrink-0 ${className}`}
      >
        <path
          d="M8 18 C 32 4, 48 32, 74 18 C 92 8, 102 22, 112 18"
          stroke="#F1E8D8"
          strokeWidth="3"
          strokeLinecap="round"
          className="animate-thread-draw"
        />
        <circle cx="8" cy="18" r="3.5" fill="#EBC66A" />
        <circle cx="112" cy="18" r="3.5" fill="#B9D39B" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 900 44"
      fill="none"
      preserveAspectRatio="none"
      className={`h-7 w-full ${className}`}
    >
      <path
        d="M12 22 C 120 4, 210 40, 340 20 C 470 2, 580 42, 710 20 C 790 6, 845 28, 888 20"
        stroke="#F1E8D8"
        strokeWidth="3.2"
        strokeLinecap="round"
        className="animate-thread-draw"
      />
      <circle cx="12" cy="22" r="4.5" fill="#F1E8D8" />
      <circle cx="340" cy="20" r="4" fill="#EBC66A" className="animate-dot-twinkle" />
      <circle cx="710" cy="20" r="4" fill="#B9D39B" className="animate-dot-twinkle" />
      <circle cx="888" cy="20" r="4.5" fill="#F1E8D8" />
    </svg>
  );
}
