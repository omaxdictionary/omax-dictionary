// Pure, testable domain logic: scoping, ordering, relationship map and data validation.
import type { CSSProperties } from "react";
import { categories as allCats, terms as allTerms, type Category, type Level, type T2, type Term } from "./data";

export type SortMode = "all" | "beginner" | "important" | "popular";
export const SORT_MODES: SortMode[] = ["all", "beginner", "important", "popular"];
export type RelationKind = "belongs-to" | "prerequisite" | "works-with";

const levelRank: Record<Level, number> = { beginner: 0, intermediate: 1, advanced: 2 };
const byOrder = (a: { order?: number }, b: { order?: number }) => (a.order ?? 999) - (b.order ?? 999);

export const catById = (id: string, cats: Category[] = allCats) => cats.find((c) => c.id === id);

/** Top-level domains that actually contain terms (never shows empty domains). */
export function domains(cats: Category[] = allCats, ts: Term[] = allTerms): Category[] {
  return cats.filter((c) => !c.parent && ts.some((t) => t.category === c.id)).sort(byOrder);
}

/** Subcategories of a domain that contain at least one term. */
export function subcategoriesOf(domainId: string, cats: Category[] = allCats, ts: Term[] = allTerms): Category[] {
  return cats.filter((c) => c.parent === domainId && ts.some((t) => t.category === domainId && t.subcategory === c.id)).sort(byOrder);
}

/** Terms belonging to one domain only (optionally one subcategory). */
export function termsInDomain(domainId: string, sub?: string, ts: Term[] = allTerms): Term[] {
  return ts.filter((t) => t.category === domainId && (!sub || t.subcategory === sub));
}

const tie = (a: Term, b: Term) => byOrder(a, b) || levelRank[a.level] - levelRank[b.level] || a.title.localeCompare(b.title);

/** Prerequisites first (topological), then curated order, level and title. Prereqs outside the list are ignored. */
export function beginnerOrder(list: Term[]): Term[] {
  const inList = new Set(list.map((t) => t.slug));
  const pending = new Map(list.map((t) => [t.slug, new Set((t.prereqs ?? []).filter((p) => inList.has(p) && p !== t.slug))]));
  const out: Term[] = [];
  let rest = [...list];
  while (rest.length) {
    const ready = rest.filter((t) => pending.get(t.slug)!.size === 0).sort(tie);
    // A cycle should never reach users (validateData catches it), but never loop forever.
    const next = ready[0] ?? [...rest].sort(tie)[0]!;
    out.push(next);
    rest = rest.filter((t) => t !== next);
    for (const s of pending.values()) s.delete(next.slug);
  }
  return out;
}

export function sortTerms(list: Term[], mode: SortMode): Term[] {
  const base = beginnerOrder(list);
  if (mode === "beginner") return base;
  if (mode === "all") return [...list].sort(tie);
  const key = mode === "important" ? "importance" : "popularity";
  // Stable sort keeps beginner order as the tie-breaker; terms without curated metadata go last.
  return [...base].sort((a, b) => (b[key] ?? 0) - (a[key] ?? 0));
}

// ---------- Relationship map ----------
export interface MapNode { kind: "domain" | "sub" | "term"; id: string; name: T2 | string; note?: T2 }
export interface Relation { kind: RelationKind; from: MapNode; to: MapNode; note?: T2 }
export interface DomainMap {
  domain: Category;
  branches: { sub: Category; terms: { term: Term; prereqs: Term[] }[] }[];
  loose: { term: Term; prereqs: Term[] }[];
  learnFirst: Category[];
  worksWith: { cat: Category; note: T2 }[];
  relations: Relation[];
}

