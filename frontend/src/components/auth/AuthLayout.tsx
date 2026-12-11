"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Mic, ShieldCheck } from "lucide-react";
import {
  AnimatedCamera,
  AnimatedClapperboard,
  AnimatedHeadphones,
  AnimatedMusicListener,
  AnimatedPhotographer,
  AnimatedPodcaster,
  AnimatedReactionBadge,
  AnimatedStarburst,
  AnimatedVintageMic,
} from "@/components/studio/LivingCreatorElements";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left Richly Populated Living Studio Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r-2 border-ink/15 bg-paper-light p-8 lg:col-span-5 lg:flex xl:p-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-ochre text-ink shadow-ink">
              <Mic className="h-4 w-4" />
            </span>
            <span className="font-display text-xl uppercase tracking-wide text-ink">
              CREATORED
            </span>
          </Link>
          <div className="flex items-center gap-1.5">
            <AnimatedStarburst color="#A45931" className="h-7 w-7" />
            <AnimatedStarburst color="#7AA392" className="h-6 w-6" />
          </div>
        </div>

        {/* Bustling Animated Creator Collage */}
        <div className="my-auto flex flex-col items-center space-y-4 py-4 text-center">
          {/* Top row: Podcaster blabbering + Photographer capturing */}
          <div className="flex items-center justify-center gap-2">
            <AnimatedPodcaster className="h-36 w-44" />
            <AnimatedPhotographer className="-ml-4 h-36 w-36" />
          </div>

          {/* Middle studio props: Camera snapping + Headphones grooving + Clapperboard snapping */}
          <div className="flex items-center justify-center gap-3">
            <AnimatedCamera className="h-20 w-24" />
            <AnimatedReactionBadge kind="heart" className="h-9 w-9" />
            <AnimatedHeadphones className="h-20 w-24" />
            <AnimatedClapperboard className="h-16 w-20" />
          </div>

          {/* Bottom row: Vintage Mic waveform + Music Listener chilling */}
          <div className="flex items-center justify-center gap-2">
            <AnimatedVintageMic className="h-24 w-36" />
            <AnimatedMusicListener className="h-32 w-36" />
          </div>

          <div>
            <h2 className="font-heading text-2xl font-extrabold text-ink">
              We plan. You post.
            </h2>
            <p className="mx-auto mt-1 max-w-xs text-xs text-ink-soft">
              Are you in your posting era? Isolated creator workspaces with zero
              password scraping.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-eucalyptus-dark" />
            JWT Auth · Strict Workspace Isolation
          </span>
          <AnimatedReactionBadge kind="play" className="h-8 w-8" />
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col justify-between px-5 py-8 sm:px-10 lg:col-span-7 lg:py-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-terracotta"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Creatored
          </Link>
          <span className="font-display text-base uppercase text-ink lg:hidden">
            CREATORED
          </span>
        </div>

        <div className="mx-auto my-8 w-full max-w-md">
          <div className="mb-6">
            <h1 className="font-display text-3xl uppercase text-ink sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {subtitle}
            </p>
          </div>

          <div className="studio-card p-6 sm:p-8">{children}</div>

          <div className="mt-6 text-center text-xs text-ink-muted">{footer}</div>
        </div>

        <div className="text-center text-[11px] text-ink-muted">
          Protected with JWT authentication and workspace-level tenant isolation.
        </div>
      </div>
    </div>
  );
}
