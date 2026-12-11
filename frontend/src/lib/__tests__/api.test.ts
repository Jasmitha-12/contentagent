import { describe, expect, it } from "vitest";
import { API_BASE, ApiError, api } from "../api";

describe("Frontend API client", () => {
  it("builds CSV template download URL under API_BASE", () => {
    expect(api.csvTemplateUrl()).toBe(`${API_BASE}/analytics/template`);
  });

  it("preserves HTTP status on ApiError", () => {
    const err = new ApiError(401, "Unauthorized");
    expect(err.status).toBe(401);
    expect(err.message).toBe("Unauthorized");
  });
});
