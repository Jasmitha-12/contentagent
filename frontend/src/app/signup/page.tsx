"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function SignupPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [country, setCountry] = useState("India");
  const [preferredLanguage, setPreferredLanguage] = useState("English");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const passwordValid = password.length >= 8;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!passwordValid) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    setSubmitting(true);
    try {
      await register({
        full_name: fullName,
        email,
        password,
        workspace_name: workspaceName || undefined,
        country,
        preferred_language: preferredLanguage,
      });
      setSuccess(true);
      router.push("/app/onboarding");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to create account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Start your studio"
      subtitle="Create your isolated Creatored workspace and begin guided creator onboarding."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-terracotta hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border-2 border-crimson bg-crimson/10 px-4 py-3 text-sm font-medium text-crimson"
        >
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border-2 border-eucalyptus-dark bg-eucalyptus/15 px-4 py-3 text-sm font-medium text-eucalyptus-dark">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Workspace created. Redirecting to onboarding...
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="signup-name" className="block text-xs font-bold text-ink">
            Full Name
          </label>
          <input
            id="signup-name"
            type="text"
            required
            minLength={2}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Meera Kapoor"
            className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-xs font-bold text-ink">
            Email Address
          </label>
          <input
            id="signup-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@studio.com"
            className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="signup-password" className="block text-xs font-bold text-ink">
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="studio-input w-full py-2.5 pl-3.5 pr-10 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-terracotta"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p
            className={`mt-1 text-[11px] font-medium ${
              password.length === 0
                ? "text-ink-muted"
                : passwordValid
                  ? "text-eucalyptus-dark"
                  : "text-terracotta"
            }`}
          >
            {password.length === 0
              ? "Minimum 8 characters."
              : passwordValid
                ? "Password length looks good."
                : `${8 - password.length} more character(s) needed.`}
          </p>
        </div>

        <div>
          <label htmlFor="signup-workspace" className="block text-xs font-bold text-ink">
            Workspace Name <span className="font-normal text-ink-muted">(optional)</span>
          </label>
          <input
            id="signup-workspace"
            type="text"
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            placeholder="e.g., Creatored Studio"
            className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="signup-country" className="block text-xs font-bold text-ink">
              Country
            </label>
            <input
              id="signup-country"
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="signup-lang" className="block text-xs font-bold text-ink">
              Language
            </label>
            <input
              id="signup-lang"
              type="text"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="pill-btn mt-2 w-full bg-terracotta py-3 text-sm font-bold text-white hover:bg-terracotta-dark disabled:opacity-60"
        >
          {submitting ? "Creating workspace..." : "Create Account & Begin Onboarding"}
        </button>
      </form>
    </AuthLayout>
  );
}
