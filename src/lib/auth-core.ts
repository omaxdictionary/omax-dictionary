// Pure auth/activation helpers (no network). The server decides entitlement; these only map results to UI states.
export type AuthErrorKey = "invalidEmail" | "passwordShort" | "passwordMismatch" | "emailTaken" | "invalidCredentials" | "emailNotConfirmed" | "network" | "rateLimited" | "unknown";
export type ActivationErrorKey = "codeEmpty" | "invalidCode" | "usedCode" | "expiredCode" | "network" | "unknown";
export type AccessState = "loading" | "signedOut" | "replaced" | "activationRequired" | "expired" | "active" | "unavailable";

export const PASSWORD_MIN = 8;
export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

export function validateAuthForm(mode: "signin" | "signup", email: string, password: string, confirm = ""): AuthErrorKey | null {
  if (!isValidEmail(email)) return "invalidEmail";
  if (mode === "signup" && password.length < PASSWORD_MIN) return "passwordShort";
  if (mode === "signin" && !password) return "passwordShort";
  if (mode === "signup" && password !== confirm) return "passwordMismatch";
  return null;
}

export function mapAuthError(err: { message?: string | undefined; code?: string | undefined; status?: number | undefined } | null | undefined): AuthErrorKey {
  if (!err) return "unknown";
  const m = `${err.code ?? ""} ${err.message ?? ""}`.toLowerCase();
  if (m.includes("already") || m.includes("user_exists") || m.includes("email_exists")) return "emailTaken";
  if (m.includes("invalid login") || m.includes("invalid_credentials")) return "invalidCredentials";
  if (m.includes("not confirmed") || m.includes("email_not_confirmed")) return "emailNotConfirmed";
  if (err.status === 429 || m.includes("rate limit")) return "rateLimited";
  if (m.includes("fetch") || m.includes("network") || err.status === 0) return "network";
  return "unknown";
}

export function mapActivationResult(body: unknown): { ok: true; expiresAt: string | null; extended: boolean } | { ok: false; error: ActivationErrorKey } {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  if (b["success"] === true) return { ok: true, expiresAt: typeof b["expires_at"] === "string" ? b["expires_at"] : null, extended: b["extended"] === true };
  const e = String(b["error"] ?? b["code"] ?? "").toLowerCase();
  if (e.includes("used") || e.includes("redeemed")) return { ok: false, error: "usedCode" };
  if (e.includes("expired")) return { ok: false, error: "expiredCode" };
  if (e.includes("invalid") || e.includes("not found")) return { ok: false, error: "invalidCode" };
  return { ok: false, error: "unknown" };
}

export function deriveAccess(input: { signedIn: boolean; activeSession: boolean | null; subscription: { status: string; expires_at: string } | null; hadSubscription: boolean; now?: number }): AccessState {
  if (!input.signedIn) return "signedOut";
  if (input.activeSession === null) return "unavailable";
  if (input.activeSession === false) return "replaced";
  const now = input.now ?? Date.now();
  if (input.subscription && input.subscription.status === "active" && Date.parse(input.subscription.expires_at) > now) return "active";
  return input.hadSubscription ? "expired" : "activationRequired";
}

export function jwtSessionId(token: string | undefined): string | null {
  try {
    const part = token?.split(".")[1];
    if (!part) return null;
    const json = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
    return typeof json.session_id === "string" ? json.session_id : null;
  } catch { return null; }
}

/** Claim only once per auth session (login boundary), never on refresh/refocus or per message. */
export function shouldClaim(sessionId: string | null, claimedId: string | null) {
  return !!sessionId && sessionId !== claimedId;
}
