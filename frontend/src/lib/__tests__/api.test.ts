import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  API_BASE,
  ApiError,
  api,
  clearStoredTokens,
  getStoredRefreshToken,
  getStoredToken,
  setStoredTokens,
} from "../api";

function installMockLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };
  Object.defineProperty(globalThis, "window", {
    value: { localStorage: mockStorage },
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, "localStorage", {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
  return store;
}

describe("Frontend API client", () => {
  beforeEach(() => {
    installMockLocalStorage();
    clearStoredTokens();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("builds CSV template download URL under API_BASE", () => {
    expect(api.csvTemplateUrl()).toBe(`${API_BASE}/analytics/template`);
  });

  it("preserves HTTP status on ApiError", () => {
    const err = new ApiError(401, "Unauthorized");
    expect(err.status).toBe(401);
    expect(err.message).toBe("Unauthorized");
  });

  it("automatically refreshes expired access token on 401 and retries original request", async () => {
    setStoredTokens("expired-access", "valid-refresh-1");

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const headers = new Headers(init?.headers);
      if (url.endsWith("/me") && headers.get("Authorization") === "Bearer expired-access") {
        return new Response(JSON.stringify({ detail: "Token expired" }), { status: 401 });
      }
      if (url.endsWith("/auth/refresh")) {
        return new Response(
          JSON.stringify({
            access_token: "fresh-access-2",
            refresh_token: "rotated-refresh-2",
            token_type: "bearer",
            user: { id: "u1", email: "a@b.com", full_name: "A", is_active: true, created_at: "" },
            workspace: {
              id: "w1",
              name: "Studio",
              slug: "studio",
              default_currency: "INR",
              timezone: "Asia/Kolkata",
              demo_mode_enabled: false,
              created_at: "",
            },
          }),
          { status: 200 }
        );
      }
      if (url.endsWith("/me") && headers.get("Authorization") === "Bearer fresh-access-2") {
        return new Response(
          JSON.stringify({
            user: { id: "u1", email: "a@b.com", full_name: "A", is_active: true, created_at: "" },
            workspace: {
              id: "w1",
              name: "Studio",
              slug: "studio",
              default_currency: "INR",
              timezone: "Asia/Kolkata",
              demo_mode_enabled: false,
              created_at: "",
            },
            role: "owner",
          }),
          { status: 200 }
        );
      }
      return new Response("unexpected", { status: 500 });
    });

    vi.stubGlobal("fetch", fetchMock);

    const me = await api.me();
    expect(me.user.id).toBe("u1");
    expect(getStoredToken()).toBe("fresh-access-2");
    expect(getStoredRefreshToken()).toBe("rotated-refresh-2");
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("prevents infinite refresh loops when refresh fails and clears stored tokens", async () => {
    setStoredTokens("expired-access", "revoked-refresh");

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/auth/refresh")) {
        return new Response(JSON.stringify({ detail: "Refresh token revoked" }), { status: 401 });
      }
      return new Response(JSON.stringify({ detail: "Unauthorized" }), { status: 401 });
    });

    vi.stubGlobal("fetch", fetchMock);

    await expect(api.me()).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(2); // 1 original + 1 refresh, no loop
    expect(getStoredToken()).toBeNull();
    expect(getStoredRefreshToken()).toBeNull();
  });

  it("sends refresh token to backend on logout", async () => {
    setStoredTokens("active-access", "active-refresh");
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe(`${API_BASE}/auth/logout`);
      expect(init?.method).toBe("POST");
      expect(init?.body).toBe(JSON.stringify({ refresh_token: "active-refresh" }));
      return new Response(
        JSON.stringify({ status: "logged_out", user_id: "u1", revoked_count: 1 }),
        { status: 200 }
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const res = await api.logout("active-refresh");
    expect(res.status).toBe("logged_out");
    expect(res.revoked_count).toBe(1);
  });
});
