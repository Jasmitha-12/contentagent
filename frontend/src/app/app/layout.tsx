"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [checkingGuard, setCheckingGuard] = useState(true);
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  const isOnboardingRoute = pathname.startsWith("/app/onboarding");
  const isProcessingRoute = pathname.startsWith("/app/processing");

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    let active = true;
    async function checkOnboarding() {
      if (loading || !user) return;
      try {
        const profile = await api.getOnboarding();
        if (!active) return;
        setOnboardingDone(profile.onboarding_completed);
        // Guard: incomplete onboarding cannot access completed dashboard routes
        if (!profile.onboarding_completed && !isOnboardingRoute && !isProcessingRoute) {
          router.replace("/app/onboarding");
          return;
        }
      } catch {
        if (!active) return;
        if (!isOnboardingRoute && !isProcessingRoute) {
          router.replace("/app/onboarding");
          return;
        }
      } finally {
        if (active) setCheckingGuard(false);
      }
    }
    void checkOnboarding();
    return () => {
      active = false;
    };
  }, [loading, user, pathname, isOnboardingRoute, isProcessingRoute, router]);

  if (loading || !user || checkingGuard) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory text-sm text-muted">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-sand border-t-teal" />
        <p className="mt-3 font-medium text-teal-ink">Preparing your workspace...</p>
      </div>
    );
  }

  // Dedicated calm full-screen experience for first-time onboarding & processing
  if (isProcessingRoute || (isOnboardingRoute && !onboardingDone)) {
    return <>{children}</>;
  }

  return <AppShell>{children}</AppShell>;
}
