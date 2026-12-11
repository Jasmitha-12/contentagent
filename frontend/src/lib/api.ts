import type {
  ActivePersonaResponse,
  AnalyticsEntry,
  AnalyticsOverview,
  CreatorProfile,
  CSVCommitResponse,
  CSVPreviewResponse,
  IntegrationStatus,
  MeResponse,
  PersonaPayload,
  PersonaVersion,
  TokenResponse,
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

async function request<T>(
  path: string,
  options: RequestInit = {},
  requireAuth = true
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

  me: () => request<MeResponse>("/me"),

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
};
