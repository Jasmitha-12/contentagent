"use client";

import React from "react";

/** Hand-drawn spiky starburst (terracotta or eucalyptus) that gently wiggles */
export function AnimatedStarburst({
  color = "#A45931",
  className = "h-12 w-12",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 80"
      fill="none"
      className={`anim-star-wiggle ${className}`}
    >
      <path
        d="M40 4 L47 28 L72 18 L52 38 L76 48 L50 50 L60 75 L40 55 L26 76 L32 49 L6 52 L28 36 L14 14 L36 28 Z"
        fill={color}
      />
    </svg>
  );
}

/**
 * Illustrated Podcaster blabbering into a hanging yellow mic:
 * - Mouth opens & closes talking (anim-blabber-mouth)
 * - Hand gestures expressively (anim-talk-gesture)
 * - Terracotta speech bubble breathes with pulsing speech lines
 * - Floating sage heart
 */
export function AnimatedPodcaster({ className = "h-48 w-56" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 200"
      fill="none"
      className={className}
      role="img"
      aria-label="Animated podcast creator speaking into a studio microphone"
    >
      {/* Hand-drawn oval frame */}
      <ellipse
        cx="112"
        cy="108"
        rx="96"
        ry="78"
        fill="#F5EFE0"
        stroke="#161618"
        strokeWidth="2"
      />

      {/* Hanging studio mic */}
      <line x1="60" y1="30" x2="60" y2="76" stroke="#161618" strokeWidth="2.2" />
      <g transform="rotate(-16 60 88)">
        <rect
          x="48"
          y="74"
          width="24"
          height="32"
          rx="12"
          fill="#EBC782"
          stroke="#161618"
          strokeWidth="2"
        />
        <path d="M52 84 H68 M52 90 H68 M54 96 H66" stroke="#161618" strokeWidth="1.6" />
      </g>

      {/* Floating heart */}
      <path
        d="M84 56 C84 52 90 52 90 56 C90 52 96 52 96 56 C96 61 90 65 90 65 C90 65 84 61 84 56 Z"
        fill="#7AA392"
        className="anim-float-up"
      />

      {/* Desk surface */}
      <path d="M36 162 H194 L184 176 H46 Z" fill="#7AA392" stroke="#161618" strokeWidth="1.8" />

      {/* Gesturing left arm */}
      <g className="anim-talk-gesture" style={{ transformOrigin: "105px 142px" }}>
        <path
          d="M104 134 C84 140 62 134 46 122 C40 118 46 110 54 114 C68 122 86 124 104 120"
          fill="#F2D2BE"
          stroke="#161618"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      {/* Torso (denim sweater + dark overalls) */}
      <path
        d="M96 112 C96 104 148 104 148 112 L154 162 H92 Z"
        fill="#4A80A4"
        stroke="#161618"
        strokeWidth="2"
      />
      <rect x="104" y="116" width="38" height="46" rx="4" fill="#1C2630" stroke="#161618" strokeWidth="1.8" />

      {/* Head + ponytail + glasses + headphones (bobs while talking) */}
      <g className="anim-head-bob" style={{ transformOrigin: "122px 104px" }}>
        {/* Ponytail */}
        <path
          d="M142 52 C158 58 164 88 156 114 C146 112 144 96 142 82 Z"
          fill="#C29B84"
          stroke="#161618"
          strokeWidth="1.8"
        />
        {/* Face */}
        <circle cx="122" cy="76" r="24" fill="#F2D2BE" stroke="#161618" strokeWidth="2" />
        {/* Hair bangs */}
        <path
          d="M98 72 C100 50 144 48 146 72 C136 62 114 62 98 72 Z"
          fill="#C29B84"
          stroke="#161618"
          strokeWidth="1.8"
        />
        {/* Headphones */}
        <path d="M100 72 C102 44 144 44 146 72" stroke="#161618" strokeWidth="4.5" strokeLinecap="round" />
        <ellipse cx="145" cy="76" rx="7" ry="11" fill="#1C2630" stroke="#161618" strokeWidth="2" />
        {/* Glasses */}
        <circle cx="112" cy="76" r="6.5" fill="none" stroke="#A45931" strokeWidth="1.8" />
        <circle cx="128" cy="76" r="6.5" fill="none" stroke="#A45931" strokeWidth="1.8" />
        <line x1="118.5" y1="76" x2="121.5" y2="76" stroke="#A45931" strokeWidth="1.8" />
        {/* Happy eyes */}
        <path d="M109 76 Q112 73 115 76 M125 76 Q128 73 131 76" stroke="#161618" strokeWidth="1.8" strokeLinecap="round" />
        {/* Blabbering mouth */}
        <g className="anim-blabber-mouth" style={{ transformOrigin: "120px 88px" }}>
          <ellipse cx="120" cy="88" rx="5.5" ry="4" fill="#A45931" stroke="#161618" strokeWidth="1.5" />
          <path d="M116 86 H124" stroke="#FFFDF9" strokeWidth="1.4" />
        </g>
      </g>

      {/* Blabbering terracotta speech bubble */}
      <g className="anim-bubble-blabber" style={{ transformOrigin: "196px 86px" }}>
        <path
          d="M174 68 C174 58 224 58 224 72 C224 86 218 98 196 98 C186 98 180 96 172 100 L176 90 C174 84 174 76 174 68 Z"
          fill="#A45931"
          stroke="#161618"
          strokeWidth="1.8"
        />
        <line
          x1="184"
          y1="74"
          x2="212"
          y2="74"
          stroke="#FFFDF9"
          strokeWidth="2"
          strokeLinecap="round"
          className="anim-line-1"
          style={{ transformOrigin: "184px 74px" }}
        />
        <line
          x1="184"
          y1="82"
          x2="206"
          y2="82"
          stroke="#FFFDF9"
          strokeWidth="2"
          strokeLinecap="round"
          className="anim-line-2"
          style={{ transformOrigin: "184px 82px" }}
        />
        <line
          x1="184"
          y1="90"
          x2="200"
          y2="90"
          stroke="#EBC782"
          strokeWidth="2"
          strokeLinecap="round"
          className="anim-line-3"
          style={{ transformOrigin: "184px 90px" }}
        />
      </g>
    </svg>
  );
}

