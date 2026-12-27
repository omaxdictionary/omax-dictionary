import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";

/** Root-level gate: no protected route renders before auth, entitlement and device checks pass. */
export function AppAccessGate({ children }: { children: ReactNode }) {
  const { ready, access, refresh, claimHere, signOut } = useAuth();
  const { lang } = useStore();
  const ar = lang === "ar";
  const button = "inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90";
  const card = (title: string, description: string, action: ReactNode) => (
    <main className="flex min-h-[75vh] items-center justify-center px-4">
      <section className="w-full max-w-md rounded-2xl border bg-card p-6 text-center shadow-soft sm:p-8">
        <h1 className="font-display text-xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
        <div className="mt-6 flex flex-col items-center gap-3">{action}</div>
      </section>
    </main>
  );
  if (!ready || access === "loading") {
    return <div role="status" className="flex min-h-screen items-center justify-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />{ar ? "جارٍ التحقق من الحساب والتفعيل..." : "Checking account and activation..."}</div>;
  }
  if (access === "active") return <>{children}</>;
  if (access === "signedOut") {
    return card(ar ? "سجّل الدخول للمتابعة" : "Sign in to continue", ar ? "يجب تسجيل الدخول وتفعيل الحساب قبل دخول القاموس." : "Sign in and activate your account before entering the dictionary.", <Link to="/auth" className={button}>{ar ? "تسجيل الدخول / إنشاء حساب" : "Sign in / Create account"}</Link>);
  }
  if (access === "activationRequired" || access === "expired") {
    return card(access === "expired" ? (ar ? "انتهى الاشتراك" : "Subscription expired") : (ar ? "التفعيل مطلوب" : "Activation required"), ar ? "أدخل كود تفعيل صالح لفتح لوحة التحكم وOmax." : "Enter a valid activation code to unlock the Dashboard and Omax.", <><Link to="/activate" className={button}>{ar ? "تفعيل الحساب" : "Activate account"}</Link><button type="button" onClick={() => void signOut()} className="text-sm text-muted-foreground">{ar ? "تسجيل الخروج" : "Sign out"}</button></>);
  }
  if (access === "replaced") {
    return card(ar ? "الجلسة نشطة على جهاز آخر" : "This account is active on another device", ar ? "يمكنك نقل الجلسة إلى هذا الجهاز." : "You can move the active session to this device.", <><button type="button" onClick={() => void claimHere()} className={button}>{ar ? "استخدام هذا الجهاز" : "Use this device"}</button><button type="button" onClick={() => void signOut()} className="text-sm text-muted-foreground">{ar ? "تسجيل الخروج" : "Sign out"}</button></>);
  }
  return card(ar ? "تعذر التحقق من صلاحية الحساب" : "Could not verify account access", ar ? "تحقق من اتصال الإنترنت ثم حاول مرة أخرى. لن يتم فتح التطبيق قبل اكتمال التحقق." : "Check your connection and retry. The app stays locked until access can be verified.", <><button type="button" onClick={() => void refresh()} className={button}>{ar ? "إعادة المحاولة" : "Retry"}</button><button type="button" onClick={() => void signOut()} className="text-sm text-muted-foreground">{ar ? "تسجيل الخروج" : "Sign out"}</button></>);
}
