import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { accentStyle, domains, subcategoriesOf, termsInDomain } from "@/lib/domain";
import { useStore } from "@/lib/store";
import { DomainDot, PageHeader } from "@/components/ui-bits";

const title = "Learning domains — Omar's Dev Dictionary";
const desc = "Browse programming by domain: fundamentals, web development, JavaScript, Python and data structures.";
export const Route = createFileRoute("/domains")({
  head: () => ({ meta: [{ title }, { name: "description", content: desc }, { property: "og:title", content: title }, { property: "og:description", content: desc }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Domains,
});

function Domains() {
  const { t, o } = useStore();
  return (
    <div>
      <PageHeader title={t("domains")} sub={t("domainsSub")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {domains().map((d) => {
          const subs = subcategoriesOf(d.id);
          return (
            <Link key={d.id} to="/domain/$id" params={{ id: d.id }} style={accentStyle(d)}
              className="group flex flex-col rounded-2xl border bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-primary/40">
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold"><DomainDot className="size-3" />{o(d.name)}</h2>
                <ArrowRight className="size-4 text-muted-foreground transition group-hover:text-foreground rtl:rotate-180" />
              </div>
              {d.desc && <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{o(d.desc)}</p>}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {subs.map((s) => <span key={s.id} style={accentStyle(s)} className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs"><DomainDot className="size-2" />{o(s.name)}</span>)}
              </div>
              <div className="mt-auto pt-4 text-xs text-muted-foreground">{termsInDomain(d.id).length} {t("terms")} · {subs.length} {t("subtopics")}</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