/**
 * Steel-blue retro camera that tilts, clicks its shutter, and flashes a warm glint.
 */
export function AnimatedCamera({ className = "h-32 w-40" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      className={`anim-camera-snap ${className}`}
      role="img"
      aria-label="Animated retro studio camera"
    >
      {/* Top dials */}
      <rect x="34" y="24" width="22" height="10" rx="3" fill="#4A80A4" stroke="#161618" strokeWidth="2.2" />
      <rect x="122" y="24" width="26" height="10" rx="3" fill="#161618" />
      {/* Camera body */}
      <rect
        x="18"
        y="34"
        width="144"
        height="88"
        rx="16"
        fill="#4A80A4"
        stroke="#161618"
        strokeWidth="2.4"
      />
      {/* Grip & viewfinder */}
      <rect x="132" y="48" width="16" height="58" rx="5" fill="#366280" stroke="#161618" strokeWidth="1.8" />
      <circle cx="42" cy="52" r="5" fill="#EBC782" stroke="#161618" strokeWidth="1.8" />
      {/* Lens rings */}
      <circle cx="88" cy="78" r="34" fill="#FFFDF9" stroke="#161618" strokeWidth="3" />
      <circle cx="88" cy="78" r="24" fill="#EBE4D1" stroke="#161618" strokeWidth="2.2" />
      <circle cx="88" cy="78" r="13" fill="#161618" />
      <circle cx="83" cy="73" r="4" fill="#FFFDF9" />
      {/* Flash glint */}
      <g className="anim-flash-glint" style={{ transformOrigin: "42px 52px" }}>
        <path
          d="M42 32 L45 47 L60 52 L45 57 L42 72 L39 57 L24 52 L39 47 Z"
          fill="#EBC782"
        />
      </g>
    </svg>
  );
}

