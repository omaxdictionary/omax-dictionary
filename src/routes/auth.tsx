import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, useAuthT } from "@/lib/auth";
import { mapAuthError, validateAuthForm, type AuthErrorKey } from "@/lib/auth-core";
import { AuthMedia } from "@/components/AuthMedia";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup";
export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: Mode } => (s["mode"] === "signup" || s["mode"] === "signin" ? { mode: s["mode"] } : {}),
  head: () => ({ meta: [{ title: "Sign in — Omar's Dev Dictionary" }, { name: "description", content: "Sign in or create your Omax account." }, { property: "og:title", content: "Sign in — Omar's Dev Dictionary" }, { property: "og:description", content: "Sign in or create your Omax account." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AuthPage,
});

export function AuthPage() {
  const t = useAuthT();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { session, access } = useAuth();
  const [mode, setMode] = useState<Mode>(search.mode ?? "signin");
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false); const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AuthErrorKey | null>(null); const [notice, setNotice] = useState(false);

  useEffect(() => {
    if (!session || access === "loading") return;
    navigate({ to: access === "activationRequired" || access === "expired" ? "/activate" : "/" });
  }, [session, access, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setNotice(false);
    const v = validateAuthForm(mode, email, password, confirm);
    setError(v); if (v) return;
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: `${window.location.origin}/auth` } });
        if (err) setError(mapAuthError(err));
        else if (data.user && (data.user.identities?.length ?? 1) === 0) setError("emailTaken");
        else if (!data.session) { setNotice(true); setMode("signin"); setPassword(""); setConfirm(""); }
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (err) setError(mapAuthError(err));
      }
    } catch { setError("network"); } finally { setBusy(false); }
  };

  const input = "h-11 w-full rounded-xl border bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-ring";
  return (
    <div className="mx-auto grid max-w-5xl gap-8 py-4 md:grid-cols-2 md:items-center">
      <div className="order-2 md:order-1"><AuthMedia caption={t("videoFallback")} showcase={mode === "signup" ? "full" : "none"} /></div>
      <div className="order-1 rounded-2xl border bg-card p-6 shadow-soft md:order-2 sm:p-8">
        <h1 className="font-display text-2xl font-semibold">{t("authTitle")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("authSub")}</p>
        <div role="tablist" className="mt-6 inline-flex rounded-full border bg-muted p-1 gap-1">
          {(["signin", "signup"] as Mode[]).map((m) => (
            <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => { setMode(m); setError(null); }}
              className={cn("rounded-full px-4 h-8 text-sm transition", mode === m ? "bg-card shadow-soft font-medium" : "text-muted-foreground hover:text-foreground")}>{t(m === "signin" ? "signIn" : "signUp")}</button>
          ))}
        </div>
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <div><label htmlFor="auth-email" className="mb-1.5 block text-sm font-medium">{t("email")}</label>
            <input id="auth-email" type="email" dir="ltr" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} aria-invalid={error === "invalidEmail"} /></div>
          <div><label htmlFor="auth-password" className="mb-1.5 block text-sm font-medium">{t("password")}</label>
            <div className="relative">
              <input id="auth-password" type={show ? "text" : "password"} dir="ltr" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={cn(input, "pe-12")} />
              <button type="button" onClick={() => setShow((x) => !x)} aria-label={t(show ? "hidePassword" : "showPassword")} className="absolute inset-y-0 end-1 my-auto grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:text-foreground">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
            </div></div>
          {mode === "signup" && <div><label htmlFor="auth-confirm" className="mb-1.5 block text-sm font-medium">{t("confirmPassword")}</label>
            <input id="auth-confirm" type={show ? "text" : "password"} dir="ltr" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} /></div>}
          {error && <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{t(error)}</p>}
          {notice && <p role="status" className="rounded-xl border bg-muted px-3 py-2 text-sm">{t("checkEmail")}</p>}
          <button type="submit" disabled={busy} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? t(mode === "signin" ? "signingIn" : "signingUp") : t(mode === "signin" ? "signIn" : "signUp")}
          </button>
        </form>
      </div>
    </div>
  );
}
