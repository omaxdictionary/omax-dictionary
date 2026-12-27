import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useAuth, useAuthT } from "@/lib/auth";

/** UI gate for Omax. Display only — real entitlement is enforced by the server. */
export function OmaxAccessGate({ children }: { children: ReactNode }) {
  const t = useAuthT();
  const { ready, access, claimHere, signOut } = useAuth();
  if (access === "active") return <>{children}</>;
  const card = (title: string, sub: string, action: ReactNode) => (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 text-center shadow-soft sm:p-8">
        <h1 className="font-display text-xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{sub}</p>
        <div className="mt-6 flex flex-col items-center gap-3">{action}<Link to="/" className="text-sm text-muted-foreground hover:text-foreground">←</Link></div>
      </div>
    </div>
  );
  const btn = "inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90";
  if (!ready || access === "loading") return <div role="status" className="flex min-h-screen items-center justify-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t("checking")}</div>;
  if (access === "signedOut") return card(t("needSignIn"), t("needSignInSub"), <Link to="/auth" className={btn}>{t("signIn")}</Link>);
  if (access === "replaced") return card(t("replaced"), t("replacedSub"), <><button onClick={() => void claimHere()} className={btn}>{t("useHere")}</button><button onClick={() => void signOut()} className="text-sm text-muted-foreground">{t("signOut")}</button></>);
  return card(access === "expired" ? t("expired") : t("needActivation"), access === "expired" ? t("expiredSub") : t("needActivationSub"), <Link to="/activate" className={btn}>{t("activate")}</Link>);
}