/**
 * Vintage ochre-gold broadcast microphone with live bouncing audio waveform bar.
 */
export function AnimatedVintageMic({ className = "h-36 w-52" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 140"
      fill="none"
      className={className}
      role="img"
      aria-label="Animated vintage studio microphone with live audio waveform"
    >
      {/* Stand */}
      <path
        d="M46 128 V104 M24 68 C24 98 68 98 68 68"
        stroke="#7AA392"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect x="28" y="122" width="36" height="10" rx="5" fill="#7AA392" stroke="#161618" strokeWidth="2" />
      {/* Mic capsule */}
      <rect
        x="26"
        y="24"
        width="40"
        height="62"
        rx="18"
        fill="#EBC782"
        stroke="#161618"
        strokeWidth="2.4"
      />
      <path
        d="M34 38 H58 M32 46 H60 M32 54 H60 M32 62 H60 M34 70 H58"
        stroke="#161618"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Live audio waveform pill (matches slide 5!) */}
      <rect
        x="82"
        y="46"
        width="126"
        height="38"
        rx="19"
        fill="#EBC782"
        stroke="#161618"
        strokeWidth="2"
      />
      {/* Animated voice waveform bars */}
      {[
        { x: 102, h: 12, cls: "anim-wave-1" },
        { x: 112, h: 20, cls: "anim-wave-2" },
        { x: 122, h: 14, cls: "anim-wave-3" },
        { x: 132, h: 24, cls: "anim-wave-1" },
        { x: 142, h: 16, cls: "anim-wave-2" },
        { x: 152, h: 22, cls: "anim-wave-3" },
        { x: 162, h: 12, cls: "anim-wave-1" },
        { x: 172, h: 18, cls: "anim-wave-2" },
        { x: 182, h: 14, cls: "anim-wave-3" },
        { x: 192, h: 10, cls: "anim-wave-1" },
      ].map((bar) => (
        <line
          key={bar.x}
          x1={bar.x}
          y1={65 - bar.h / 2}
          x2={bar.x}
          y2={65 + bar.h / 2}
          stroke="#A45931"
          strokeWidth="3.2"
          strokeLinecap="round"
          className={bar.cls}
          style={{ transformOrigin: `${bar.x}px 65px` }}
        />
      ))}
    </svg>
  );
}

/**
 * Dusty blush-pink over-ear studio headphones grooving to a beat with floating music notes.
 */
export function AnimatedHeadphones({ className = "h-32 w-36" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 140"
      fill="none"
      className={className}
      role="img"
      aria-label="Animated dusty pink studio headphones"
    >
      <g className="anim-headphone-groove" style={{ transformOrigin: "80px 80px" }}>
        {/* Headband */}
        <path
          d="M34 84 C34 34 126 34 126 84"
          stroke="#DC9AA0"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M34 84 C34 34 126 34 126 84"
          stroke="#161618"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Ear cups */}
        <rect x="22" y="74" width="24" height="44" rx="12" fill="#DC9AA0" stroke="#161618" strokeWidth="2.2" />
        <rect x="114" y="74" width="24" height="44" rx="12" fill="#DC9AA0" stroke="#161618" strokeWidth="2.2" />
        <rect x="38" y="80" width="10" height="32" rx="5" fill="#A45931" stroke="#161618" strokeWidth="1.8" />
        <rect x="112" y="80" width="10" height="32" rx="5" fill="#A45931" stroke="#161618" strokeWidth="1.8" />
      </g>
      {/* Floating music note */}
      <g className="anim-float-up">
        <circle cx="136" cy="36" r="10" fill="#1C2630" />
        <path d="M134 40 V31 L140 29 V38" stroke="#EBC782" strokeWidth="2" strokeLinecap="round" />
        <circle cx="132" cy="40" r="2.2" fill="#EBC782" />
      </g>
    </svg>
  );
}

