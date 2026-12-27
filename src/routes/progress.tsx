import { createFileRoute } from "@tanstack/react-router";
import { terms, type Level } from "@/lib/data";
import { domains } from "@/lib/domain";
import { useStore } from "@/lib/store";
import { PageHeader, ProgressBar } from "@/components/ui-bits";

export const Route = createFileRoute("/progress")({
  head: () => ({ meta: [{ title: "Progress — Omar's Dev Dictionary" }, { name: "description", content: "Track how many programming terms you have learned." }, { property: "og:title", content: "Progress — Omar's Dev Dictionary" }, { property: "og:description", content: "Track how many programming terms you have learned." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Progress,
});

function Progress() {
  const { t, o, learned, favorites, recent } = useStore();
  const pct = Math.round((learned.length / terms.length) * 100);
  const r = 52, c = 2 * Math.PI * r;
  return (
    <div className="space-y-6">
      <PageHeader title={t("progress")} />
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border bg-card p-6 shadow-soft flex flex-col items-center justify-center">
          <svg viewBox="0 0 120 120" className="size-40 -rotate-90">
            <circle cx="60" cy="60" r={r} className="fill-none stroke-muted" strokeWidth="10" />
            <circle cx="60" cy="60" r={r} className="fill-none stroke-primary transition-all" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
          </svg>
          <div className="-mt-24 mb-12 font-display text-3xl font-semibold">{pct}%</div>
          <div className="text-sm text-muted-foreground">{learned.length}/{terms.length} {t("termsLearned")}</div>
        </div>
        <div className="md:col-span-2 rounded-2xl border bg-card p-6 shadow-soft space-y-5">
          <h2 className="font-medium">{t("byCategory")}</h2>
          {domains().map((cat) => { const all = terms.filter((x) => x.category === cat.id); const d = all.filter((x) => learned.includes(x.slug)).length; return (
            <div key={cat.id}><div className="flex justify-between text-sm mb-1.5"><span>{o(cat.name)}</span><span className="text-muted-foreground">{d}/{all.length}</span></div><ProgressBar value={(d / all.length) * 100} /></div>
          ); })}
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {(["beginner", "intermediate", "advanced"] as Level[]).map((l) => { const all = terms.filter((x) => x.level === l); return (
          <div key={l} className="rounded-2xl border bg-card p-4"><div className="text-xs text-muted-foreground">{t(l)}</div><div className="font-display text-2xl">{all.filter((x) => learned.includes(x.slug)).length}/{all.length}</div></div>
        ); })}
        <div className="rounded-2xl border bg-card p-4"><div className="text-xs text-muted-foreground">{t("saved")}</div><div className="font-display text-2xl">{favorites.length}</div></div>
        <div className="rounded-2xl border bg-card p-4"><div className="text-xs text-muted-foreground">{t("viewed")}</div><div className="font-display text-2xl">{recent.length}</div></div>
      </div>
    </div>
  );
}
