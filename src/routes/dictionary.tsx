import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { terms, type Level } from "@/lib/data";
import { catById, domains } from "@/lib/domain";
import { useStore } from "@/lib/store";
import { Chip, Empty, PageHeader, TermCard } from "@/components/ui-bits";

type S = { q?: string | undefined; cat?: string | undefined; level?: Level | undefined };
export const Route = createFileRoute("/dictionary")({
  validateSearch: (s: Record<string, unknown>): S => ({
    q: typeof s["q"] === "string" ? s["q"] : undefined,
    cat: typeof s["cat"] === "string" ? s["cat"] : undefined,
    level: ["beginner", "intermediate", "advanced"].includes(s["level"] as string) ? (s["level"] as Level) : undefined,
  }),
  head: () => ({ meta: [{ title: "Dictionary — Omar's Dev Dictionary" }, { name: "description", content: "Search and filter programming terms by category and level." }, { property: "og:title", content: "Dictionary — Omar's Dev Dictionary" }, { property: "og:description", content: "Search and filter programming terms by category and level." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Dictionary,
});

function Dictionary() {
  const { q = "", cat, level } = Route.useSearch();
  const nav = useNavigate({ from: "/dictionary" });
  const { t, o, p } = useStore();
  const upd = (x: Partial<S>) => nav({ search: (prev) => ({ ...prev, ...x }), replace: true });
  const ql = q.toLowerCase();
  const sel = cat ? catById(cat) : undefined;
  const hub = sel ? (sel.parent ? catById(sel.parent) : sel) : undefined;
  const list = terms.filter((x) => (!cat || x.category === cat || x.subcategory === cat) && (!level || x.level === level) &&
    (!ql || x.title.toLowerCase().includes(ql) || x.tags.some((g) => g.includes(ql)) || p(x.summary).toLowerCase().includes(ql)));
  return (
    <div>
      <PageHeader title={t("dictionary")} sub={`${list.length} ${t("terms")}`}>
        {hub && <Link to="/domain/$id" params={{ id: hub.id }} className="inline-flex items-center gap-2 self-start rounded-full border px-4 h-10 text-sm hover:bg-muted">{t("openHub")}: {o(hub.name)}<ArrowRight className="size-4 rtl:rotate-180" /></Link>}
      </PageHeader>
      <div className="relative">
        <Search className="absolute start-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <input value={q} onChange={(e) => upd({ q: e.target.value || undefined })} placeholder={t("search")}
          className="w-full h-12 rounded-2xl border bg-card ps-11 pe-4 shadow-soft outline-none focus:ring-2 focus:ring-ring" />
      </div>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        <Chip on={!cat} onClick={() => upd({ cat: undefined })}>{t("all")}</Chip>
        {domains().map((c) => <Chip key={c.id} cat={c} on={cat === c.id} onClick={() => upd({ cat: c.id })}>{o(c.name)}</Chip>)}
      </div>
      <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
        {(["beginner", "intermediate", "advanced"] as Level[]).map((l) => <Chip key={l} on={level === l} onClick={() => upd({ level: level === l ? undefined : l })}>{t(l)}</Chip>)}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((x) => <TermCard key={x.slug} term={x} />)}</div>
      {list.length === 0 && <Empty text={t("noResults")} />}
    </div>
  );
}