/**
 * Creator writing script notes at a steel-blue laptop (inspired by slide 4):
 * - Pen hand scribbles smoothly across the notebook
 * - Terracotta thought/speech bubble pulses above
 */
export function AnimatedWriter({ className = "h-44 w-56" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 190"
      fill="none"
      className={className}
      role="img"
      aria-label="Animated creator writing content ideas at a desk"
    >
      {/* Arched eucalyptus window behind */}
      <path
        d="M52 150 V72 C52 34 148 34 148 72 V150"
        stroke="#7AA392"
        strokeWidth="2.6"
        fill="#F6ECE1"
      />
      <line x1="100" y1="36" x2="100" y2="150" stroke="#7AA392" strokeWidth="2" />
      <line x1="52" y1="96" x2="148" y2="96" stroke="#7AA392" strokeWidth="2" />

      {/* Creator in terracotta sweater */}
      <path
        d="M114 114 C114 102 194 102 194 118 L204 166 H104 Z"
        fill="#A45931"
        stroke="#161618"
        strokeWidth="2"
      />
      {/* Head + blonde bob + blue headphones */}
      <g className="anim-head-bob" style={{ transformOrigin: "152px 104px" }}>
        <path
          d="M122 86 C122 52 182 52 184 86 C184 96 178 102 172 100 H132 C126 102 122 96 122 86 Z"
          fill="#EBC782"
          stroke="#161618"
          strokeWidth="2"
        />
        <circle cx="152" cy="86" r="19" fill="#6D4532" stroke="#161618" strokeWidth="2" />
        <path d="M132 76 C134 50 172 50 174 76" stroke="#4A80A4" strokeWidth="5.5" strokeLinecap="round" />
        <ellipse cx="174" cy="84" rx="7" ry="10" fill="#161618" />
        {/* Eyes looking down at notes */}
        <circle cx="145" cy="85" r="2" fill="#FFFDF9" />
        <circle cx="158" cy="85" r="2" fill="#FFFDF9" />
      </g>

      {/* Scribbling pen hand */}
      <g className="anim-pen-scribble" style={{ transformOrigin: "140px 150px" }}>
        <path d="M132 152 L144 134" stroke="#161618" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="138" cy="148" r="7" fill="#6D4532" stroke="#161618" strokeWidth="1.8" />
      </g>

      {/* Steel-blue laptop */}
      <path d="M36 112 H96 L104 166 H44 Z" fill="#4A80A4" stroke="#161618" strokeWidth="2.2" />
      <circle cx="69" cy="140" r="3" fill="#161618" />
      {/* Desk line */}
      <line x1="18" y1="166" x2="222" y2="166" stroke="#161618" strokeWidth="3" strokeLinecap="round" />

      {/* Pulsing terracotta note bubble */}
      <g className="anim-bubble-blabber" style={{ transformOrigin: "202px 46px" }}>
        <rect x="174" y="24" width="52" height="32" rx="8" fill="#A45931" stroke="#161618" strokeWidth="1.8" />
        <line x1="184" y1="35" x2="216" y2="35" stroke="#FFFDF9" strokeWidth="2" className="anim-line-1" style={{ transformOrigin: "184px 35px" }} />
        <line x1="184" y1="44" x2="208" y2="44" stroke="#EBC782" strokeWidth="2" className="anim-line-2" style={{ transformOrigin: "184px 44px" }} />
      </g>
    </svg>
  );
}

/**
 * Creator on a live call / video stream (inspired by slide 5):
 * - Mouth talking, live mic badge rippling, terracotta speech bubble blabbering
 */
