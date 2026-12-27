import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { paths, termBySlug } from "@/lib/data";
import { useStore } from "@/lib/store";
import { PageHeader, ProgressBar } from "@/components/ui-bits";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/paths")({
  head: () => ({ meta: [{ title: "Learning paths — Omar's Dev Dictionary" }, { name: "description", content: "Guided sequences of programming terms from basics to advanced." }, { property: "og:title", content: "Learning paths — Omar's Dev Dictionary" }, { property: "og:description", content: "Guided sequences of programming terms from basics to advanced." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Paths,
});

function Paths() {
  const { t, o, p, learned } = useStore();
  return (
    <div>
      <PageHeader title={t("paths")} />
      <div className="grid gap-6 lg:grid-cols-3">
        {paths.map((pa) => { const d = pa.steps.filter((s) => learned.includes(s)).length; return (
          <div key={pa.id} className="rounded-2xl border bg-card p-6 shadow-soft flex flex-col">
            <h2 className="font-display text-2xl font-semibold">{o(pa.title)}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{o(pa.desc)}</p>
            <div className="mt-4 flex items-center gap-3"><ProgressBar value={(d / pa.steps.length) * 100} /><span className="text-xs text-muted-foreground shrink-0">{d}/{pa.steps.length}</span></div>
            <ol className="mt-5 space-y-1 relative">
              {pa.steps.map((s, i) => { const x = termBySlug(s)!; const done = learned.includes(s); return (
                <li key={s}><Link to="/term/$slug" params={{ slug: s }} className="flex items-start gap-3 rounded-xl p-2 hover:bg-muted">
                  <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border text-xs font-mono", done && "bg-primary text-primary-foreground border-primary")}>{done ? <CheckCircle2 className="size-4" /> : i + 1}</span>
                  <span className="min-w-0"><span className="block font-medium" dir="ltr">{x.title}</span><span className="block text-xs text-muted-foreground truncate">{p(x.summary)}</span></span>
                </Link></li>
              ); })}
            </ol>
          </div>
        ); })}
      </div>
    </div>
  );
}
