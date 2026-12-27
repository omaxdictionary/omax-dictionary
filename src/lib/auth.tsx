import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { deriveAccess, jwtSessionId, shouldClaim, type AccessState } from "./auth-core";
import { useStore } from "./store";
import { authT, type AuthKey } from "./auth-i18n";

const CLAIMED_KEY = "omax:claimed-session";
interface Ctx { session: Session | null; ready: boolean; access: AccessState; refresh: () => Promise<void>; claimHere: () => Promise<void>; signOut: () => Promise<void> }
const AuthCtx = createContext<Ctx | null>(null);

async function claim() {
  const label = typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 120) : null;
  const { error } = await supabase.rpc("omax_claim_session", label ? { p_device_label: label } : {});
  if (error) throw error;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [access, setAccess] = useState<AccessState>("loading");

  const evaluate = useCallback(async (s: Session | null) => {
    if (!s) { setAccess("signedOut"); return; }
    setAccess("loading");
    const sid = jwtSessionId(s.access_token);
    try {
      if (shouldClaim(sid, localStorage.getItem(CLAIMED_KEY))) { await claim(); localStorage.setItem(CLAIMED_KEY, sid!); }
    } catch (e) { console.error("claim session failed", e); }
    const [{ data: activeSession, error: sessionError }, { data: subs, error: subscriptionError }] = await Promise.all([
      supabase.rpc("omax_is_active_session"),
      supabase.from("omax_subscriptions").select("status, expires_at").eq("user_id", s.user.id).order("expires_at", { ascending: false }).limit(5),
    ]);
    // Never fail open: a network/RLS/RPC error must keep every protected route locked.
    if (sessionError || subscriptionError || typeof activeSession !== "boolean" || !subs) {
      console.error("Account access verification failed.", { session: !!sessionError, subscription: !!subscriptionError });
      setAccess("unavailable");
      return;
    }
    const current = subs.find((r) => r.status === "active") ?? null;
    setAccess(deriveAccess({ signedIn: true, activeSession, subscription: current, hadSubscription: subs.length > 0 }));
  }, []);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "SIGNED_OUT") { localStorage.removeItem(CLAIMED_KEY); setAccess("signedOut"); }
      else if (event === "SIGNED_IN" || event === "INITIAL_SESSION") setTimeout(() => void evaluate(s), 0);
    });
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    return () => sub.subscription.unsubscribe();
  }, [evaluate]);

  const value = useMemo<Ctx>(() => ({
    session, ready, access,
    refresh: () => evaluate(session),
    claimHere: async () => { await claim(); const sid = jwtSessionId(session?.access_token); if (sid) localStorage.setItem(CLAIMED_KEY, sid); await evaluate(session); },
    signOut: async () => { await supabase.auth.signOut(); },
  }), [session, ready, access, evaluate]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}
export function useAuthT() {
  const { lang } = useStore();
  return (k: AuthKey, v?: Record<string, string>) => authT(lang, k, v);
}
