import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { LandingNav } from "@/components/landing/LandingNav";
import { RevealSection } from "@/components/landing/RevealSection";
import { TheaterPortalHero } from "@/components/landing/TheaterPortalHero";
import {
  AnimatedBeanbagCreator,
  AnimatedCamera,
  AnimatedClapperboard,
  AnimatedHeadphones,
  AnimatedMusicListener,
  AnimatedOnCallCreator,
  AnimatedPhotographer,
  AnimatedReactionBadge,
  AnimatedStarburst,
  AnimatedVlogger,
  AnimatedWriter,
} from "@/components/studio/LivingCreatorElements";

export default function LandingPage() {
  return (
    <div className="min-h-screen text-ink">
      {/* 1. THEATER CURTAIN + ZOOM-THROUGH-"O" LIVING PORTAL INTRO */}
      <TheaterPortalHero />

      {/* Sticky Studio Nav appears cleanly after the theater portal */}
      <LandingNav />

      {/* 2. STUDIO OVERVIEW CARD (Populated with animated creators around it!) */}
      <RevealSection id="studio" className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-center gap-3">
              <h2 className="sticker-title font-display text-3xl uppercase sm:text-4xl">
                INSIDE YOUR STUDIO
              </h2>
              <AnimatedStarburst color="#7AA392" className="h-9 w-9 shrink-0" />
            </div>

            <div className="studio-card p-6 sm:p-8">
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  "7-Step Guided Onboarding",
                  "Versioned Creator Persona",
                  "Top Three Content Topics",
                  "Instagram CSV Import",
                  "Manual Analytics Entry",
                  "Documented ER Formulas",
                  "Isolated Synthetic Demo Mode",
                  "Multi-Tenant Workspaces",
                ].map((pill) => (
                  <div
                    key={pill}
                    className="flex items-center gap-2.5 rounded-full bg-terracotta px-4 py-2.5 text-xs font-bold text-white shadow-sm"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-ochre" />
                    <span>{pill}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center lg:col-span-5">
            <div className="relative flex items-center justify-center">
              <AnimatedWriter className="h-52 w-64 sm:h-60 sm:w-72" />
              <AnimatedReactionBadge
                kind="play"
                className="absolute -right-2 top-2 h-11 w-11"
              />
              <AnimatedClapperboard className="absolute -bottom-3 -left-4 h-20 w-24" />
            </div>
            <p className="mt-4 max-w-xs text-center text-xs font-medium text-ink-muted">
              Every onboarding answer, edit, and analytics snapshot feeds your
              living Creator Persona.
            </p>
          </div>
        </div>
      </RevealSection>

      {/* 3. HOW IT WORKS + LIVING CREATOR ROW */}
      <RevealSection id="workflow" className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
        <div className="mb-8 text-center">
          <h2 className="sticker-title font-display text-3xl uppercase sm:text-4xl">
            PLAN. CREATE. POST.
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Three honest steps from onboarding conversation to clear daily direction.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              num: "01",
              badgeBg: "bg-ochre",
              title: "Tell us your story",
              desc: "Answer 7 calm onboarding steps with selectable options or your own custom words — no forced boxes.",
              visual: <AnimatedPhotographer className="mx-auto h-32 w-32" />,
            },
            {
              num: "02",
              badgeBg: "bg-denim text-white",
              title: "Bring real metrics",
              desc: "Download our CSV template, validate your Instagram rows, log posts manually, or try isolated Demo Mode.",
              visual: <AnimatedVlogger className="mx-auto h-32 w-36" />,
            },
            {
              num: "03",
              badgeBg: "bg-eucalyptus text-white",
              title: "Get your Top 3 Topics",
              desc: "Review prioritized topic angles backed by your versioned persona and transparent evidence labels.",
              visual: <AnimatedOnCallCreator className="mx-auto h-32 w-32" />,
            },
          ].map((item) => (
            <div key={item.num} className="studio-card flex flex-col justify-between p-6">
              <div>
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink font-display text-sm ${item.badgeBg}`}
                >
                  {item.num}
                </span>
                <h3 className="mt-4 font-heading text-lg font-extrabold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {item.desc}
                </p>
              </div>
              <div className="mt-5">{item.visual}</div>
            </div>
          ))}
        </div>
      </RevealSection>

      {/* 4. HONEST ANALYTICS CALLOUT (Inspired by Slide 6's Beanbag Conclusion Scene) */}
      <RevealSection id="analytics" className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
        <div className="relative grid items-center gap-6 lg:grid-cols-12">
          <div className="hidden flex-col items-center lg:col-span-3 lg:flex">
            <AnimatedBeanbagCreator className="h-44 w-48" />
            <AnimatedCamera className="-mt-2 h-20 w-24" />
          </div>

          <div className="studio-card p-8 text-center sm:p-10 lg:col-span-6">
            <div className="mx-auto mb-3 flex items-center justify-center gap-3">
              <AnimatedStarburst color="#A45931" className="h-8 w-8" />
              <h2 className="font-display text-2xl uppercase text-ink sm:text-3xl">
                HONEST INTELLIGENCE
              </h2>
              <AnimatedStarburst color="#7AA392" className="h-8 w-8" />
            </div>
            <p className="mx-auto max-w-xl text-sm font-medium leading-relaxed text-terracotta sm:text-base">
              Creatored blends your creative voice with real measured performance.
              We never ask for your Instagram password, never fabricate follower
              counts or viral guarantees, and always separate synthetic demo data
              from your real studio workspace.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/signup"
                className="pill-btn inline-flex items-center gap-2 bg-terracotta px-7 py-3 text-sm font-bold text-white hover:bg-terracotta-dark"
              >
                Start your Creatored studio
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="hidden flex-col items-center lg:col-span-3 lg:flex">
            <AnimatedMusicListener className="h-44 w-48" />
            <AnimatedHeadphones className="-mt-2 h-20 w-24" />
          </div>
        </div>
      </RevealSection>

      {/* Footer */}
      <footer className="border-t-2 border-ink/10 py-8 text-center text-xs font-medium text-ink-muted">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-5 px-6">
          <span className="font-display uppercase text-ink">CREATORED</span>
          <span>·</span>
          <span>We plan. You post.</span>
          <span>·</span>
          <Link href="/login" className="hover:text-terracotta">
            Sign in
          </Link>
          <span>·</span>
          <Link href="/signup" className="hover:text-terracotta">
            Get started
          </Link>
        </div>
      </footer>
    </div>
  );
}