export function AnimatedOnCallCreator({ className = "h-48 w-48" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      className={className}
      role="img"
      aria-label="Animated creator speaking live on a video call"
    >
      {/* Frame */}
      <rect x="16" y="16" width="168" height="168" rx="14" fill="#F5EFE0" stroke="#A45931" strokeWidth="2.2" />
      <text x="28" y="36" fill="#161618" fontSize="10" fontWeight="800" letterSpacing="1">
        ON CALL
      </text>
      <circle cx="84" cy="32" r="4" fill="#C2403C" className="anim-float-up" />

      {/* Body */}
      <path d="M44 184 V134 C44 120 116 120 116 134 V184 Z" fill="#1C2630" stroke="#161618" strokeWidth="2" />
      {/* Phone held up */}
      <g className="anim-talk-gesture" style={{ transformOrigin: "136px 136px" }}>
        <rect x="132" y="84" width="22" height="38" rx="4" fill="#EBC782" stroke="#161618" strokeWidth="2" />
        <path d="M116 146 L140 118" stroke="#6D4532" strokeWidth="10" strokeLinecap="round" />
      </g>

      {/* Head + denim beanie + ochre headphones */}
      <g className="anim-head-bob" style={{ transformOrigin: "80px 116px" }}>
        <circle cx="80" cy="92" r="24" fill="#6D4532" stroke="#161618" strokeWidth="2" />
        <path d="M56 84 C58 58 102 58 104 84 Z" fill="#4A80A4" stroke="#161618" strokeWidth="2" />
        <ellipse cx="56" cy="92" rx="7" ry="10" fill="#EBC782" stroke="#161618" strokeWidth="1.8" />
        <ellipse cx="104" cy="92" rx="7" ry="10" fill="#EBC782" stroke="#161618" strokeWidth="1.8" />
        {/* Happy squinting eyes */}
        <path d="M70 89 Q73 85 76 89 M84 89 Q87 85 90 89" stroke="#161618" strokeWidth="2" strokeLinecap="round" />
        {/* Blabbering smile */}
        <g className="anim-blabber-mouth" style={{ transformOrigin: "80px 102px" }}>
          <path d="M72 99 H88 C88 107 72 107 72 99 Z" fill="#FFFDF9" stroke="#161618" strokeWidth="1.6" />
        </g>
      </g>

      {/* Blabbering speech pill at bottom */}
      <g className="anim-bubble-blabber" style={{ transformOrigin: "134px 160px" }}>
        <rect x="86" y="148" width="90" height="24" rx="12" fill="#A45931" stroke="#161618" strokeWidth="1.8" />
        <line x1="98" y1="157" x2="162" y2="157" stroke="#FFFDF9" strokeWidth="2" className="anim-line-1" style={{ transformOrigin: "98px 157px" }} />
        <line x1="98" y1="163" x2="146" y2="163" stroke="#EBC782" strokeWidth="2" className="anim-line-2" style={{ transformOrigin: "98px 163px" }} />
      </g>
    </svg>
  );
}

/**
 * Creator sitting comfortably on a eucalyptus beanbag with a terracotta laptop
 * (inspired by slide 6): typing, head nodding, floating heart + speech bubble.
 */