export function domainMap(domainId: string, cats: Category[] = allCats, ts: Term[] = allTerms): DomainMap | null {
  const domain = catById(domainId, cats);
  if (!domain || domain.parent) return null;
  const bySlug = (s: string) => ts.find((t) => t.slug === s);
  const node = (t: Term): MapNode => ({ kind: "term", id: t.slug, name: t.title });
  const catNode = (c: Category): MapNode => ({ kind: c.parent ? "sub" : "domain", id: c.id, name: c.name, ...(c.desc ? { note: c.desc } : {}) });
  const entry = (t: Term) => ({ term: t, prereqs: (t.prereqs ?? []).map(bySlug).filter((x): x is Term => !!x) });
  const ordered = beginnerOrder(termsInDomain(domainId, undefined, ts));
  const subs = subcategoriesOf(domainId, cats, ts);
  const branches = subs.map((sub) => ({ sub, terms: ordered.filter((t) => t.subcategory === sub.id).map(entry) }));
  const loose = ordered.filter((t) => !t.subcategory || !subs.some((s) => s.id === t.subcategory)).map(entry);
  const learnFirst = (domain.prereqs ?? []).map((id) => catById(id, cats)).filter((c): c is Category => !!c);
  const worksWith = (domain.worksWith ?? []).flatMap((w) => { const c = catById(w.id, cats); return c ? [{ cat: c, note: w.note }] : []; });

  const relations: Relation[] = [];
  for (const b of branches) {
    relations.push({ kind: "belongs-to", from: catNode(b.sub), to: catNode(domain), ...(b.sub.desc ? { note: b.sub.desc } : {}) });
    // Skip "HTML belongs to HTML": a term that names its own subtopic adds no information.
    for (const e of b.terms) if (e.term.title !== b.sub.name.en) relations.push({ kind: "belongs-to", from: node(e.term), to: catNode(b.sub) });
  }
  for (const e of loose) relations.push({ kind: "belongs-to", from: node(e.term), to: catNode(domain) });
  for (const e of [...branches.flatMap((b) => b.terms), ...loose]) for (const p of e.prereqs) relations.push({ kind: "prerequisite", from: node(p), to: node(e.term) });
  for (const c of learnFirst) relations.push({ kind: "prerequisite", from: catNode(c), to: catNode(domain) });
  for (const w of worksWith) relations.push({ kind: "works-with", from: catNode(domain), to: catNode(w.cat), note: w.note });
  return { domain, branches, loose, learnFirst, worksWith, relations };
}

// ---------- Accent colors ----------
/** CSS custom properties for a category's accent; subcategories inherit from their domain. */
export function accentStyle(c: Category | undefined, cats: Category[] = allCats): CSSProperties {
  const parent = c?.parent ? catById(c.parent, cats) : undefined;
  const a = c?.accent ?? parent?.accent;
  if (!a) return {};
  const a2 = c?.accent ? (c.accent2 ?? c.accent) : (parent?.accent2 ?? a);
  return { "--dom": `var(--dom-${a})`, "--dom2": `var(--dom-${a2})` } as CSSProperties;
}

// ---------- Validation ----------
/** Returns human-readable problems; an empty list means the data is consistent. */
export function validateData(cats: Category[] = allCats, ts: Term[] = allTerms): string[] {
  const errs: string[] = [];
  const ids = new Set<string>();
  for (const c of cats) { if (ids.has(c.id)) errs.push(`duplicate category ${c.id}`); ids.add(c.id); }
  const slugs = new Set<string>();
  for (const t of ts) { if (slugs.has(t.slug)) errs.push(`duplicate term ${t.slug}`); slugs.add(t.slug); }
  for (const c of cats) {
    if (c.parent) {
      const p = catById(c.parent, cats);
      if (!p) errs.push(`${c.id}: unknown parent ${c.parent}`);
      else if (p.parent) errs.push(`${c.id}: parent ${c.parent} is not a domain`);
    } else if (!c.accent) errs.push(`${c.id}: domain without accent`);
    for (const id of c.prereqs ?? []) if (!ids.has(id) || id === c.id) errs.push(`${c.id}: bad prerequisite domain ${id}`);
    for (const w of c.worksWith ?? []) if (!ids.has(w.id) || w.id === c.id) errs.push(`${c.id}: bad works-with ${w.id}`);
  }
  for (const t of ts) {
    const c = catById(t.category, cats);
    if (!c) errs.push(`${t.slug}: unknown category ${t.category}`);
    else if (c.parent) errs.push(`${t.slug}: category must be a domain`);
    if (t.subcategory) {
      const s = catById(t.subcategory, cats);
      if (!s) errs.push(`${t.slug}: unknown subcategory ${t.subcategory}`);
      else if (s.parent !== t.category) errs.push(`${t.slug}: subcategory ${t.subcategory} is not in ${t.category}`);
    }
    for (const p of t.prereqs ?? []) if (!slugs.has(p) || p === t.slug) errs.push(`${t.slug}: bad prerequisite ${p}`);
    for (const r of t.related) if (!slugs.has(r)) errs.push(`${t.slug}: unknown related ${r}`);
    for (const k of ["importance", "popularity"] as const) { const v = t[k]; if (v !== undefined && ![1, 2, 3].includes(v)) errs.push(`${t.slug}: ${k} out of range`); }
  }
  // Prerequisite cycles (term level)
  const graph = new Map(ts.map((t) => [t.slug, t.prereqs ?? []]));
  const state = new Map<string, 1 | 2>();
  const visit = (s: string, path: string[]): void => {
    if (state.get(s) === 2) return;
    if (state.get(s) === 1) { errs.push(`prerequisite cycle: ${[...path, s].join(" -> ")}`); return; }
    state.set(s, 1);
    for (const p of graph.get(s) ?? []) visit(p, [...path, s]);
    state.set(s, 2);
  };
  for (const s of graph.keys()) visit(s, []);
  return errs;
}
