import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, useAuthT } from "@/lib/auth";
import { mapActivationResult, type ActivationErrorKey } from "@/lib/auth-core";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/activate")({
  head: () => ({ meta: [{ title: "Activate Omax — Omar's Dev Dictionary" }, { name: "description", content: "Enter your activation code to unlock Omax." }, { property: "og:title", content: "Activate Omax — Omar's Dev Dictionary" }, { property: "og:description", content: "Enter your activation code to unlock Omax." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ActivatePage,
});

function ActivatePage() {
  const t = useAuthT(); const { lang } = useStore();
  const { session, ready, access, refresh, signOut } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState(""); const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ActivationErrorKey | null>(null); const [done, setDone] = useState<{ date: string; extended: boolean } | null>(null);
  useEffect(() => { if (ready && !session) navigate({ to: "/auth" }); }, [ready, session, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setDone(null);
    if (!code.trim()) { setError("codeEmpty"); return; }
    setBusy(true); setError(null);
    try {
      const { data, error: err } = await supabase.functions.invoke("omax-activate", { body: { code: code.trim() } });
      let body: unknown = data;
      if (err) { const ctx = (err as { context?: Response }).context; body = ctx && typeof ctx.json === "function" ? await ctx.json().catch(() => null) : null; if (!body) { setError("network"); return; } }
      const r = mapActivationResult(body);
      if (!r.ok) { setError(r.error); return; }
      setDone({ date: r.expiresAt ? new Date(r.expiresAt).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", { dateStyle: "long" }) : "—", extended: r.extended });
      setCode("");
      await refresh();
      navigate({ to: "/" });
    } catch { setError("network"); } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="rounded-2xl border bg-card p-6 shadow-soft sm:p-8">
        <h1 className="font-display text-2xl font-semibold">{access === "expired" ? t("expired") : t("activateTitle")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{access === "expired" ? t("expiredSub") : t("activateSub")}</p>
        {session?.user.email && <p className="mt-3 text-xs text-muted-foreground">{t("signedInAs", { email: session.user.email })}</p>}
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <div><label htmlFor="act-code" className="mb-1.5 block text-sm font-medium">{t("code")}</label>
            <input id="act-code" dir="ltr" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="h-11 w-full rounded-xl border bg-background px-4 font-mono text-sm tracking-wider outline-none focus:ring-2 focus:ring-ring" /></div>
          {error && <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{t(error)}</p>}
          {done && <p role="status" className="rounded-xl border bg-muted px-3 py-2 text-sm">{t(done.extended ? "extendedMsg" : "activated", { date: done.date })}</p>}
          <button type="submit" disabled={busy} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? t("activating") : t("activate")}</button>
        </form>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          {access === "active" ? <Link to="/omax" className="font-medium text-primary hover:underline">{t("goOmax")}</Link> : <span />}
          <button type="button" onClick={() => void signOut()} className="text-muted-foreground hover:text-foreground">{t("signOut")}</button>
        </div>
      </div>
    </div>
  );
}
