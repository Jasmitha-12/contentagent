"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Compass,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  Settings,
  UserCheck,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const NAV_ITEMS = [
  { href: "/app", label: "Overview", icon: LayoutDashboard },
  { href: "/app/interview", label: "Onboarding Cards", icon: Compass },
  { href: "/app/onboarding", label: "Creator Profile", icon: Compass },
  { href: "/app/analytics", label: "Instagram Analytics", icon: BarChart3 },
  { href: "/app/persona", label: "Creator Persona", icon: UserCheck },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, workspace, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen flex-col text-ink">
      {/* Synthetic Demo Mode Banner */}
      {workspace?.demo_mode_enabled && (
        <div className="border-b-2 border-ink bg-ochre px-4 py-2 text-xs font-semibold text-ink">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 shrink-0 text-terracotta-dark" />
              <span>
                <strong>Synthetic Demo Mode active</strong> — Sample Instagram
                records are strictly isolated from your real creator data.
              </span>
            </div>
            <Link
              href="/app/analytics"
              className="rounded-full border border-ink bg-paper-card px-3 py-1 text-[11px] font-bold text-ink hover:bg-terracotta hover:text-white"
            >
              Manage Demo Mode
            </Link>
          </div>
        </div>
      )}

      {/* Warm Illustrated Top Navigation */}
      <header className="sticky top-0 z-30 border-b-2 border-ink/15 bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-5">
            <Link href="/app" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-ochre text-ink shadow-ink">
                <Mic className="h-4 w-4" />
              </span>
              <div className="hidden sm:block">
                <div className="font-display text-base uppercase leading-none text-ink">
                  CREATORED
                </div>
                <div className="max-w-[150px] truncate text-[11px] font-medium text-ink-muted">
                  {workspace?.name || "Creator Studio"}
                </div>
              </div>
            </Link>

            <nav aria-label="Workspace" className="hidden items-center gap-1.5 lg:flex">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/app"
                    ? pathname === "/app"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                      isActive
                        ? "border-2 border-ink bg-terracotta text-white shadow-ink"
                        : "text-ink-soft hover:bg-paper-card hover:text-ink"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right text-xs md:block">
              <div className="font-bold text-ink">{user?.full_name}</div>
              <div className="text-[11px] text-ink-muted">
                {workspace?.default_currency || "INR"} · {workspace?.timezone || "Asia/Kolkata"}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="pill-btn hidden items-center gap-1.5 bg-paper-card px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-blush-light lg:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-xl border-2 border-ink bg-paper-card p-2 text-ink lg:hidden"
              aria-expanded={mobileOpen}
              aria-label="Toggle workspace navigation"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t-2 border-ink/15 bg-paper-card px-4 py-4 lg:hidden">
            <nav className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/app"
                    ? pathname === "/app"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold ${
                      isActive
                        ? "border-2 border-ink bg-terracotta text-white shadow-ink"
                        : "text-ink hover:bg-paper"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
              <div className="text-xs">
                <div className="font-bold text-ink">{user?.full_name}</div>
                <div className="text-ink-muted">{user?.email}</div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="pill-btn inline-flex items-center gap-1.5 bg-paper-card px-3 py-1.5 text-xs font-bold text-ink"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:py-9">
        {children}
      </main>
    </div>
  );
}
