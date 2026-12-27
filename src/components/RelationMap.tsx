import { Link } from "@tanstack/react-router";
import { ArrowRight, CornerDownRight } from "lucide-react";
import { useId, useState } from "react";
import { accentStyle, domainMap, type MapNode, type Relation, type RelationKind } from "@/lib/domain";
import { fmt, type TKey } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { DomainDot } from "@/components/ui-bits";
import { cn } from "@/lib/utils";

const relKey: Record<RelationKind, TKey> = { "belongs-to": "relBelongs", prerequisite: "relPrereq", "works-with": "relWorks" };
const cols: Record<number, string> = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3" };

/** Small swatch drawn the same way as the relation it stands for. */
function Swatch({ kind }: { kind: RelationKind }) {
  if (kind === "prerequisite") return <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />;
  return <span aria-hidden="true" className={cn("inline-block w-6 shrink-0 border-t-2 border-dom-soft", kind === "works-with" && "border-dashed")} />;
}

export function RelationMap({ domainId }: { domainId: string }) {
  const { t, o } = useStore();
  const [asText, setAsText] = useState(false);
  const textId = useId();
  const m = domainMap(domainId);
  if (!m) return null;
  const label = (n: MapNode) => (typeof n.name === "string" ? n.name : o(n.name));
  const sentence = (r: Relation) => fmt(t(relKey[r.kind]), { a: label(r.from), b: label(r.to) }) + (r.note ? ` — ${o(r.note)}` : "");
  const groups = [...m.branches.map((b) => ({ key: b.sub.id, cat: b.sub, terms: b.terms })), ...(m.loose.length ? [{ key: "_loose", cat: m.domain, terms: m.loose }] : [])];

  return (
    <section aria-labelledby={`${textId}-h`} style={accentStyle(m.domain)} className="rounded-2xl border bg-card p-5 sm:p-6 shadow-soft">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id={`${textId}-h`} className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{t("map")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("mapHint")}</p>
        </div>
        <button type="button" onClick={() => setAsText((v) => !v)} aria-expanded={asText} aria-controls={textId}
          className="inline-flex h-8 items-center rounded-full border px-3 text-xs hover:bg-muted">{t(asText ? "hideText" : "showText")}</button>
      </div>

      {m.learnFirst.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
          <Swatch kind="prerequisite" /><span className="text-muted-foreground">{t("prerequisite")}:</span>
          {m.learnFirst.map((c) => (
            <Link key={c.id} to="/domain/$id" params={{ id: c.id }} style={accentStyle(c)} className="inline-flex items-center gap-2 rounded-full border px-3 py-1 hover:bg-muted">
              <DomainDot />{o(c.name)}
            </Link>
          ))}
        </div>
      )}

      {/* Tree: domain root, solid rail = belongs-to */}
      <div className="inline-flex items-center gap-2 rounded-full border border-dom-soft bg-dom-soft px-4 py-1.5 font-display text-lg font-semibold"><DomainDot />{o(m.domain.name)}</div>
      <div aria-hidden="true" className="ms-5 hidden h-4 border-s-2 border-dom-soft md:block" />
      <ul className={cn("ms-5 grid gap-3 border-s-2 border-dom-soft ps-4 pt-3 md:ms-0 md:border-s-0 md:border-t-2 md:ps-0 md:pt-4", cols[Math.min(groups.length, 3)], groups.length > 3 && "lg:grid-cols-3")}>
        {groups.map((g) => (
          <li key={g.key} style={accentStyle(g.cat)}
            className="relative min-w-0 rounded-xl border bg-background/60 p-3 before:absolute before:top-5 before:-start-4 before:w-4 before:border-t-2 before:border-dom-soft md:before:-top-4 md:before:start-5 md:before:h-4 md:before:w-0 md:before:border-t-0 md:before:border-s-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <DomainDot />
              {g.cat.parent ? <Link to="/domain/$id" params={{ id: m.domain.id }} search={{ sub: g.cat.id }} className="hover:text-primary">{o(g.cat.name)}</Link> : o(g.cat.name)}
              {g.cat.parent && <span className="sr-only">— {t("belongsTo")} {o(m.domain.name)}</span>}
            </h3>
            {g.cat.parent && g.cat.desc && <p className="mt-1 text-xs text-muted-foreground">{o(g.cat.desc)}</p>}
            <ol className="mt-3 space-y-2">
              {g.terms.map(({ term, prereqs }) => (
                <li key={term.slug}>
                  <Link to="/term/$slug" params={{ slug: term.slug }} dir="ltr" className="inline-flex rounded-full border border-dom-soft px-3 py-1 text-sm hover:bg-dom-soft">{term.title}</Link>
                  {prereqs.length > 0 && (
                    <div className="mt-1 flex items-center gap-1 ps-2 text-xs text-muted-foreground">
                      <CornerDownRight aria-hidden="true" className="size-3.5 shrink-0 rtl:-scale-x-100" />
                      <span>{t("after")} <span dir="ltr">{prereqs.map((p) => p.title).join(", ")}</span></span>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ul>

      {m.worksWith.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <Swatch kind="works-with" /><span className="text-muted-foreground">{t("worksWith")}:</span>
          {m.worksWith.map((w) => (
            <Link key={w.cat.id} to="/domain/$id" params={{ id: w.cat.id }} style={accentStyle(w.cat)} className="inline-flex min-w-0 items-center gap-2 rounded-xl border border-dashed border-dom-soft px-3 py-1.5 hover:bg-muted">
              <DomainDot /><span className="font-medium">{o(w.cat.name)}</span><span className="text-xs text-muted-foreground">{o(w.note)}</span>
            </Link>
          ))}
        </div>
      )}

      <dl className="mt-5 grid gap-2 border-t pt-4 text-xs text-muted-foreground sm:grid-cols-3">
        {(["belongs-to", "prerequisite", "works-with"] as RelationKind[]).map((k) => (
          <div key={k} className="flex items-start gap-2">
            <dt className="flex shrink-0 items-center gap-2 pt-1.5"><Swatch kind={k} /><span className="sr-only">{t(k === "belongs-to" ? "belongsTo" : k === "prerequisite" ? "prerequisite" : "worksWith")}</span></dt>
            <dd><span className="font-medium text-foreground">{t(k === "belongs-to" ? "belongsTo" : k === "prerequisite" ? "prerequisite" : "worksWith")}</span> — {t(k === "belongs-to" ? "belongsToHint" : k === "prerequisite" ? "prerequisiteHint" : "worksWithHint")}</dd>
          </div>
        ))}
      </dl>

      <ul id={textId} hidden={!asText} className="mt-4 space-y-1.5 rounded-xl bg-muted/50 p-4 text-sm">
        {m.relations.map((r, i) => (
          <li key={i} data-kind={r.kind} className="flex items-start gap-2"><span className="pt-2"><Swatch kind={r.kind} /></span><span>{sentence(r)}</span></li>
        ))}
      </ul>
    </section>
  );
}
