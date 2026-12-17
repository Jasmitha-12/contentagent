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
  AnimatedWriter,
} from "@/components/studio/LivingCreatorElements";

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

const LEFT_LETTERS = ["C", "R", "E", "A", "T"];
const RIGHT_LETTERS = ["R", "E", "D"];

/**
 * Reusable dense zero-gap wall-to-wall field of living animated creator characters
 * and props surrounding the center wordmark/CTA.
 */
function DenseLivingStudioField({
  slideOffset = 0,
  opacity = 1,
  scale = 1,
}: {
  slideOffset?: number;
  opacity?: number;
  scale?: number;
}) {
  return (
    <div
      aria-hidden="true"
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* TOP ROW — packed edge to edge */}
      <div
        style={{
          transform: `translate3d(${-slideOffset}px, ${-slideOffset * 0.6}px, 0) scale(${scale})`,
        }}
        className="anim-studio-drift absolute -left-2 top-12 flex items-start gap-1 sm:left-3 sm:top-14"
      >
        <AnimatedPodcaster className="h-28 w-36 sm:h-36 sm:w-44 lg:h-40 lg:w-48" />
        <AnimatedReactionBadge kind="heart" className="-ml-5 mt-2 h-9 w-9 sm:h-11 sm:w-11" />
      </div>

      <div
        style={{
          transform: `translate3d(0, ${-slideOffset * 0.8}px, 0) scale(${scale})`,
        }}
        className="anim-studio-drift absolute left-[24%] top-8 hidden items-center gap-2 md:flex"
      >
        <AnimatedStarburst color="#A45931" className="h-11 w-11" />
        <AnimatedCamera className="h-20 w-24 lg:h-24 lg:w-28" />
        <AnimatedReactionBadge kind="play" className="h-9 w-9" />
      </div>

      <div
        style={{
          transform: `translate3d(0, ${-slideOffset * 0.8}px, 0) scale(${scale})`,
        }}
        className="anim-studio-drift absolute right-[24%] top-7 hidden items-center gap-2 md:flex"
      >
        <AnimatedClapperboard className="h-16 w-20 lg:h-20 lg:w-24" />
        <AnimatedStarburst color="#7AA392" className="h-10 w-10" />
        <AnimatedHeadphones className="h-20 w-24 lg:h-24 lg:w-28" />
      </div>

      <div
        style={{
          transform: `translate3d(${slideOffset}px, ${-slideOffset * 0.6}px, 0) scale(${scale})`,
        }}
        className="anim-studio-drift absolute -right-2 top-12 flex items-start gap-1 sm:right-3 sm:top-14"
      >
        <AnimatedReactionBadge kind="mic" className="-mr-4 mt-3 h-9 w-9 sm:h-11 sm:w-11" />
        <AnimatedPhotographer className="h-28 w-28 sm:h-36 sm:w-36 lg:h-40 lg:w-40" />
      </div>

      {/* MIDDLE LEFT & RIGHT — flanking CREATORED with zero side gap */}
      <div
        style={{
          transform: `translate3d(${-slideOffset * 1.15}px, 0, 0) scale(${scale})`,
        }}
        className="anim-studio-drift absolute -left-3 top-[46%] flex -translate-y-1/2 flex-col items-center gap-1 sm:left-2"
      >
        <AnimatedVlogger className="h-28 w-32 sm:h-36 sm:w-40" />
        <div className="flex items-center gap-1">
          <AnimatedReactionBadge kind="like" className="h-8 w-8 sm:h-10 sm:w-10" />
          <AnimatedStarburst color="#EBC782" className="h-8 w-8" />
        </div>
      </div>

      <div
        style={{
          transform: `translate3d(${slideOffset * 1.15}px, 0, 0) scale(${scale})`,
        }}
        className="anim-studio-drift absolute -right-3 top-[46%] flex -translate-y-1/2 flex-col items-center gap-1 sm:right-2"
      >
        <AnimatedWriter className="h-28 w-36 sm:h-36 sm:w-44" />
        <div className="flex items-center gap-1">
          <AnimatedStarburst color="#DC9AA0" className="h-8 w-8" />
          <AnimatedReactionBadge kind="heart" className="h-8 w-8 sm:h-10 sm:w-10" />
        </div>
      </div>

      {/* BOTTOM ROW — packed edge to edge */}
      <div
        style={{
          transform: `translate3d(${-slideOffset}px, ${slideOffset * 0.7}px, 0) scale(${scale})`,
        }}
        className="anim-studio-drift absolute -bottom-2 -left-2 flex items-end gap-1 sm:bottom-1 sm:left-3"
      >
        <AnimatedBeanbagCreator className="h-28 w-32 sm:h-36 sm:w-40 lg:h-44 lg:w-48" />
        <AnimatedCamera className="-ml-4 hidden h-20 w-24 md:block" />
      </div>

      <div
        style={{
          transform: `translate3d(0, ${slideOffset * 0.8}px, 0) scale(${scale})`,
        }}
        className="anim-studio-drift absolute bottom-2 left-[27%] hidden items-end gap-2 lg:flex"
      >
        <AnimatedVintageMic className="h-24 w-36 xl:h-28 xl:w-44" />
        <AnimatedReactionBadge kind="play" className="mb-3 h-9 w-9" />
      </div>

      <div
        style={{
          transform: `translate3d(0, ${slideOffset * 0.8}px, 0) scale(${scale})`,
        }}
        className="anim-studio-drift absolute bottom-2 right-[26%] hidden items-end gap-2 lg:flex"
      >
        <AnimatedStarburst color="#A45931" className="mb-4 h-9 w-9" />
        <AnimatedOnCallCreator className="h-32 w-32 xl:h-36 xl:w-36" />
      </div>

      <div
        style={{
          transform: `translate3d(${slideOffset}px, ${slideOffset * 0.7}px, 0) scale(${scale})`,
        }}
        className="anim-studio-drift absolute -bottom-2 -right-2 flex items-end gap-1 sm:bottom-1 sm:right-3"
      >
        <AnimatedHeadphones className="-mr-4 hidden h-20 w-24 md:block" />
        <AnimatedMusicListener className="h-28 w-32 sm:h-36 sm:w-40 lg:h-44 lg:w-48" />
      </div>
    </div>
  );
}

