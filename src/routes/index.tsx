import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { paths, terms, termBySlug } from "@/lib/data";
import { domains, subcategoriesOf } from "@/lib/domain";
import { useStore } from "@/lib/store";
import { DomainDot, ProgressBar, TermCard } from "@/components/ui-bits";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Dashboard — Omar's Dev Dictionary" }, { name: "description", content: "Your daily hub for learning programming terms in English and Arabic." }, { property: "og:title", content: "Dashboard — Omar's Dev Dictionary" }, { property: "og:description", content: "Your daily hub for learning programming terms in English and Arabic." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { t, p, o, learned, recent, favorites } = useStore();
  const today = terms[new Date().getDate() % terms.length]!;
  const pct = Math.round((learned.length / terms.length) * 100);
  const recentTerms = recent.map(termBySlug).filter(Boolean).slice(0, 3);
  return (
    <div className="space-y-10">
      <Link to="/omax" className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-soft transition hover:border-primary/40 sm:gap-5 sm:px-6">
        <img src="/assets/brand/omax-mark-x.jpg" alt="Omax" width={56} height={56} className="size-14 shrink-0 rounded-full border object-cover" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><h2 className="font-display text-xl font-semibold">{t("omaxCardTitle")}</h2></div>
          <p className="mt-1 text-sm text-muted-foreground">{t("omaxCardSub")}</p>
        </div>
        <span className="hidden items-center gap-2 text-sm font-medium text-primary sm:inline-flex">{t("openOmax")}<ArrowRight className="size-4 rtl:rotate-180" /></span>
        <ArrowRight className="size-5 shrink-0 text-primary rtl:rotate-180 sm:hidden" />
      </Link>

      <section className="relative overflow-hidden rounded-3xl border bg-card bg-hero p-6 sm:p-10 shadow-soft">
        <p className="text-sm text-muted-foreground">{t("welcome")}, Omar 👋</p>
        <h1 className="mt-2 font-display text-3xl sm:text-5xl font-semibold tracking-tight max-w-2xl">{t("heroSub")}</h1>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/dictionary" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 h-11 text-sm font-medium text-primary-foreground hover:opacity-90">
            {t("browse")}<ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
          <Link to="/paths" className="inline-flex items-center rounded-full border bg-background/60 px-5 h-11 text-sm hover:bg-background">{t("paths")}</Link>
        </div>
        <div className="mt-8 grid grid-cols-3 gap-3 max-w-md">
          {[[learned.length, t("learned")], [favorites.length, t("saved")], [recent.length, t("viewed")]].map(([n, l]) => (
            <div key={String(l)} className="rounded-xl bg-background/70 p-3"><div className="font-display text-2xl font-semibold">{n}</div><div className="text-xs text-muted-foreground">{l}</div></div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-5">
        <Link to="/term/$slug" params={{ slug: today.slug }} className="lg:col-span-3 rounded-2xl border bg-card p-6 shadow-soft hover:border-primary/40 transition">
          <div className="flex items-center gap-2 text-sm text-primary"><Sparkles className="size-4" />{t("termOfDay")}</div>
          <h2 className="mt-3 font-display text-3xl font-semibold" dir="ltr">{today.title}</h2>
          <p className="mt-2 text-muted-foreground">{p(today.explanation)}</p>
        </Link>
        <div className="lg:col-span-2 rounded-2xl border bg-card p-6 shadow-soft">
          <div className="flex items-baseline justify-between"><h2 className="font-medium">{t("progress")}</h2><span className="font-display text-2xl">{pct}%</span></div>
          <div className="mt-3"><ProgressBar value={pct} /></div>
          <div className="mt-6 space-y-3">
            {paths.map((pa) => { const d = pa.steps.filter((s) => learned.includes(s)).length; return (
              <Link key={pa.id} to="/paths" className="block"><div className="flex justify-between text-sm"><span className="truncate">{o(pa.title)}</span><span className="text-muted-foreground">{d}/{pa.steps.length}</span></div><div className="mt-1.5"><ProgressBar value={(d / pa.steps.length) * 100} /></div></Link>
            ); })}
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-display text-2xl font-semibold"><Link to="/domains" className="hover:text-primary">{t("domains")}</Link></h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {domains().map((c) => (
            <Link key={c.id} to="/domain/$id" params={{ id: c.id }} className="rounded-2xl border bg-card p-4 hover:bg-accent transition">
              <div className="flex items-center gap-2 font-medium"><DomainDot cat={c} />{o(c.name)}</div>
              <div className="text-xs text-muted-foreground mt-1">{terms.filter((x) => x.category === c.id).length} {t("terms")} · {subcategoriesOf(c.id).length} {t("subtopics")}</div>
            </Link>
          ))}
        </div>
      </section>

      {recentTerms.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-2xl font-semibold">{t("continue")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{recentTerms.map((x) => <TermCard key={x!.slug} term={x!} />)}</div>
        </section>
      )}
    </div>
  );
}
