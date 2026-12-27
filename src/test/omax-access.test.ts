import { describe, expect, it } from "vitest";
import { getOmaxBearerToken, hasOmaxEntitlement } from "@/lib/omax-access";

describe("Omax server entitlement", () => {
  const now = Date.parse("2026-11-19T00:00:00.000Z");
  const current = [{ status: "active", expires_at: "2026-12-01T00:00:00.000Z" }];

  it("requires the server-verified active device session", () => {
    expect(hasOmaxEntitlement(false, current, now)).toBe(false);
    expect(hasOmaxEntitlement(null, current, now)).toBe(false);
    expect(hasOmaxEntitlement(true, current, now)).toBe(true);
  });

  it("rejects missing, inactive, expired, and invalid subscriptions", () => {
    expect(hasOmaxEntitlement(true, [], now)).toBe(false);
    expect(hasOmaxEntitlement(true, [{ status: "cancelled", expires_at: "2026-12-01T00:00:00.000Z" }], now)).toBe(false);
    expect(hasOmaxEntitlement(true, [{ status: "active", expires_at: "2026-11-18T23:59:59.000Z" }], now)).toBe(false);
    expect(hasOmaxEntitlement(true, [{ status: "active", expires_at: "not-a-date" }], now)).toBe(false);
  });

  it("does not let a future subscription bypass a replaced device session", () => {
    expect(hasOmaxEntitlement(false, current, now)).toBe(false);
  });
});

describe("Omax bearer authentication header", () => {
  it("accepts a bounded JWT-shaped bearer token case-insensitively", () => {
    expect(getOmaxBearerToken("Bearer header.payload.signature")).toBe("header.payload.signature");
    expect(getOmaxBearerToken("bearer header.payload.signature")).toBe("header.payload.signature");
  });

  it("rejects missing, malformed, empty, and oversized tokens", () => {
    expect(getOmaxBearerToken(null)).toBeNull();
    expect(getOmaxBearerToken("Basic abc.def.ghi")).toBeNull();
    expect(getOmaxBearerToken("Bearer ")).toBeNull();
    expect(getOmaxBearerToken("Bearer not-a-jwt")).toBeNull();
    expect(getOmaxBearerToken(`Bearer ${"x".repeat(8_193)}.a.b`)).toBeNull();
  });
});
