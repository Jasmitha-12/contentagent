import type {
  ActivePersonaResponse,
  AnalyticsEntry,
  AnalyticsOverview,
  CreatorProfile,
  CSVCommitResponse,
  CSVPreviewResponse,
  IntegrationStatus,
  InterviewCompleteResponse,
  InterviewConfigResponse,
  InterviewSessionDetail,
  InterviewTurn,
  MeResponse,
  PersonaPayload,
  PersonaVersion,
  TokenResponse,
  TypedCreatorDetails,
  Workspace,
} from "@/types/api";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const ACCESS_TOKEN_KEY = "cios_access_token";
const REFRESH_TOKEN_KEY = "cios_refresh_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setStoredTokens(access: string, refresh: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_TOKEN_KEY, access);
  localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
}

export function clearStoredTokens(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let inFlightRefresh: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (inFlightRefresh) {
    return inFlightRefresh;
  }
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) {
    return null;
  }

  inFlightRefresh = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!res.ok) {
        clearStoredTokens();
        return null;
      }
      const data = (await res.json()) as TokenResponse;
      setStoredTokens(data.access_token, data.refresh_token);
      return data.access_token;
    } catch {
      clearStoredTokens();
      return null;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  requireAuth = true,
  hasRetried = false
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (requireAuth) {
    const token = getStoredToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (
    res.status === 401 &&
    requireAuth &&
    !hasRetried &&
    !path.startsWith("/auth/")
  ) {
    const freshToken = await refreshAccessToken();
    if (freshToken) {
      return request<T>(path, options, requireAuth, true);
    }
  }

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (typeof errBody.detail === "string") {
        detail = errBody.detail;
      } else if (Array.isArray(errBody.detail)) {
        detail = errBody.detail.map((d: { msg?: string }) => d.msg).join(", ");
      }
    } catch {
      // ignore json parse error
    }
    throw new ApiError(res.status, detail);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export const api = {
  // Auth
  register: (body: {
    full_name: string;
    email: string;
    password: string;
    workspace_name?: string;
    creator_type?: string;
    country?: string;
    preferred_language?: string;
  }) =>
    request<TokenResponse>(
      "/auth/register",
      { method: "POST", body: JSON.stringify(body) },
      false
    ),

  login: (body: { email: string; password: string }) =>
    request<TokenResponse>(
      "/auth/login",
      { method: "POST", body: JSON.stringify(body) },
      false
    ),

  firebaseLogin: (body: {
    id_token: string;
    full_name?: string;
    workspace_name?: string;
    country?: string;
    preferred_language?: string;
  }) =>
    request<TokenResponse>(
      "/auth/firebase",
      { method: "POST", body: JSON.stringify(body) },
      false
    ),

  me: () => request<MeResponse>("/me"),

  logout: (refreshToken?: string | null) =>
    request<{ status: string; user_id: string; revoked_count?: number }>(
      "/auth/logout",
      {
        method: "POST",
        body: JSON.stringify(refreshToken ? { refresh_token: refreshToken } : {}),
      }
    ),

  updateWorkspace: (body: {
    name?: string;
    default_currency?: string;
    timezone?: string;
  }) =>
    request<Workspace>("/workspace", {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  // Onboarding
  getOnboarding: () => request<CreatorProfile>("/onboarding"),
  updateOnboarding: (body: Partial<CreatorProfile>) =>
    request<CreatorProfile>("/onboarding", {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  // Integrations & Analytics
  getIntegrations: () => request<IntegrationStatus[]>("/integrations"),
  verifyInstagramHandle: (handle: string) =>
    request<{
      handle: string;
      valid_format: boolean;
      verified: boolean;
      status: "verified_public" | "not_found" | "invalid_format" | "rate_limited" | "network_unavailable";
      profile_url: string | null;
      display_name?: string | null;
      message: string;
    }>(`/integrations/instagram/verify-handle?handle=${encodeURIComponent(handle)}`),
  verifyYouTubeHandle: (handle: string) =>
    request<{
      handle: string;
      valid_format: boolean;
      verified: boolean;
      status: "verified_public" | "not_found" | "invalid_format" | "rate_limited" | "network_unavailable";
      profile_url: string | null;
      display_name?: string | null;
      message: string;
    }>(`/integrations/youtube/verify-handle?handle=${encodeURIComponent(handle)}`),
  getAnalyticsOverview: (includeDemo?: boolean) => {
    const qs = includeDemo === undefined ? "" : `?include_demo=${includeDemo}`;
    return request<AnalyticsOverview>(`/analytics/overview${qs}`);
  },
  getAnalyticsContent: (includeDemo?: boolean) => {
    const qs = includeDemo === undefined ? "" : `?include_demo=${includeDemo}`;
    return request<AnalyticsEntry[]>(`/analytics/content${qs}`);
  },
  createManualAnalytics: (body: Record<string, unknown>) =>
    request<AnalyticsEntry>("/analytics/manual", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  deleteAnalyticsEntry: (entryId: string) =>
    request<{ status: string }>(`/analytics/entries/${entryId}`, {
      method: "DELETE",
    }),
  toggleDemoMode: (enabled: boolean) =>
    request<{ demo_mode_enabled: boolean; synthetic_records_count: number; notice: string }>(
      "/analytics/demo-mode",
      { method: "POST", body: JSON.stringify({ enabled }) }
    ),
  previewCsv: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<CSVPreviewResponse>("/analytics/import/preview", {
      method: "POST",
      body: form,
    });
  },
  commitCsv: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<CSVCommitResponse>("/analytics/import/commit", {
      method: "POST",
      body: form,
    });
  },
  csvTemplateUrl: () => `${API_BASE}/analytics/template`,

  // Persona
  getPersona: () => request<ActivePersonaResponse>("/persona"),
  generatePersona: (body: { notes?: string; include_demo_analytics?: boolean }) =>
    request<ActivePersonaResponse>("/persona/generate", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updatePersona: (body: { persona_data: PersonaPayload; notes?: string }) =>
    request<ActivePersonaResponse>("/persona", {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  listPersonaVersions: () => request<PersonaVersion[]>("/persona/versions"),
  activatePersonaVersion: (versionId: string) =>
    request<ActivePersonaResponse>(`/persona/versions/${versionId}/activate`, {
      method: "POST",
    }),

  // Voice Interviews (Milestone 2 — Gemini Live)
  getInterviewConfig: () => request<InterviewConfigResponse>("/interviews/config"),

  createInterview: (typed_details?: TypedCreatorDetails) =>
    request<InterviewSessionDetail>("/interviews", {
      method: "POST",
      body: JSON.stringify(typed_details ? { typed_details } : {}),
    }),

  getInterview: (sessionId: string) =>
    request<InterviewSessionDetail>(`/interviews/${sessionId}`),

  updateInterviewDetails: (sessionId: string, typed_details: TypedCreatorDetails) =>
    request<InterviewSessionDetail>(`/interviews/${sessionId}/details`, {
      method: "PATCH",
      body: JSON.stringify({ typed_details }),
    }),

  addInterviewTurn: (
    sessionId: string,
    payload: { role: "user" | "assistant"; content: string; modality?: "audio" | "text" }
  ) =>
    request<InterviewTurn>(`/interviews/${sessionId}/turns`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  completeInterview: (
    sessionId: string,
    payload: { typed_details?: TypedCreatorDetails; generate_persona?: boolean; notes?: string }
  ) =>
    request<InterviewCompleteResponse>(`/interviews/${sessionId}/complete`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  interviewWebSocketUrl: (sessionId: string) => {
    const token = getStoredToken() || "";
    const wsBase = API_BASE.replace(/^http/i, "ws");
    return `${wsBase}/interviews/${sessionId}/live?token=${encodeURIComponent(token)}`;
  },
};
