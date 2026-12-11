"use client";

import React, { useState } from "react";
import { ArrowRight, Layers } from "lucide-react";

interface EditorialCard {
  id: string;
  title: string;
  category: string;
  caption: string;
  image: string;
}

const CARDS: EditorialCard[] = [
  {
    id: "video",
    title: "Visual Storytelling",
    category: "Short-form & Cinema",
    caption: "Structure hooks and pacing around how your audience watches.",
    image: "/editorial/studio-video.jpg",
  },
  {
    id: "photo",
    title: "Editorial Craft",
    category: "Photography & Carousels",
    caption: "Turn visual proof and contact-sheet clarity into high-save formats.",
    image: "/editorial/editorial-photo.jpg",
  },
  {
    id: "lifestyle",
    title: "Distinctive Identity",
    category: "Fashion & Lifestyle",
    caption: "Codify tone, positioning, and boundaries in a versioned persona.",
    image: "/editorial/lifestyle-craft.jpg",
  },
  {
    id: "audio",
    title: "Voice & Authority",
    category: "Commentary & Audio",
    caption: "Keep your communication style authentic across every topic.",
    image: "/editorial/audio-story.jpg",
  },
  {
    id: "direction",
    title: "Intentional Growth",
    category: "Creative Direction",
    caption: "Connect measured Instagram performance with clear next topics.",
    image: "/editorial/creative-direction.jpg",
  },
];

/**
 * Original Codrops-inspired Menu Thumb Stack interaction:
 * - Default state: vertically stacked 3D deck with staggered depth & gentle tilt.
 * - Expanded state (hover / click / tap / keyboard focus): smoothly unfurls into
 *   a coordinated horizontal editorial showcase with staggered timing.
 */
export function ThumbStackHero() {
  const [expanded, setExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(2);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 6).toFixed(2)),
      ry: Number((x * 8).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    setExpanded(false);
  };

  const activeCard = CARDS[activeIndex] ?? CARDS[2];

  return (
    <div
      className="perspective-stage relative mx-auto w-full max-w-5xl select-none"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
    >
      {/* Controls bar for touch & keyboard accessibility */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted">
          <Layers className="h-3.5 w-3.5 text-caramel" />
          <span>Creator Ecosystem Stack</span>
          <span className="text-sand-dark">·</span>
          <span className="text-teal">{activeCard.category}</span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ivory-50 px-3.5 py-1.5 text-xs font-medium text-teal transition-colors hover:border-caramel hover:text-teal-ink"
        >
          {expanded ? "Collapse stack" : "Expand gallery"}
          <ArrowRight
            className={`h-3.5 w-3.5 text-caramel transition-transform duration-300 ease-editorial ${
              expanded ? "rotate-90" : ""
            }`}
          />
        </button>
      </div>

      {/* Desktop / Tablet 3D Thumb Stack Stage */}
      <div
        className="preserve-3d relative hidden h-[340px] w-full items-center justify-center sm:flex"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {CARDS.map((card, idx) => {
          const offsetFromCenter = idx - 2; // -2, -1, 0, 1, 2
          const isActive = activeIndex === idx;

          // Stacked vertical deck vs coordinated horizontal spread
          const stackedTransform = `translate3d(${offsetFromCenter * 10}px, ${
            offsetFromCenter * 14
          }px, ${-Math.abs(offsetFromCenter) * 32}px) rotateZ(${
            offsetFromCenter * 2.6
          }deg) scale(${1 - Math.abs(offsetFromCenter) * 0.035})`;

          const expandedTransform = `translate3d(${offsetFromCenter * 182}px, ${
            isActive ? -14 : Math.abs(offsetFromCenter) * 6
          }px, ${isActive ? 42 : 0}px) rotateY(${
            offsetFromCenter * -5
          }deg) scale(${isActive ? 1.04 : 0.96})`;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                setExpanded(true);
                setActiveIndex(idx);
              }}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => {
                setExpanded(true);
                setActiveIndex(idx);
              }}
              aria-label={`${card.title} — ${card.category}`}
              style={{
                transform: expanded ? expandedTransform : stackedTransform,
                zIndex: isActive ? 30 : 20 - Math.abs(offsetFromCenter),
                transitionDelay: `${Math.abs(offsetFromCenter) * 45}ms`,
              }}
              className="group absolute h-[290px] w-[200px] overflow-hidden rounded-editorial border border-line/90 bg-sand-light text-left shadow-editorial transition-all duration-700 ease-editorial focus-visible:ring-2 focus-visible:ring-caramel"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={card.image}
                alt={card.title}
                loading={idx === 2 ? "eager" : "lazy"}
                className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-105"
              />
              <div
                className={`absolute inset-0 bg-gradient-to-t from-teal-ink/85 via-teal-ink/20 to-transparent transition-opacity duration-500 ${
                  expanded || isActive ? "opacity-100" : "opacity-60"
                }`}
              />
              <div className="absolute inset-x-0 bottom-0 p-4 text-ivory-50">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-sand">
                  0{idx + 1} · {card.category}
                </div>
                <div className="mt-1 font-display text-sm font-semibold leading-snug">
                  {card.title}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Mobile Tap-Friendly Stack / Horizontal Strip */}
      <div className="sm:hidden">
        {!expanded ? (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="relative mx-auto block h-[280px] w-[220px] rounded-editorial border border-line bg-sand-light shadow-editorial"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeCard.image}
              alt={activeCard.title}
              className="h-full w-full rounded-editorial object-cover"
            />
            <div className="absolute inset-0 rounded-editorial bg-gradient-to-t from-teal-ink/85 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-left text-ivory-50">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-sand">
                Tap to explore 5 disciplines
              </div>
              <div className="mt-1 font-display text-base font-semibold">
                {activeCard.title}
              </div>
            </div>
          </button>
        ) : (
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
            {CARDS.map((card, idx) => (
              <button
                key={card.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative h-[240px] w-[175px] shrink-0 snap-center overflow-hidden rounded-editorial border bg-sand-light text-left shadow-card ${
                  activeIndex === idx ? "border-caramel ring-1 ring-caramel" : "border-line"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-teal-ink/85 via-teal-ink/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 text-ivory-50">
                  <div className="text-[10px] uppercase tracking-wider text-sand">
                    {card.category}
                  </div>
                  <div className="mt-0.5 font-display text-xs font-semibold">
                    {card.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Active editorial caption bar */}
      <div className="mt-6 flex flex-col items-start justify-between gap-2 rounded-xl border border-line bg-ivory-50/90 px-5 py-3.5 text-sm shadow-card sm:flex-row sm:items-center">
        <div>
          <span className="font-display font-semibold text-teal-ink">
            {activeCard.title}
          </span>
          <span className="mx-2 text-sand-dark">—</span>
          <span className="text-muted">{activeCard.caption}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {CARDS.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                setExpanded(true);
                setActiveIndex(idx);
              }}
              aria-label={`Select ${card.title}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeIndex === idx ? "w-6 bg-teal" : "w-2 bg-sand-dark hover:bg-caramel"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
