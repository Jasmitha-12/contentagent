"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import {
  AnimatedBeanbagCreator,
  AnimatedCamera,
  AnimatedClapperboard,
  AnimatedHeadphones,
  AnimatedMusicListener,
  AnimatedOnCallCreator,
  AnimatedPhotographer,
  AnimatedPodcaster,
  AnimatedReactionBadge,
  AnimatedStarburst,
  AnimatedVintageMic,
  AnimatedVlogger,
} from "@/components/studio/LivingCreatorElements";

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

/**
 * Scroll-driven Theater Curtain + Zoom-Through-the-"O" Portal Hero:
 * - At scroll 0: Crisp warm-white screen with giant CREATORED lettering.
 *   The "O" is a vibrant animated window peeking into the colorful creator world.
 * - On scroll: Zooms smoothly into the "O" while the white curtain lifts upward
 *   with a bubbling liquid wave bottom edge, revealing the bustling animated studio.
 */
export function TheaterPortalHero() {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const el = runwayRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
        const scrolled = -rect.top;
        setProgress(clamp01(scrolled / totalScrollable));
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSkipIntro = () => {
    const el = runwayRef.current;
    if (!el) return;
    const targetY = el.offsetTop + el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  // Phase curves
  // 0.00 -> 0.58: Zoom into the colorful "O"
  const zoomT = clamp01(progress / 0.58);
  const wordmarkScale = 1 + Math.pow(zoomT, 2.1) * 14;
  const wordmarkOpacity = 1 - clamp01((progress - 0.36) / 0.24);

  // 0.34 -> 0.92: White theater curtain rises upward with bubbling liquid bottom edge
  const curtainT = clamp01((progress - 0.34) / 0.58);
  const curtainTranslateY = -(curtainT * 122);

  // 0.44 -> 0.95: Living creator elements slide & bloom smoothly into place
  const revealT = clamp01((progress - 0.42) / 0.48);
  const slideOffset = (1 - revealT) * 42;

  return (
    <div ref={runwayRef} className="relative h-[230vh] w-full">
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-paper">
        {/* ================================================================
            LAYER 1: BUSTLING LIVING CREATOR STUDIO WORLD (Revealed underneath)
            ================================================================ */}
        <div className="relative flex h-full w-full items-center justify-center px-4 py-8 sm:px-8">
          {/* Top-Left Cluster: Podcaster blabbering + Heart + Starburst */}
          <div
            style={{
              transform: `translate3d(${-slideOffset}px, ${-slideOffset * 0.6}px, 0) scale(${0.88 + revealT * 0.12})`,
              opacity: 0.35 + revealT * 0.65,
            }}
            className="pointer-events-none absolute left-2 top-3 z-10 hidden items-start gap-1 md:flex lg:left-6 lg:top-6"
          >
            <AnimatedPodcaster className="h-36 w-44 lg:h-44 lg:w-52" />
            <AnimatedReactionBadge kind="heart" className="-ml-4 mt-4 h-10 w-10" />
          </div>

          {/* Top-Center Starbursts */}
          <div
            style={{ opacity: 0.4 + revealT * 0.6 }}
            className="pointer-events-none absolute left-1/3 top-4 z-10 hidden gap-4 lg:flex"
          >
            <AnimatedStarburst color="#A45931" className="h-10 w-10" />
            <AnimatedStarburst color="#7AA392" className="mt-4 h-8 w-8" />
          </div>

          {/* Top-Right Cluster: Photographer capturing + Camera snapping + Play */}
          <div
            style={{
              transform: `translate3d(${slideOffset}px, ${-slideOffset * 0.6}px, 0) scale(${0.88 + revealT * 0.12})`,
              opacity: 0.35 + revealT * 0.65,
            }}
            className="pointer-events-none absolute right-2 top-3 z-10 hidden items-center gap-1 md:flex lg:right-6 lg:top-5"
          >
            <AnimatedCamera className="h-24 w-32 lg:h-28 lg:w-36" />
            <AnimatedPhotographer className="h-36 w-36 lg:h-44 lg:w-44" />
          </div>

          {/* Mid-Left Cluster: Headphones grooving + Clapperboard snapping */}
          <div
            style={{
              transform: `translate3d(${-slideOffset * 1.1}px, 0, 0)`,
              opacity: 0.3 + revealT * 0.7,
            }}
            className="pointer-events-none absolute left-3 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-2 xl:flex"
          >
            <AnimatedHeadphones className="h-24 w-28" />
            <AnimatedClapperboard className="h-20 w-24" />
          </div>

          {/* Mid-Right Cluster: Vlogger filming + Like badge */}
          <div
            style={{
              transform: `translate3d(${slideOffset * 1.1}px, 0, 0)`,
              opacity: 0.3 + revealT * 0.7,
            }}
            className="pointer-events-none absolute right-3 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-2 xl:flex"
          >
            <AnimatedVlogger className="h-36 w-40" />
            <AnimatedReactionBadge kind="like" className="h-10 w-10" />
          </div>

          {/* Bottom-Left Cluster: Beanbag Creator + Vintage Mic waveform */}
          <div
            style={{
              transform: `translate3d(${-slideOffset}px, ${slideOffset * 0.7}px, 0)`,
              opacity: 0.35 + revealT * 0.65,
            }}
            className="pointer-events-none absolute bottom-2 left-2 z-10 hidden items-end gap-1 sm:flex lg:bottom-4 lg:left-6"
          >
            <AnimatedBeanbagCreator className="h-36 w-40 lg:h-44 lg:w-48" />
            <AnimatedVintageMic className="-ml-4 h-24 w-36 lg:h-28 lg:w-44" />
          </div>

          {/* Bottom-Right Cluster: Music Listener on beanbag + On-Call Creator */}
          <div
            style={{
              transform: `translate3d(${slideOffset}px, ${slideOffset * 0.7}px, 0)`,
              opacity: 0.35 + revealT * 0.65,
            }}
            className="pointer-events-none absolute bottom-2 right-2 z-10 hidden items-end gap-1 sm:flex lg:bottom-4 lg:right-6"
          >
            <AnimatedMusicListener className="h-36 w-40 lg:h-44 lg:w-48" />
            <AnimatedOnCallCreator className="-ml-4 hidden h-36 w-36 lg:block" />
          </div>

          {/* Center Focal Hero Content */}
          <div
            style={{
              transform: `translateY(${(1 - revealT) * 28}px) scale(${0.94 + revealT * 0.06})`,
              opacity: Math.max(0.15, revealT),
            }}
            className="relative z-20 mx-auto max-w-xl text-center"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-paper-card px-4 py-1 text-xs font-bold uppercase tracking-wider text-terracotta shadow-ink">
              Are you in your posting era?
            </div>

            <h1
              className="sticker-title font-display uppercase leading-[0.95] tracking-wide"
              style={{ fontSize: "clamp(2.8rem, 6.5vw, 5rem)" }}
            >
              CREATORED
            </h1>

            <p className="mt-3 font-heading text-xl font-extrabold text-ink sm:text-2xl">
              We plan. You post.
            </p>

            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-ink-soft sm:text-base">
              Your living creator intelligence workspace — versioned Creator
              Persona, honest Instagram analytics, and your Top Three Content
              Topics every day.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/signup"
                className="pill-btn inline-flex items-center gap-2 bg-terracotta px-7 py-3 text-sm font-bold text-white hover:bg-terracotta-dark"
              >
                Get Started — Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="pill-btn bg-paper-card px-6 py-3 text-sm font-bold text-ink hover:bg-ochre/40"
              >
                Sign in
              </Link>
            </div>

            {/* Mobile compact animated crew preview */}
            <div className="mt-6 flex items-center justify-center gap-2 sm:hidden">
              <AnimatedPodcaster className="h-24 w-28" />
              <AnimatedCamera className="h-16 w-20" />
              <AnimatedHeadphones className="h-16 w-20" />
            </div>
          </div>
        </div>

        {/* ================================================================
            LAYER 2: WHITE THEATER CURTAIN WITH LIQUID WAVE + ZOOM-THROUGH "O"
            ================================================================ */}
        {curtainT < 0.99 && (
          <div
            style={{
              transform: `translate3d(0, ${curtainTranslateY}%, 0)`,
              pointerEvents: curtainT > 0.65 ? "none" : "auto",
            }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-paper-card"
          >
            {/* Top subtle bar on white theater screen */}
            <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 py-5">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">
                Creatored Studio
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSkipIntro}
                  className="rounded-full border border-ink/25 bg-paper-light px-3.5 py-1 text-xs font-bold text-ink hover:border-ink hover:bg-ochre/40"
                >
                  Skip intro ↓
                </button>
                <Link
                  href="/login"
                  className="rounded-full border-2 border-ink bg-paper-card px-4 py-1 text-xs font-bold text-ink shadow-ink hover:bg-ochre/40"
                >
                  Sign in
                </Link>
              </div>
            </div>

            {/* Giant CREATORED Wordmark with Colorful Portal Inside the "O" */}
            <div
              style={{
                transform: `scale(${wordmarkScale})`,
                transformOrigin: "58.5% 50%",
                opacity: wordmarkOpacity,
              }}
              className="flex items-center justify-center px-4 will-change-transform"
            >
              <div
                aria-label="CREATORED"
                className="flex select-none items-center font-display uppercase leading-none tracking-tight text-ink"
                style={{ fontSize: "clamp(3.2rem, 12.5vw, 10.5rem)" }}
              >
                <span className="sticker-title">CREAT</span>

                {/* The Colorful Living "O" Portal! */}
                <span
                  aria-hidden="true"
                  className="relative mx-[0.02em] inline-flex h-[0.82em] w-[0.82em] items-center justify-center overflow-hidden rounded-full border-[0.14em] border-ink bg-paper shadow-ink"
                >
                  {/* Colorful miniature creator world peeking inside the "O" */}
                  <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#EBC782_0%,#DC9AA0_42%,#7AA392_75%,#4A80A4_100%)] opacity-85" />
                  <svg
                    viewBox="0 0 120 120"
                    className="relative z-10 h-full w-full"
                    fill="none"
                  >
                    {/* Tiny spinning starburst */}
                    <path
                      d="M32 22 L36 32 L46 28 L38 36 L48 42 L37 43 L40 53 L32 45 L26 53 L29 42 L18 42 L27 36 L22 26 L30 32 Z"
                      fill="#A45931"
                      className="anim-star-wiggle"
                      style={{ transformOrigin: "32px 36px" }}
                    />
                    {/* Tiny denim camera */}
                    <g className="anim-camera-snap" style={{ transformOrigin: "82px 38px" }}>
                      <rect x="64" y="26" width="34" height="22" rx="5" fill="#4A80A4" stroke="#161618" strokeWidth="2.5" />
                      <circle cx="81" cy="37" r="7" fill="#FFFDF9" stroke="#161618" strokeWidth="2.2" />
                      <circle cx="81" cy="37" r="3" fill="#161618" />
                    </g>
                    {/* Tiny blabbering creator head */}
                    <g className="anim-head-bob" style={{ transformOrigin: "54px 86px" }}>
                      <circle cx="52" cy="82" r="18" fill="#F2D2BE" stroke="#161618" strokeWidth="2.5" />
                      <path d="M34 80 C36 60 68 60 70 80" stroke="#161618" strokeWidth="4" strokeLinecap="round" />
                      <circle cx="46" cy="80" r="2.2" fill="#161618" />
                      <circle cx="58" cy="80" r="2.2" fill="#161618" />
                      <ellipse cx="52" cy="89" rx="4.5" ry="3.2" fill="#A45931" className="anim-blabber-mouth" style={{ transformOrigin: "52px 89px" }} />
                    </g>
                    {/* Tiny blush headphones / speech bubble */}
                    <g className="anim-bubble-blabber" style={{ transformOrigin: "92px 82px" }}>
                      <circle cx="92" cy="80" r="14" fill="#DC9AA0" stroke="#161618" strokeWidth="2.2" />
                      <path d="M86 80 H98 M88 85 H96" stroke="#FFFDF9" strokeWidth="2.5" strokeLinecap="round" />
                    </g>
                    {/* Tiny ochre floating dot */}
                    <circle cx="62" cy="56" r="5" fill="#EBC782" stroke="#161618" strokeWidth="1.8" className="anim-float-up" />
                  </svg>
                </span>

                <span className="sticker-title">RED</span>
              </div>
            </div>

            {/* Scroll prompt at bottom of white curtain */}
            <div
              style={{ opacity: Math.max(0, 1 - progress * 4) }}
              className="absolute bottom-10 flex flex-col items-center gap-2 text-center"
            >
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-muted">
                Scroll to zoom inside the studio
              </p>
              <span className="flex h-9 w-9 animate-bounce items-center justify-center rounded-full border-2 border-ink bg-ochre text-ink shadow-ink">
                <ArrowDown className="h-4 w-4" />
              </span>
            </div>

            {/* Bubbling Liquid Wave Bottom Edge of the Rising Theater Curtain */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 inset-x-0 h-24 overflow-visible"
            >
              {/* Colorful rising liquid bubbles */}
              <div className="relative mx-auto max-w-6xl">
                {[
                  { left: "10%", size: "h-6 w-6", color: "bg-terracotta", delay: "0s" },
                  { left: "24%", size: "h-9 w-9", color: "bg-ochre", delay: "0.4s" },
                  { left: "41%", size: "h-5 w-5", color: "bg-denim", delay: "0.9s" },
                  { left: "58%", size: "h-8 w-8", color: "bg-blush", delay: "0.2s" },
                  { left: "73%", size: "h-6 w-6", color: "bg-eucalyptus", delay: "0.7s" },
                  { left: "88%", size: "h-7 w-7", color: "bg-terracotta", delay: "1.1s" },
                ].map((b, i) => (
                  <span
                    key={i}
                    style={{ left: b.left, animationDelay: b.delay }}
                    className={`anim-liquid-bubble absolute top-2 rounded-full border-2 border-ink ${b.size} ${b.color}`}
                  />
                ))}
              </div>

              {/* Wavy organic white curtain lip */}
              <svg
                viewBox="0 0 1440 120"
                preserveAspectRatio="none"
                className="anim-liquid-wave h-24 w-[108%]"
              >
                <path
                  d="M0,0 L1440,0 L1440,56 C1320,108 1200,12 1080,62 C960,112 840,18 720,66 C600,114 480,14 360,64 C240,114 120,20 0,62 Z"
                  fill="#FFFDF9"
                />
                <path
                  d="M0,62 C120,20 240,114 360,64 C480,14 600,114 720,66 C840,18 960,112 1080,62 C1200,12 1320,108 1440,56"
                  fill="none"
                  stroke="#161618"
                  strokeWidth="3"
                />
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