/**
 * Scroll-driven Kinetic Typography + Theater Curtain + Zoom-Through-the-"O" Portal:
 * - Scroll 0: Warm-white theater screen densely packed with moving creator elements
 *   around giant kinetic CREATORED lettering where every letter bounces/tilts in motion,
 *   and the colorful "O" acts as a live circular portal.
 * - Scroll down: Zooms INTO the colorful "O" while the bubbling liquid curtain slides up,
 *   revealing the full bustling oat-paper studio world (scrolling back up zooms out!).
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

  // Phase curves (fully reversible on scroll up & down!)
  const zoomT = clamp01(progress / 0.58);
  const wordmarkScale = 1 + Math.pow(zoomT, 2.05) * 14;
  const wordmarkOpacity = 1 - clamp01((progress - 0.36) / 0.24);

  // Curtain rises like a theater screen with bubbling liquid lip
  const curtainT = clamp01((progress - 0.32) / 0.58);
  const curtainTranslateY = -(curtainT * 124);

  // Underneath living studio blooms in cleanly
  const revealT = clamp01((progress - 0.4) / 0.48);
  const slideOffset = (1 - revealT) * 44;

  return (
    <div ref={runwayRef} className="relative h-[230vh] w-full">
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-paper">
        {/* ================================================================
            LAYER 1: BUSTLING LIVING CREATOR STUDIO WORLD (Revealed underneath)
            ================================================================ */}
        <div className="relative flex h-full w-full items-center justify-center px-4 py-8 sm:px-8">
          <DenseLivingStudioField
            slideOffset={slideOffset}
            opacity={0.35 + revealT * 0.65}
            scale={0.9 + revealT * 0.1}
          />

          {/* Center Focal Hero Content with Kinetic CREATORED */}
          <div
            style={{
              transform: `translateY(${(1 - revealT) * 24}px) scale(${0.94 + revealT * 0.06})`,
              opacity: Math.max(0.2, revealT),
            }}
            className="studio-card relative z-20 mx-auto max-w-lg px-6 py-7 text-center sm:px-9 sm:py-9"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-ochre px-4 py-1 text-xs font-bold uppercase tracking-wider text-ink shadow-ink">
              Are you in your posting era?
            </div>

            <h1
              aria-label="CREATORED"
              className="flex justify-center font-display uppercase leading-none tracking-tight text-ink"
              style={{ fontSize: "clamp(2.4rem, 5.2vw, 4.1rem)" }}
            >
              {"CREATORED".split("").map((char, idx) => (
                <span
                  key={idx}
                  style={{ animationDelay: `${idx * 0.1}s` }}
                  className="anim-kinetic-letter sticker-title"
                >
                  {char}
                </span>
              ))}
            </h1>

            <p className="mt-3 font-heading text-xl font-extrabold text-terracotta sm:text-2xl">
              We plan. You post.
            </p>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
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
          </div>
        </div>

        {/* ================================================================
            LAYER 2: WHITE THEATER CURTAIN — PACKED WITH ELEMENTS + KINETIC "CREATORED"
            ================================================================ */}
        {curtainT < 0.99 && (
          <div
            style={{
              transform: `translate3d(0, ${curtainTranslateY}%, 0)`,
              pointerEvents: curtainT > 0.65 ? "none" : "auto",
            }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-paper-card"
          >
            {/* DENSE ZERO-GAP ANIMATED STUDIO ELEMENTS ALL AROUND CREATORED! */}
            <DenseLivingStudioField
              slideOffset={zoomT * 36}
              opacity={Math.max(0, 1 - zoomT * 1.15)}
              scale={1 + zoomT * 0.14}
            />

            {/* Top bar on white theater screen */}
            <div className="absolute inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-4">
              <span className="rounded-full border-2 border-ink bg-ochre px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] text-ink shadow-ink">
                Creatored Studio
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSkipIntro}
                  className="rounded-full border-2 border-ink bg-paper-light px-3.5 py-1 text-xs font-bold text-ink shadow-ink hover:bg-ochre/60"
                >
                  Skip intro ↓
                </button>
                <Link
                  href="/login"
                  className="rounded-full border-2 border-ink bg-terracotta px-4 py-1 text-xs font-bold text-white shadow-ink hover:bg-terracotta-dark"
                >
                  Sign in
                </Link>
              </div>
            </div>

            {/* Central "CREATORED" Wordmark (Lancelot Alternates - SS01) + Static Caption */}
            <div
              style={{
                transform: `scale(${wordmarkScale})`,
                transformOrigin: "58.5% 44%",
                opacity: wordmarkOpacity,
              }}
              className="relative z-30 flex flex-col items-center justify-center px-4 text-center will-change-transform"
            >
              <div
                aria-label="CREATORED"
                className="wordmark-lancelot flex select-none items-center uppercase leading-none tracking-[0.04em] text-ink"
                style={{ fontSize: "clamp(3.3rem, 12vw, 10.4rem)" }}
              >
                {LEFT_LETTERS.map((letter, idx) => (
                  <span
                    key={`l-${idx}`}
                    className="sticker-title inline-block cursor-default"
                  >
                    {letter}
                  </span>
                ))}

                {/* The Colorful Living "O" Portal — zooms in on scroll */}
                <span
                  aria-hidden="true"
                  className="relative mx-[0.04em] inline-flex h-[0.76em] w-[0.76em] items-center justify-center overflow-hidden rounded-full border-[0.11em] border-ink bg-paper shadow-ink"
                >
                  <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#EBC782_0%,#DC9AA0_40%,#7AA392_72%,#4A80A4_100%)] opacity-90" />
                  <svg
                    viewBox="0 0 120 120"
                    className="relative z-10 h-full w-full"
                    fill="none"
                  >
                    <path
                      d="M32 22 L36 32 L46 28 L38 36 L48 42 L37 43 L40 53 L32 45 L26 53 L29 42 L18 42 L27 36 L22 26 L30 32 Z"
                      fill="#A45931"
                      className="anim-star-wiggle"
                      style={{ transformOrigin: "32px 36px" }}
                    />
                    <g className="anim-camera-snap" style={{ transformOrigin: "82px 38px" }}>
                      <rect x="64" y="26" width="34" height="22" rx="5" fill="#4A80A4" stroke="#161618" strokeWidth="2.5" />
                      <circle cx="81" cy="37" r="7" fill="#FFFDF9" stroke="#161618" strokeWidth="2.2" />
                      <circle cx="81" cy="37" r="3" fill="#161618" />
                    </g>
                    <g className="anim-head-bob" style={{ transformOrigin: "54px 86px" }}>
                      <circle cx="52" cy="82" r="18" fill="#F2D2BE" stroke="#161618" strokeWidth="2.5" />
                      <path d="M34 80 C36 60 68 60 70 80" stroke="#161618" strokeWidth="4" strokeLinecap="round" />
                      <circle cx="46" cy="80" r="2.2" fill="#161618" />
                      <circle cx="58" cy="80" r="2.2" fill="#161618" />
                      <ellipse
                        cx="52"
                        cy="89"
                        rx="4.5"
                        ry="3.2"
                        fill="#A45931"
                        className="anim-blabber-mouth"
                        style={{ transformOrigin: "52px 89px" }}
                      />
                    </g>
                    <g className="anim-bubble-blabber" style={{ transformOrigin: "92px 82px" }}>
                      <circle cx="92" cy="80" r="14" fill="#DC9AA0" stroke="#161618" strokeWidth="2.2" />
                      <path d="M86 80 H98 M88 85 H96" stroke="#FFFDF9" strokeWidth="2.5" strokeLinecap="round" />
                    </g>
                    <circle
                      cx="62"
                      cy="56"
                      r="5"
                      fill="#EBC782"
                      stroke="#161618"
                      strokeWidth="1.8"
                      className="anim-float-up"
                    />
                  </svg>
                </span>

                {RIGHT_LETTERS.map((letter, idx) => (
                  <span
                    key={`r-${idx}`}
                    className="sticker-title inline-block cursor-default"
                  >
                    {letter}
                  </span>
                ))}
              </div>

              <p className="caption-manrope mt-3.5 text-center text-sm font-normal tracking-[0.02em] text-ink-muted sm:mt-4 sm:text-base">
                Plan. You record. We help you grow.
              </p>
            </div>

            {/* Scroll prompt pill */}
            <div
              style={{ opacity: Math.max(0, 1 - progress * 4) }}
              className="absolute bottom-8 z-40 flex flex-col items-center gap-1.5 text-center"
            >
              <span className="rounded-full border-2 border-ink bg-paper-card px-4 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-ink shadow-ink">
                Scroll to zoom inside
              </span>
              <span className="flex h-8 w-8 animate-bounce items-center justify-center rounded-full border-2 border-ink bg-ochre text-ink shadow-ink">
                <ArrowDown className="h-4 w-4" />
              </span>
            </div>

            {/* Bubbling Liquid Wave Bottom Edge of Rising Theater Curtain */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 inset-x-0 z-40 h-24 overflow-visible"
            >
              <div className="relative mx-auto max-w-6xl">
                {[
                  { left: "8%", size: "h-6 w-6", color: "bg-terracotta", delay: "0s" },
                  { left: "22%", size: "h-9 w-9", color: "bg-ochre", delay: "0.4s" },
                  { left: "38%", size: "h-5 w-5", color: "bg-denim", delay: "0.9s" },
                  { left: "54%", size: "h-8 w-8", color: "bg-blush", delay: "0.2s" },
                  { left: "70%", size: "h-6 w-6", color: "bg-eucalyptus", delay: "0.7s" },
                  { left: "86%", size: "h-7 w-7", color: "bg-terracotta", delay: "1.1s" },
                ].map((b, i) => (
                  <span
                    key={i}
                    style={{ left: b.left, animationDelay: b.delay }}
                    className={`anim-liquid-bubble absolute top-2 rounded-full border-2 border-ink ${b.size} ${b.color}`}
                  />
                ))}
              </div>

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
