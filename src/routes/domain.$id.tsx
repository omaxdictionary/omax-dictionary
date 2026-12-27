import { createFileRoute, Link, notFound, redirect, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { Level } from "@/lib/data";
import { accentStyle, catById, domains, SORT_MODES, sortTerms, subcategoriesOf, termsInDomain, type SortMode } from "@/lib/domain";
import type { TKey } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { Chip, DomainDot, Empty, TermCard } from "@/components/ui-bits";
import { RelationMap } from "@/components/RelationMap";

type S = { sub?: string | undefined; sort?: SortMode | undefined; level?: Level | undefined };
const LEVELS: Level[] = ["beginner", "intermediate", "advanced"];
const sortKey: Record<SortMode, TKey> = { all: "sortAll", beginner: "sortBeginner", important: "sortImportant", popular: "sortPopular" };
const hintKey: Partial<Record<SortMode, TKey>> = { beginner: "sortHintBeginner", important: "sortHintImportant", popular: "sortHintPopular" };

export const Route = createFileRoute("/domain/$id")({
  validateSearch: (s: Record<string, unknown>): S => ({
    sub: typeof s["sub"] === "string" ? s["sub"] : undefined,
    sort: SORT_MODES.includes(s["sort"] as SortMode) ? (s["sort"] as SortMode) : undefined,
    level: LEVELS.includes(s["level"] as Level) ? (s["level"] as Level) : undefined,
  }),
  loader: ({ params }) => {
    const c = catById(params.id);
    if (c?.parent) throw redirect({ to: "/domain/$id", params: { id: c.parent }, search: { sub: c.id } });
    if (!c || !domains().some((d) => d.id === c.id)) throw notFound();
    return { id: c.id, name: c.name.en, desc: c.desc?.en ?? "" };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.name} — Omar's Dev Dictionary` : "Domain unavailable";
    const d = loaderData?.desc || "Programming learning domain";
    return { meta: [{ title }, { name: "description", content: d }, { property: "og:title", content: title }, { property: "og:description", content: d }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, ...(loaderData ? [] : [{ name: "robots", content: "noindex" }])] };
  },
  component: DomainPage,
});

function DomainPage() {
  const { id } = Route.useLoaderData();
  const { sub, sort = "all", level } = Route.useSearch();
  const nav = useNavigate({ from: "/domain/$id" });
  const { t, o } = useStore();
  const d = catById(id)!;
  const subs = subcategoriesOf(id);
  const activeSub = subs.find((s) => s.id === sub);
  const upd = (x: Partial<S>) => nav({ search: (prev) => ({ ...prev, ...x }), replace: true });
  const list = sortTerms(termsInDomain(id, activeSub?.id).filter((x) => !level || x.level === level), sort);
  const total = termsInDomain(id).length;
  const hint = hintKey[sort];
  return (
    <div className="space-y-6">
      <Link to="/domains" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4 rtl:rotate-180" />{t("domains")}</Link>
      <header style={accentStyle(d)} className="rounded-3xl border bg-card bg-hero p-6 sm:p-10 shadow-soft">
        <div className="flex items-center gap-2 text-sm text-muted-foreground"><DomainDot className="size-3" />{t("domains")}</div>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold tracking-tight">{o(d.name)}</h1>
        {d.desc && <p className="mt-3 text-lg max-w-2xl">{o(d.desc)}</p>}
        <p className="mt-4 text-sm text-muted-foreground">{total} {t("terms")} · {subs.length} {t("subtopics")}</p>
      </header>

      <RelationMap domainId={id} />

      <div className="space-y-2">
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Chip on={!activeSub} onClick={() => upd({ sub: undefined })}>{t("allTopics")}</Chip>
          {subs.map((s) => <Chip key={s.id} cat={s} on={activeSub?.id === s.id} onClick={() => upd({ sub: s.id })}>{o(s.name)}</Chip>)}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {SORT_MODES.map((m) => <Chip key={m} on={sort === m} onClick={() => upd({ sort: m === "all" ? undefined : m })}>{t(sortKey[m])}</Chip>)}
          <span aria-hidden="true" className="mx-1 w-px shrink-0 self-stretch bg-border" />
          {LEVELS.map((l) => <Chip key={l} on={level === l} onClick={() => upd({ level: level === l ? undefined : l })}>{t(l)}</Chip>)}
        </div>
        {(activeSub?.desc || hint) && (
          <div className="space-y-1 text-sm text-muted-foreground">
            {activeSub?.desc && <p>{o(activeSub.desc)}</p>}
            {hint && <p>{t(hint)}</p>}
          </div>
        )}
      </div>

      {sort === "beginner" ? (
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((x, i) => <li key={x.slug} className="flex flex-col gap-2"><span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{t("step")} {i + 1}</span><TermCard term={x} /></li>)}
        </ol>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((x) => <TermCard key={x.slug} term={x} />)}</div>
      )}
      {list.length === 0 && <Empty text={t("noResults")} />}
    </div>
  );
}
