import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { comparisons, termBySlug } from "@/lib/data";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/ui-bits";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/compare")({
  head: () => ({ meta: [{ title: "Comparisons — Omar's Dev Dictionary" }, { name: "description", content: "Side-by-side comparisons of commonly confused programming concepts." }, { property: "og:title", content: "Comparisons — Omar's Dev Dictionary" }, { property: "og:description", content: "Side-by-side comparisons of commonly confused programming concepts." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Compare,
});

function Compare() {
  const { t, o } = useStore();
  const [id, setId] = useState(comparisons[0]!.id);
  const c = comparisons.find((x) => x.id === id)!;
  const a = termBySlug(c.a)!, b = termBySlug(c.b)!;
  return (
    <div>
      <PageHeader title={t("compare")} />
      <div className="flex gap-2 overflow-x-auto pb-2">
        {comparisons.map((x) => <button key={x.id} onClick={() => setId(x.id)} dir="ltr" className={cn("shrink-0 rounded-full border px-4 h-9 text-sm", id === x.id ? "bg-foreground text-background" : "hover:bg-muted")}>{termBySlug(x.a)!.title} vs {termBySlug(x.b)!.title}</button>)}
      </div>
      <div className="mt-6 overflow-hidden rounded-2xl border bg-card shadow-soft">
        <div className="grid grid-cols-[1fr_1.2fr_1.2fr] sm:grid-cols-3 border-b bg-muted/60 text-sm">
          <div className="p-3 sm:p-4 text-muted-foreground">{t("aspect")}</div>
          {[a, b].map((x) => <Link key={x.slug} to="/term/$slug" params={{ slug: x.slug }} className="p-3 sm:p-4 font-display text-lg font-semibold hover:text-primary" dir="ltr">{x.title}</Link>)}
        </div>
        {c.rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_1.2fr_1.2fr] sm:grid-cols-3 border-b last:border-0 text-sm">
            <div className="p-3 sm:p-4 text-muted-foreground">{o(r.aspect)}</div>
            <div className="p-3 sm:p-4 break-words">{o(r.a)}</div>
            <div className="p-3 sm:p-4 break-words">{o(r.b)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
