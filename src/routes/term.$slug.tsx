import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, ExternalLink } from "lucide-react";
import { useEffect } from "react";
import { comparisons, termBySlug, type L } from "@/lib/data";
import { accentStyle, catById } from "@/lib/domain";
import { useStore } from "@/lib/store";
import { AskOmaxButton, CodeBlock, DomainDot, FavButton, LevelBadge, SpeakButton, TermCard } from "@/components/ui-bits";
import type { OmaxSection } from "@/lib/omax";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/term/$slug")({
  loader: ({ params }) => { const term = termBySlug(params.slug); if (!term) throw notFound(); return { slug: term.slug, title: term.title, summary: term.summary.en }; },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} — Omar's Dev Dictionary` : "Term unavailable";
    const d = loaderData?.summary ?? "Programming term";
    return { meta: [{ title }, { name: "description", content: d }, { property: "og:title", content: title }, { property: "og:description", content: d }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }] };
  },
  component: TermPage,
});

function Section({ title, children, speak, omax }: { title: string; children: React.ReactNode; speak?: { id: string; text: string }; omax?: { slug: string; section: OmaxSection } }) {
  return <section className="rounded-2xl border bg-card p-5 sm:p-6 shadow-soft"><div className="mb-3 flex items-start justify-between gap-3"><h2 className="pt-2.5 text-xs font-medium uppercase tracking-widest text-muted-foreground">{title}</h2><div className="flex shrink-0 items-center gap-1.5">{omax && <AskOmaxButton slug={omax.slug} section={omax.section} />}{speak && <SpeakButton id={speak.id} text={speak.text} />}</div></div>{children}</section>;
}

function TermPage() {
  const { slug } = Route.useLoaderData();
  const term = termBySlug(slug)!;
  const { t, p, o, visit, learned, toggleLearned } = useStore();
  useEffect(() => { visit(slug); }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const cat = catById(term.category);
  const sub = term.subcategory ? catById(term.subcategory) : undefined;
  const prereqs = (term.prereqs ?? []).map(termBySlug).filter((x) => !!x);
  const comps = comparisons.filter((c) => c.a === slug || c.b === slug);
  const list = (items: L[]) => <ul className="list-disc space-y-2 ps-5 leading-relaxed">{items.map((x, i) => <li key={i}>{p(x)}</li>)}</ul>;
  const isL = learned.includes(slug);
  return (
    <article className="space-y-6">
      <Link to="/dictionary" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4 rtl:rotate-180" />{t("back")}</Link>
      <header className="rounded-3xl border bg-card bg-hero p-6 sm:p-10 shadow-soft">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground" style={accentStyle(sub ?? cat)}>
          <DomainDot />{cat && <Link to="/domain/$id" params={{ id: cat.id }} className="hover:text-foreground">{o(cat.name)}</Link>}
          {cat && sub && <Link to="/domain/$id" params={{ id: cat.id }} search={{ sub: sub.id }} className="hover:text-foreground">· {o(sub.name)}</Link>}
          <LevelBadge level={term.level} />
        </div>
        <h1 className="mt-3 font-display text-4xl sm:text-6xl font-semibold tracking-tight" dir="ltr">{term.title}</h1>
        <p className="mt-3 text-lg max-w-2xl">{p(term.summary)}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <FavButton slug={slug} withLabel />
          <AskOmaxButton slug={slug} section="summary" withLabel />
          <SpeakButton id={`${slug}:summary`} text={`${term.title}. ${p(term.summary)}`} />
          <button onClick={() => toggleLearned(slug)} className={cn("inline-flex items-center gap-2 rounded-full border h-10 px-4 text-sm transition", isL ? "bg-accent text-accent-foreground border-transparent" : "hover:bg-muted")}>
            {isL ? <CheckCircle2 className="size-4" /> : <Circle className="size-4" />}{t(isL ? "learned" : "markLearned")}
          </button>
        </div>
      </header>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6 min-w-0">
          <Section title={t("explanation")} omax={{ slug, section: "explanation" }} speak={{ id: `${slug}:explanation`, text: p(term.simple ?? term.explanation) }}><p className="leading-relaxed text-[17px]">{p(term.simple ?? term.explanation)}</p></Section>
          {term.deep && <Section title={t("deep")} omax={{ slug, section: "deep" }}><p className="leading-relaxed">{p(term.deep)}</p></Section>}
          {term.analogy && <Section title={t("analogy")} omax={{ slug, section: "analogy" }}><p className="leading-relaxed">{p(term.analogy)}</p></Section>}
          <Section title={t("code")}>
            <CodeBlock code={term.code} lang={term.codeLang} />
            {term.output && <div className="mt-4"><div className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">{t("output")}</div><pre dir="ltr" className="overflow-x-auto rounded-xl border bg-muted/50 p-4 font-mono text-sm">{term.output}</pre></div>}
            {term.run && (
              <div className="mt-4 space-y-2 text-sm">
                <div className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{t("howToRun")}</div>
                <p><span className="font-medium">{t("tools")}:</span> {p(term.run.tools)}</p>
                <p>{p(term.run.steps)}</p>
                {term.run.command && <CodeBlock code={term.run.command} lang="terminal" />}
              </div>
            )}
          </Section>
          <Section title={t("example")} omax={{ slug, section: "example" }} speak={{ id: `${slug}:example`, text: p(term.example) }}><p className="leading-relaxed border-s-4 border-highlight ps-4">{p(term.example)}</p></Section>
          {term.useCases && term.useCases.length > 0 && <Section title={t("useCases")} omax={{ slug, section: "useCases" }}>{list(term.useCases)}</Section>}
          {term.mistakes && term.mistakes.length > 0 && <Section title={t("mistakes")} omax={{ slug, section: "mistakes" }}>{list(term.mistakes)}</Section>}
        </div>
        <div className="space-y-6 min-w-0">
          {prereqs.length > 0 && (
            <Section title={t("prerequisite")}>
              <div className="flex flex-wrap gap-2">{prereqs.map((x) => <Link key={x!.slug} to="/term/$slug" params={{ slug: x!.slug }} className="rounded-full border px-3 py-1 text-sm hover:bg-accent" dir="ltr">{x!.title}</Link>)}</div>
            </Section>
          )}
          {comps.length > 0 && (
            <Section title={t("comparisons")}>
              <ul className="space-y-2">{comps.map((c) => { const a = termBySlug(c.a); const b = termBySlug(c.b); return a && b && <li key={c.id}><Link to="/compare" className="inline-flex items-center gap-2 text-primary hover:underline"><span dir="ltr">{a.title} {t("vs")} {b.title}</span><ArrowRight className="size-3.5 rtl:rotate-180" /></Link></li>; })}</ul>
            </Section>
          )}
          <Section title={t("references")}>
            <ul className="space-y-2">{term.refs.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-primary hover:underline" dir="ltr">{r.label}<ExternalLink className="size-3.5" /></a></li>)}</ul>
          </Section>
          <Section title={t("related")}>
            <div className="flex flex-wrap gap-2">{term.related.map((r) => { const x = termBySlug(r); return x && <Link key={r} to="/term/$slug" params={{ slug: r }} className="rounded-full border px-3 py-1 text-sm hover:bg-accent" dir="ltr">{x.title}</Link>; })}</div>
          </Section>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{term.related.slice(0, 3).map((r) => { const x = termBySlug(r); return x && <TermCard key={r} term={x} />; })}</div>
    </article>
  );
}
