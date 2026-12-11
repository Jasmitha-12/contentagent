"use client";

import React, { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function SettingsPage() {
  const { user, workspace, refreshMe } = useAuth();
  const [name, setName] = useState(workspace?.name || "");
  const [currency, setCurrency] = useState(workspace?.default_currency || "INR");
  const [timezone, setTimezone] = useState(workspace?.timezone || "Asia/Kolkata");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await api.updateWorkspace({ name, default_currency: currency, timezone });
      await refreshMe();
      setMessage("Workspace settings updated.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to update workspace.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-terracotta">
          Studio Preferences
        </p>
        <h1 className="sticker-title mt-1 font-display text-2xl uppercase sm:text-3xl">
          WORKSPACE SETTINGS
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          Manage your isolated Creatored workspace defaults. Currency defaults to
          INR with multi-currency support ready for future Brand Deal tools.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border-2 border-crimson bg-crimson/10 px-4 py-3 text-sm font-medium text-crimson"
        >
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border-2 border-eucalyptus-dark bg-eucalyptus/15 px-4 py-3 text-sm font-medium text-eucalyptus-dark">
          {message}
        </div>
      )}

      <form onSubmit={handleSave} className="studio-card space-y-4 p-6 sm:p-7">
        <div>
          <label className="block text-xs font-bold text-ink">Account Email</label>
          <input
            disabled
            value={user?.email || ""}
            className="studio-input mt-1.5 w-full bg-paper-light px-3.5 py-2.5 text-sm text-ink-muted"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-ink">Workspace Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-ink">Default Currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-ink">Timezone</label>
            <input
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="pill-btn bg-terracotta px-6 py-2.5 text-sm font-bold text-white hover:bg-terracotta-dark disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Workspace Settings"}
        </button>
      </form>
    </div>
  );
}
