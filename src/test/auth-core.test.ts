import { describe, expect, it } from "vitest";
import { deriveAccess, jwtSessionId, mapActivationResult, mapAuthError, shouldClaim, validateAuthForm } from "@/lib/auth-core";
import { authDicts } from "@/lib/auth-i18n";

describe("auth form", () => {
  it("rejects bad email, short password and mismatch", () => {
    expect(validateAuthForm("signin", "nope", "x")).toBe("invalidEmail");
    expect(validateAuthForm("signup", "a@b.co", "1234567", "1234567")).toBe("passwordShort");
    expect(validateAuthForm("signup", "a@b.co", "12345678", "12345679")).toBe("passwordMismatch");
    expect(validateAuthForm("signup", "a@b.co", "12345678", "12345678")).toBeNull();
  });
  it("maps Supabase errors", () => {
    expect(mapAuthError({ message: "User already registered" })).toBe("emailTaken");
    expect(mapAuthError({ message: "Invalid login credentials" })).toBe("invalidCredentials");
    expect(mapAuthError({ message: "Failed to fetch" })).toBe("network");
  });
  it("has every key in both languages", () => {
    expect(Object.keys(authDicts.ar).sort()).toEqual(Object.keys(authDicts.en).sort());
  });
});
describe("activation", () => {
  it("maps server results", () => {
    expect(mapActivationResult({ success: true, expires_at: "2027-01-01T00:00:00Z", extended: false })).toEqual({ ok: true, expiresAt: "2027-01-01T00:00:00Z", extended: false });
    expect(mapActivationResult({ success: false, error: "invalid_or_used_code" })).toEqual({ ok: false, error: "usedCode" });
    expect(mapActivationResult({ success: false, error: "invalid_code" })).toEqual({ ok: false, error: "invalidCode" });
  });
});
describe("access and session", () => {
  const now = Date.parse("2026-11-18T00:00:00Z");
  it("derives states from server data", () => {
    expect(deriveAccess({ signedIn: false, activeSession: null, subscription: null, hadSubscription: false })).toBe("signedOut");
    expect(deriveAccess({ signedIn: true, activeSession: null, subscription: null, hadSubscription: false, now })).toBe("unavailable");
    expect(deriveAccess({ signedIn: true, activeSession: false, subscription: null, hadSubscription: false, now })).toBe("replaced");
    expect(deriveAccess({ signedIn: true, activeSession: true, subscription: null, hadSubscription: false, now })).toBe("activationRequired");
    expect(deriveAccess({ signedIn: true, activeSession: true, subscription: { status: "active", expires_at: "2026-01-01T00:00:00Z" }, hadSubscription: true, now })).toBe("expired");
    expect(deriveAccess({ signedIn: true, activeSession: true, subscription: { status: "active", expires_at: "2027-01-01T00:00:00Z" }, hadSubscription: true, now })).toBe("active");
  });
  it("claims once per login session", () => {
    const tok = `x.${btoa(JSON.stringify({ session_id: "s1" }))}.y`;
    expect(jwtSessionId(tok)).toBe("s1");
    expect(shouldClaim("s1", null)).toBe(true);
    expect(shouldClaim("s1", "s1")).toBe(false);
  });
});
