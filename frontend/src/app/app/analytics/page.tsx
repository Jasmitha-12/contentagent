"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, Download, FlaskConical, Info, Plus, Trash2, Upload } from "lucide-react";
import { AnimatedCamera, AnimatedHeadphones } from "@/components/studio/LivingCreatorElements";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type {
  AnalyticsEntry,
  AnalyticsOverview,
  CSVPreviewResponse,
  IntegrationStatus,
} from "@/types/api";

export default function InstagramAnalyticsPage() {
  const { workspace, refreshMe } = useAuth();
  const [integrations, setIntegrations] = useState<IntegrationStatus[]>([]);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [entries, setEntries] = useState<AnalyticsEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<CSVPreviewResponse | null>(null);
  const [uploading, setUploading] = useState(false);

  const [postTitle, setPostTitle] = useState("");
  const [contentType, setContentType] = useState<
    "reel" | "carousel" | "post" | "story" | "video"
  >("reel");
  const [followers, setFollowers] = useState("");
  const [views, setViews] = useState("");
  const [reach, setReach] = useState("");
  const [likes, setLikes] = useState("");
  const [comments, setComments] = useState("");
  const [shares, setShares] = useState("");
  const [saves, setSaves] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ints, ov, list] = await Promise.all([
        api.getIntegrations(),
        api.getAnalyticsOverview(),
        api.getAnalyticsContent(),
      ]);
      setIntegrations(ints);
      setOverview(ov);
      setEntries(list);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData, workspace?.demo_mode_enabled]);

  const handleToggleDemo = async () => {
    setError(null);
    setNotice(null);
    try {
      const res = await api.toggleDemoMode(!workspace?.demo_mode_enabled);
      await refreshMe();
      setNotice(res.notice);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to toggle Demo Mode.");
    }
  };

  const handlePreviewCsv = async (file: File) => {
    setCsvFile(file);
    setError(null);
    setNotice(null);
    setUploading(true);
    try {
      const preview = await api.previewCsv(file);
      setCsvPreview(preview);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to preview CSV.");
    } finally {
      setUploading(false);
    }
  };

  const handleCommitCsv = async () => {
    if (!csvFile) return;
    setUploading(true);
    setError(null);
    try {
      const res = await api.commitCsv(csvFile);
      setNotice(
        `Imported ${res.imported_count} valid rows (${res.skipped_count} invalid rows skipped).`
      );
      setCsvPreview(null);
      setCsvFile(null);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "CSV commit failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const toInt = (val: string) => (val.trim() === "" ? null : Number(val));
    try {
      await api.createManualAnalytics({
        post_title: postTitle,
        content_type: contentType,
        follower_count_at_observation: toInt(followers),
        views: toInt(views),
        reach: toInt(reach),
        likes: toInt(likes),
        comments: toInt(comments),
        shares: toInt(shares),
        saves: toInt(saves),
      });
      setPostTitle("");
      setViews("");
      setReach("");
      setLikes("");
      setComments("");
      setShares("");
      setSaves("");
      setNotice("Manual analytics record saved.");
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save manual entry.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteAnalyticsEntry(id);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to delete entry.");
    }
  };

  const ig = integrations[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AnimatedCamera className="hidden h-20 w-24 sm:block" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-denim">
              Measured Performance
            </p>
            <h1 className="sticker-title mt-0.5 font-display text-2xl uppercase sm:text-3xl">
              INSTAGRAM ANALYTICS
            </h1>
            <p className="mt-1 text-sm text-ink-soft">
              Import CSV exports, enter post observations manually, or explore
              isolated Synthetic Demo Mode.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href={api.csvTemplateUrl()}
            download="instagram_analytics_template.csv"
            className="pill-btn inline-flex items-center gap-1.5 bg-paper-card px-4 py-2 text-xs font-bold text-ink hover:bg-ochre/40"
          >
            <Download className="h-4 w-4 text-denim" />
            Download CSV Template
          </a>
          <button
            type="button"
            onClick={() => void handleToggleDemo()}
            className={`pill-btn inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold ${
              workspace?.demo_mode_enabled
                ? "bg-crimson text-white"
                : "bg-ochre text-ink"
            }`}
          >
            <FlaskConical className="h-4 w-4" />
            {workspace?.demo_mode_enabled
              ? "Disable Synthetic Demo Mode"
              : "Enable Synthetic Demo Mode"}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border-2 border-crimson bg-crimson/10 px-4 py-3 text-sm font-medium text-crimson"
        >
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border-2 border-eucalyptus-dark bg-eucalyptus/15 px-4 py-3 text-sm font-medium text-eucalyptus-dark">
          {notice}
        </div>
      )}

      {ig && (
        <div className="studio-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-sm font-extrabold text-ink">
                  {ig.display_name}
                </h2>
                <span className="rounded-full border border-ink/25 bg-paper-light px-2.5 py-0.5 text-[10px] font-bold uppercase text-ink-muted">
                  {ig.status}
                </span>
              </div>
              <p className="mt-1 max-w-2xl text-xs text-ink-soft">{ig.description}</p>
            </div>
            <button
              type="button"
              disabled={!ig.enabled}
              className="rounded-full border-2 border-ink/20 bg-paper-light px-4 py-2 text-xs font-bold text-ink-muted disabled:cursor-not-allowed"
            >
              {ig.enabled ? "Connect Instagram OAuth" : "Meta OAuth Disabled by Default"}
            </button>
          </div>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Recorded Posts",
            val: String(overview?.total_posts ?? 0),
            sub: overview?.is_demo_mode ? "Synthetic Demo Dataset" : "Workspace Real Data",
            accent: "text-ink",
          },
          {
            label: "Latest Followers",
            val:
              overview?.latest_follower_count != null
                ? overview.latest_follower_count.toLocaleString()
                : "—",
            sub: overview?.latest_follower_count != null ? "Observed snapshot" : "Unavailable",
            accent: "text-terracotta",
          },
          {
            label: "Avg ER (Reach)",
            val:
              overview?.avg_engagement_rate_by_reach != null
                ? `${overview.avg_engagement_rate_by_reach}%`
                : "—",
            sub: "Interactions / reach",
            accent: "text-denim",
          },
          {
            label: "Avg ER (Followers)",
            val:
              overview?.avg_engagement_rate_by_followers != null
                ? `${overview.avg_engagement_rate_by_followers}%`
                : "—",
            sub: "Interactions / followers",
            accent: "text-eucalyptus-dark",
          },
        ].map((kpi) => (
          <div key={kpi.label} className="studio-card p-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              {kpi.label}
            </div>
            <div className={`mt-1.5 font-display text-3xl ${kpi.accent}`}>
              {kpi.val}
            </div>
            <div className="mt-1 text-xs text-ink-muted">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {overview && (
        <div className="rounded-2xl border-2 border-denim/30 bg-denim/10 p-4 text-xs text-ink">
          <div className="flex items-center gap-1.5 font-bold text-denim-dark">
            <Info className="h-4 w-4" />
            Documented Engagement Rate Formulas
          </div>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-ink-soft">
            <li>
              <strong className="text-ink">By Reach:</strong> {overview.formulas.by_reach}
            </li>
            <li>
              <strong className="text-ink">By Followers:</strong>{" "}
              {overview.formulas.by_followers}
            </li>
            <li>
              <strong className="text-ink">Missing Data Policy:</strong>{" "}
              {overview.formulas.missing_data_policy}
            </li>
          </ul>
        </div>
      )}

      {/* CSV Upload + Manual Entry */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="studio-card p-6">
          <h2 className="flex items-center gap-2 font-heading text-base font-extrabold text-ink">
            <Upload className="h-4 w-4 text-terracotta" />
            CSV Analytics Upload &amp; Validation
          </h2>
          <p className="mt-1 text-xs text-ink-soft">
            Upload a UTF-8 CSV file to validate every row before persisting to PostgreSQL.
          </p>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handlePreviewCsv(f);
            }}
            className="mt-4 block w-full text-xs text-ink-muted file:mr-3 file:rounded-full file:border-2 file:border-ink file:bg-ochre file:px-4 file:py-2 file:text-xs file:font-bold file:text-ink hover:file:bg-terracotta hover:file:text-white"
          />

          {csvPreview && (
            <div className="mt-4 space-y-3 rounded-xl border-2 border-ink/15 bg-paper-light p-4 text-xs">
              <div className="flex items-center justify-between font-bold text-ink">
                <span>
                  Valid: {csvPreview.valid_rows_count} / {csvPreview.total_rows} rows
                </span>
                {csvPreview.invalid_rows_count > 0 && (
                  <span className="inline-flex items-center gap-1 text-terracotta">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {csvPreview.invalid_rows_count} invalid
                  </span>
                )}
              </div>

              {csvPreview.errors.length > 0 && (
                <ul className="max-h-28 space-y-1 overflow-y-auto rounded-lg bg-crimson/10 p-2.5 text-crimson">
                  {csvPreview.errors.map((err, i) => (
                    <li key={i}>
                      Row {err.row_number} ({err.field}): {err.message}
                    </li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                disabled={uploading || csvPreview.valid_rows_count === 0}
                onClick={() => void handleCommitCsv()}
                className="pill-btn w-full bg-terracotta py-2.5 text-xs font-bold text-white disabled:opacity-50"
              >
                {uploading ? "Importing..." : `Import ${csvPreview.valid_rows_count} Valid Rows`}
              </button>
            </div>
          )}
        </div>

        <form onSubmit={handleManualSubmit} className="studio-card p-6">
          <h2 className="flex items-center gap-2 font-heading text-base font-extrabold text-ink">
            <Plus className="h-4 w-4 text-terracotta" />
            Manual Post Analytics Entry
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-ink">Post Title</label>
              <input
                required
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="e.g., Studio lighting breakdown"
                className="studio-input mt-1 w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink">Format</label>
              <select
                value={contentType}
                onChange={(e) =>
                  setContentType(
                    e.target.value as "reel" | "carousel" | "post" | "story" | "video"
                  )
                }
                className="studio-input mt-1 w-full px-3 py-2 text-sm"
              >
                <option value="reel">Reel</option>
                <option value="carousel">Carousel</option>
                <option value="post">Post</option>
                <option value="story">Story</option>
                <option value="video">Video</option>
              </select>
            </div>
            {[
              ["Followers", followers, setFollowers],
              ["Views", views, setViews],
              ["Reach", reach, setReach],
              ["Likes", likes, setLikes],
              ["Comments", comments, setComments],
              ["Shares", shares, setShares],
              ["Saves", saves, setSaves],
            ].map(([label, val, setter]) => (
              <div key={label as string}>
                <label className="block text-xs font-bold text-ink">
                  {label as string}
                </label>
                <input
                  type="number"
                  min={0}
                  value={val as string}
                  onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                  className="studio-input mt-1 w-full px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>
          <button
            type="submit"
            className="pill-btn mt-4 w-full bg-terracotta py-2.5 text-xs font-bold text-white hover:bg-terracotta-dark"
          >
            Save Manual Analytics Record
          </button>
        </form>
      </div>

      {/* Format Breakdown Chart */}
      {overview && overview.format_breakdown.length > 0 && (
        <div className="studio-card p-6">
          <h2 className="font-heading text-base font-extrabold text-ink">
            Average Engagement Rate by Format (%)
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview.format_breakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#D4CBB6" />
                <XAxis dataKey="content_type" stroke="#161618" />
                <YAxis stroke="#161618" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFDF9",
                    border: "1.5px solid #161618",
                    borderRadius: "12px",
                    color: "#161618",
                  }}
                />
                <Bar
                  dataKey="avg_engagement_rate_by_reach"
                  name="Avg ER by Reach (%)"
                  fill="#4A80A4"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recorded Posts Table */}
      <div className="studio-card p-6">
        <h2 className="font-heading text-base font-extrabold text-ink">Recorded Posts</h2>
        {loading ? (
          <p className="mt-4 text-sm text-ink-muted">Loading posts...</p>
        ) : entries.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-2 py-6 text-center">
            <AnimatedHeadphones className="h-24 w-28" />
            <p className="text-sm text-ink-soft">
              No posts yet. Your posting era starts here — import a CSV, log a
              post manually, or enable Synthetic Demo Mode.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b-2 border-ink/15 text-ink-muted">
                <tr>
                  <th className="pb-2.5 font-bold">Post Title</th>
                  <th className="pb-2.5 font-bold">Format</th>
                  <th className="pb-2.5 font-bold">Source</th>
                  <th className="pb-2.5 font-bold">Reach</th>
                  <th className="pb-2.5 font-bold">Likes</th>
                  <th className="pb-2.5 font-bold">ER (Reach)</th>
                  <th className="pb-2.5 font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-3 font-semibold text-ink">{entry.post_title}</td>
                    <td className="py-3 capitalize text-ink-soft">{entry.content_type}</td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          entry.is_demo
                            ? "bg-ochre text-ink"
                            : "bg-eucalyptus/25 text-eucalyptus-dark"
                        }`}
                      >
                        {entry.source_type}
                      </span>
                    </td>
                    <td className="py-3 text-ink">
                      {entry.reach != null ? entry.reach.toLocaleString() : "—"}
                    </td>
                    <td className="py-3 text-ink">
                      {entry.likes != null ? entry.likes.toLocaleString() : "—"}
                    </td>
                    <td className="py-3 font-bold text-denim">
                      {entry.engagement_rate_by_reach != null
                        ? `${entry.engagement_rate_by_reach}%`
                        : "—"}
                    </td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => void handleDelete(entry.id)}
                        className="text-ink-muted hover:text-crimson"
                        aria-label="Delete record"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
