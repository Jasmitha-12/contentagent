"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, Mic, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#studio", label: "Studio" },
  { href: "#workflow", label: "How it works" },
  { href: "#analytics", label: "Analytics" },
];

export function LandingNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink/15 bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-ochre text-ink shadow-ink transition-transform group-hover:-rotate-6">
            <Mic className="h-4 w-4" />
          </span>
          <div className="flex flex-col">
            <span className="font-display text-xl uppercase leading-none tracking-wide text-ink">
              CREATORED
            </span>
            <span className="text-[11px] font-semibold text-terracotta">
              We plan. You post.
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-ink-soft transition-colors hover:text-terracotta"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="pill-btn bg-paper-card px-4 py-2 text-xs font-bold text-ink hover:bg-ochre/40"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="pill-btn bg-terracotta px-5 py-2 text-xs font-bold text-white hover:bg-terracotta-dark"
          >
            Get started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-xl border-2 border-ink bg-paper-card p-2 text-ink md:hidden"
          aria-expanded={open}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t-2 border-ink/15 bg-paper-card px-6 py-5 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="py-1 text-sm font-semibold text-ink"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-line pt-4">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="pill-btn bg-paper-card px-4 py-2.5 text-center text-sm font-bold text-ink"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                onClick={() => setOpen(false)}
                className="pill-btn bg-terracotta px-4 py-2.5 text-center text-sm font-bold text-white"
              >
                Get started
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