export function AnimatedBeanbagCreator({ className = "h-44 w-48" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 210 190"
      fill="none"
      className={className}
      role="img"
      aria-label="Animated creator sitting on a beanbag working on a laptop"
    >
      {/* Eucalyptus beanbag */}
      <ellipse cx="96" cy="138" rx="68" ry="44" fill="#7AA392" stroke="#161618" strokeWidth="2" />
      {/* Floating heart thought bubble */}
      <g className="anim-float-up">
        <circle cx="38" cy="48" r="14" fill="#FFFDF9" stroke="#161618" strokeWidth="1.8" />
        <path
          d="M32 46 C32 42 38 42 38 46 C38 42 44 42 44 46 C44 51 38 55 38 55 C38 55 32 51 32 46 Z"
          fill="#A45931"
        />
      </g>
      {/* Legs sitting crossed */}
      <path
        d="M84 134 C112 132 136 144 150 170 L132 176 C120 158 102 152 80 154 Z"
        fill="#FFFDF9"
        stroke="#161618"
        strokeWidth="2"
      />
      {/* Torso */}
      <path
        d="M62 86 C62 76 112 76 112 88 L116 138 H58 Z"
        fill="#1C2630"
        stroke="#161618"
        strokeWidth="2"
      />
      {/* Head with bun + headphones */}
      <g className="anim-head-bob" style={{ transformOrigin: "86px 76px" }}>
        <circle cx="76" cy="42" r="10" fill="#B5937C" stroke="#161618" strokeWidth="1.8" />
        <circle cx="88" cy="60" r="19" fill="#6D4532" stroke="#161618" strokeWidth="2" />
        <path d="M70 58 C72 38 104 38 106 58" stroke="#161618" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="70" cy="60" rx="5.5" ry="8.5" fill="#1C2630" stroke="#161618" strokeWidth="1.6" />
        <circle cx="84" cy="59" r="1.8" fill="#FFFDF9" />
        <circle cx="95" cy="59" r="1.8" fill="#FFFDF9" />
        <g className="anim-blabber-mouth" style={{ transformOrigin: "90px 68px" }}>
          <path d="M85 67 Q90 71 95 67" stroke="#FFFDF9" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </g>
      {/* Terracotta laptop */}
      <g className="anim-pen-scribble" style={{ transformOrigin: "120px 124px" }}>
        <path d="M98 100 H148 L142 138 H92 Z" fill="#A45931" stroke="#161618" strokeWidth="2" />
        <circle cx="120" cy="119" r="3" fill="#EBC782" />
      </g>
      {/* Pulsing mint speech bubble */}
      <g className="anim-bubble-blabber" style={{ transformOrigin: "162px 74px" }}>
        <rect x="128" y="56" width="66" height="28" rx="14" fill="#FFFDF9" stroke="#161618" strokeWidth="1.8" />
        <line x1="140" y1="67" x2="180" y2="67" stroke="#7AA392" strokeWidth="2.2" className="anim-line-1" style={{ transformOrigin: "140px 67px" }} />
        <line x1="140" y1="75" x2="170" y2="75" stroke="#A45931" strokeWidth="2.2" className="anim-line-2" style={{ transformOrigin: "140px 75px" }} />
      </g>
    </svg>
  );
}

/**
 * Creator capturing a shot with a denim-blue camera held up to their eye:
 * leans in, clicks shutter, flashes a golden glint!
 */
