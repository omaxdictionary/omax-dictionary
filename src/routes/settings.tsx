import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { DISPLAY_NAME_MAX } from "@/lib/profile";
import { PageHeader } from "@/components/ui-bits";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { useAuth, useAuthT } from "@/lib/auth";

function AccountSetting() {
  const at = useAuthT(); const { session, signOut } = useAuth();
  return session ? <button onClick={() => void signOut()} className="rounded-full border px-4 h-9 text-sm hover:bg-muted">{at("signOut")}</button>
    : <Link to="/auth" className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90">{at("signIn")}</Link>;
}
function AccountRow() { const at = useAuthT(); const { session } = useAuth(); return <Row label={at("account")} hint={session?.user.email}><AccountSetting /></Row>; }

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — Omar's Dev Dictionary" }, { name: "description", content: "Theme, language and Arabic dialect preferences." }, { property: "og:title", content: "Settings — Omar's Dev Dictionary" }, { property: "og:description", content: "Theme, language and Arabic dialect preferences." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Settings,
});

function Seg<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex flex-wrap rounded-full border bg-muted p-1 gap-1">
      {options.map(([v, l]) => <button key={v} onClick={() => onChange(v)} className={cn("rounded-full px-4 h-8 text-sm transition", value === v ? "bg-card shadow-soft font-medium" : "text-muted-foreground hover:text-foreground")}>{l}</button>)}
    </div>
  );
}
function Row({ label, hint, children }: { label: string; hint?: string | undefined; children: ReactNode }) {
  return <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b last:border-0 py-5"><div><div className="font-medium">{label}</div>{hint && <div className="text-sm text-muted-foreground">{hint}</div>}</div>{children}</div>;
}

function DisplayNameSetting() {
  const { t, displayName, set } = useStore();
  const [name, setName] = useState(displayName);
  useEffect(() => setName(displayName), [displayName]);
  const save = (event: FormEvent) => { event.preventDefault(); set({ displayName: name, namePromptSeen: true }); };
  return (
    <form onSubmit={save} className="flex w-full gap-2 sm:w-auto">
      <label htmlFor="settings-display-name" className="sr-only">{t("displayName")}</label>
      <input id="settings-display-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={DISPLAY_NAME_MAX} placeholder={t("namePlaceholder")}
        className="h-10 min-w-0 flex-1 rounded-full border bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-ring sm:w-56" />
      <button type="submit" className="h-10 shrink-0 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90">{t("save")}</button>
    </form>
  );
}

function Settings() {
  const { t, theme, lang, dialect, set } = useStore();
  return (
    <div className="max-w-2xl">
      <PageHeader title={t("settings")} />
      <div className="rounded-2xl border bg-card px-6 shadow-soft">
        <AccountRow />
        <Row label={t("displayName")} hint={t("displayNameHint")}><DisplayNameSetting /></Row>
        <Row label={t("theme")}><Seg value={theme} onChange={(v) => set({ theme: v })} options={[["light", t("light")], ["dark", t("dark")]]} /></Row>
        <Row label={t("language")}><Seg value={lang} onChange={(v) => set({ lang: v })} options={[["en", "English"], ["ar", "العربية"]]} /></Row>
        <Row label={t("dialect")} hint={t("dialectHint")}><Seg value={dialect} onChange={(v) => set({ dialect: v })} options={[["eg", "مصري"], ["sa", "سعودي"], ["msa", "فصحى"]]} /></Row>
        <Row label={t("reset")}><button onClick={() => set({ learned: [], recent: [], favorites: [] })} className="rounded-full border border-destructive px-4 h-9 text-sm text-destructive hover:bg-destructive hover:text-destructive-foreground">{t("reset")}</button></Row>
      </div>
    </div>
  );
}