export function AnimatedPhotographer({ className = "h-44 w-44" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 190 190"
      fill="none"
      className={className}
      role="img"
      aria-label="Animated photographer capturing a shot with a camera"
    >
      <circle cx="95" cy="95" r="82" fill="#F5EFE0" stroke="#161618" strokeWidth="2" />
      <g className="anim-capture-lean" style={{ transformOrigin: "95px 150px" }}>
        {/* Sweater */}
        <path d="M56 172 L64 114 C64 102 126 102 126 114 L134 172 Z" fill="#EBC782" stroke="#161618" strokeWidth="2" />
        {/* Head */}
        <circle cx="96" cy="76" r="24" fill="#E8BFA7" stroke="#161618" strokeWidth="2" />
        <path d="M72 72 C74 44 120 44 122 72 C110 60 84 60 72 72 Z" fill="#1C2630" stroke="#161618" strokeWidth="1.8" />
        {/* Hands holding denim camera up to face */}
        <rect x="66" y="70" width="58" height="36" rx="8" fill="#4A80A4" stroke="#161618" strokeWidth="2.2" />
        <circle cx="95" cy="88" r="13" fill="#FFFDF9" stroke="#161618" strokeWidth="2.2" />
        <circle cx="95" cy="88" r="6" fill="#161618" />
        <circle cx="76" cy="80" r="3.5" fill="#EBC782" />
        {/* Flash burst */}
        <g className="anim-flash-glint" style={{ transformOrigin: "130px 66px" }}>
          <path d="M130 46 L133 61 L148 66 L133 71 L130 86 L127 71 L112 66 L127 61 Z" fill="#EBC782" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Enthusiastic vlogger holding a tripod/phone speaking to camera with blinking REC badge!
 */
export function AnimatedVlogger({ className = "h-44 w-48" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 185"
      fill="none"
      className={className}
      role="img"
      aria-label="Animated vlogger filming and talking to camera"
    >
      {/* REC badge */}
      <rect x="18" y="18" width="54" height="22" rx="11" fill="#FFFDF9" stroke="#161618" strokeWidth="1.8" />
      <circle cx="31" cy="29" r="4.5" fill="#C2403C" className="anim-float-up" />
      <text x="41" y="33" fill="#161618" fontSize="10" fontWeight="800">REC</text>

      {/* Body in blush cardigan */}
      <path d="M44 172 L52 112 C52 100 112 100 112 112 L120 172 Z" fill="#DC9AA0" stroke="#161618" strokeWidth="2" />
      {/* Head talking */}
      <g className="anim-head-bob" style={{ transformOrigin: "82px 96px" }}>
        <circle cx="82" cy="74" r="22" fill="#8C5B3F" stroke="#161618" strokeWidth="2" />
        <path d="M60 70 C60 44 104 44 104 70 C94 58 70 58 60 70 Z" fill="#161618" />
        <circle cx="75" cy="72" r="2.2" fill="#FFFDF9" />
        <circle cx="89" cy="72" r="2.2" fill="#FFFDF9" />
        <g className="anim-blabber-mouth" style={{ transformOrigin: "82px 84px" }}>
          <ellipse cx="82" cy="84" rx="5.5" ry="4" fill="#FFFDF9" stroke="#161618" strokeWidth="1.5" />
        </g>
      </g>
      {/* Waving arm */}
      <g className="anim-talk-gesture" style={{ transformOrigin: "54px 128px" }}>
        <path d="M54 124 C34 114 26 98 32 86" stroke="#8C5B3F" strokeWidth="10" strokeLinecap="round" />
      </g>
      {/* Tripod & ring light */}
      <line x1="158" y1="90" x2="158" y2="172" stroke="#161618" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="158" y1="142" x2="140" y2="172" stroke="#161618" strokeWidth="3" strokeLinecap="round" />
      <line x1="158" y1="142" x2="176" y2="172" stroke="#161618" strokeWidth="3" strokeLinecap="round" />
      <circle cx="158" cy="70" r="22" fill="none" stroke="#EBC782" strokeWidth="6" />
      <circle cx="158" cy="70" r="22" fill="none" stroke="#161618" strokeWidth="1.8" />
      <rect x="150" y="58" width="16" height="24" rx="3" fill="#4A80A4" stroke="#161618" strokeWidth="1.8" />
    </svg>
  );
}

/**
 * Creator chilling on a terracotta beanbag listening to music with blush headphones
 * (inspired by slide 6 right): head grooving, foot tapping, music notes floating!
 */
export function AnimatedMusicListener({ className = "h-44 w-48" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 210 185"
      fill="none"
      className={className}
      role="img"
      aria-label="Animated creator relaxing on a beanbag listening to music"
    >
      {/* Terracotta beanbag */}
      <ellipse cx="105" cy="134" rx="66" ry="42" fill="#A45931" stroke="#161618" strokeWidth="2" />
      {/* Tapping leg */}
      <g className="anim-foot-tap" style={{ transformOrigin: "136px 146px" }}>
        <path d="M126 142 L176 154 L172 168 L120 156 Z" fill="#4A80A4" stroke="#161618" strokeWidth="2" />
      </g>
      {/* Shirt */}
      <path d="M74 96 C74 86 126 86 126 98 L130 144 H70 Z" fill="#FFFDF9" stroke="#161618" strokeWidth="2" />
      {/* Head bobbing to music */}
      <g className="anim-head-bob" style={{ transformOrigin: "100px 84px" }}>
        <circle cx="100" cy="68" r="20" fill="#F2D2BE" stroke="#161618" strokeWidth="2" />
        <path d="M78 66 C80 42 122 42 122 66 C112 56 88 56 78 66 Z" fill="#1C2630" />
        {/* Blush headphones */}
        <path d="M80 66 C82 40 118 40 120 66" stroke="#DC9AA0" strokeWidth="5.5" strokeLinecap="round" />
        <ellipse cx="80" cy="68" rx="6" ry="9" fill="#DC9AA0" stroke="#161618" strokeWidth="1.8" />
        <ellipse cx="120" cy="68" rx="6" ry="9" fill="#DC9AA0" stroke="#161618" strokeWidth="1.8" />
        {/* Closed blissful eyes */}
        <path d="M91 67 Q94 70 97 67 M104 67 Q107 70 110 67" stroke="#161618" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M96 76 Q100 79 104 76" stroke="#A45931" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      {/* Floating music notes */}
      <g className="anim-float-up">
        <circle cx="156" cy="48" r="12" fill="#EBC782" stroke="#161618" strokeWidth="1.8" />
        <path d="M153 53 V43 L161 41 V51" stroke="#161618" strokeWidth="2" strokeLinecap="round" />
        <circle cx="151" cy="53" r="2.2" fill="#161618" />
      </g>
    </svg>
  );
}

/**
 * Film clapperboard that periodically snaps shut ("Action!").
 */
export function AnimatedClapperboard({ className = "h-24 w-28" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 130 110"
      fill="none"
      className={className}
      role="img"
      aria-label="Animated film clapperboard snapping"
    >
      {/* Top hinged clapper arm */}
      <g className="anim-clapper-snap" style={{ transformOrigin: "20px 44px" }}>
        <rect x="18" y="28" width="94" height="16" rx="3" fill="#161618" stroke="#161618" strokeWidth="2" />
        <path d="M30 28 L42 44 M54 28 L66 44 M78 28 L90 44" stroke="#EBC782" strokeWidth="6" />
      </g>
      {/* Base slate */}
      <rect x="18" y="44" width="94" height="54" rx="6" fill="#1C2630" stroke="#161618" strokeWidth="2.2" />
      <line x1="28" y1="62" x2="102" y2="62" stroke="#FFFDF9" strokeWidth="2" opacity="0.7" />
      <line x1="28" y1="76" x2="82" y2="76" stroke="#EBC782" strokeWidth="2" opacity="0.85" />
    </svg>
  );
}

/**
 * Floating hand-drawn reaction badge (thumbs-up, heart, play button, or live mic).
 */
export function AnimatedReactionBadge({
  kind = "play",
  className = "h-12 w-12",
}: {
  kind?: "play" | "heart" | "mic" | "like";
  className?: string;
}) {
  const bg =
    kind === "play"
      ? "#4A80A4"
      : kind === "heart"
        ? "#DC9AA0"
        : kind === "mic"
          ? "#EBC782"
          : "#7AA392";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 56 56"
      fill="none"
      className={`anim-float-up ${className}`}
    >
      <circle cx="28" cy="28" r="23" fill={bg} stroke="#161618" strokeWidth="2" />
      {kind === "play" && (
        <polygon points="23,18 39,28 23,38" fill="#FFFDF9" stroke="#161618" strokeWidth="1.8" strokeLinejoin="round" />
      )}
      {kind === "heart" && (
        <path
          d="M28 38 C20 32 16 27 16 22.5 C16 19 19 17 22 17 C24.5 17 26.8 18.5 28 20.5 C29.2 18.5 31.5 17 34 17 C37 17 40 19 40 22.5 C40 27 36 32 28 38 Z"
          fill="#A45931"
          stroke="#161618"
          strokeWidth="1.6"
        />
      )}
      {kind === "mic" && (
        <>
          <rect x="23" y="14" width="10" height="16" rx="5" fill="#161618" />
          <path d="M18 27 C18 33 38 33 38 27 M28 33 V39 M22 39 H34" stroke="#161618" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {kind === "like" && (
        <path
          d="M21 26 V37 H16 V26 H21 Z M21 26 L26 17 C28 17 29 19 28 23 H36 C38 23 39 25 38 28 L36 35 C35.5 36.5 34 37 32 37 H21"
          fill="#FFFDF9"
          stroke="#161618"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

