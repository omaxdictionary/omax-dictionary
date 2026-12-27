import { describe, expect, it } from "vitest";
import { categories, comparisons, paths, terms, termBySlug, type Category, type Term } from "@/lib/data";
import { beginnerOrder, domainMap, domains, sortTerms, subcategoriesOf, termsInDomain, validateData } from "@/lib/domain";

const slugs = (ts: Term[]) => ts.map((t) => t.slug);

describe("data validation", () => {
  it("current data has no broken references, bad subcategories or cycles", () => {
    expect(validateData()).toEqual([]);
  });
  it("detects a prerequisite cycle", () => {
    const base = termBySlug("variable")!;
    const a: Term = { ...base, slug: "a", related: [], prereqs: ["b"] };
    const b: Term = { ...base, slug: "b", related: [], prereqs: ["a"] };
    expect(validateData(categories, [a, b]).some((e) => e.includes("cycle"))).toBe(true);
  });
  it("rejects a term whose subcategory belongs to another domain", () => {
    const bad: Term = { ...termBySlug("html")!, subcategory: "python-core" };
    expect(validateData(categories, [bad, ...terms.filter((t) => t.slug !== "html")]).some((e) => e.startsWith("html:"))).toBe(true);
  });
});

describe("backward compatibility", () => {
  it("keeps every original term slug", () => {
    for (const s of ["variable", "function", "scope", "closure", "callback", "promise", "http", "api", "array", "hash-map"]) expect(termBySlug(s)).toBeDefined();
  });
  it("keeps the original category ids as top-level domains", () => {
    const ids = domains().map((d) => d.id);
    for (const id of ["basics", "js", "web", "data"]) expect(ids).toContain(id);
  });
  it("paths and comparisons still point at existing terms", () => {
    for (const p of paths) for (const s of p.steps) expect(termBySlug(s)).toBeDefined();
    for (const c of comparisons) { expect(termBySlug(c.a)).toBeDefined(); expect(termBySlug(c.b)).toBeDefined(); }
  });
});

describe("domain scoping", () => {
  it("Python shows only Python terms, no web terms", () => {
    const py = slugs(termsInDomain("python"));
    expect(py.sort()).toEqual(["pip", "python", "python-list"]);
    expect(py).not.toContain("html");
  });
  it("a subcategory narrows to its own terms", () => {
    expect(slugs(termsInDomain("web", "web-html"))).toEqual(["html"]);
    expect(slugs(termsInDomain("python", "python-tools"))).toEqual(["pip"]);
  });
  it("never lists empty domains or empty subcategories", () => {
    const cats: Category[] = [...categories, { id: "empty", name: { en: "Empty", ar: "فارغ" }, icon: "x", accent: "web" }, { id: "web-empty", parent: "web", name: { en: "E", ar: "E" }, icon: "x" }];
    expect(domains(cats).map((d) => d.id)).not.toContain("empty");
    expect(subcategoriesOf("web", cats).map((s) => s.id)).not.toContain("web-empty");
  });
});

describe("filter ordering", () => {
  it("beginner order puts prerequisites first", () => {
    const web = slugs(beginnerOrder(termsInDomain("web")));
    expect(web.indexOf("html")).toBeLessThan(web.indexOf("css"));
    expect(web.indexOf("http")).toBeLessThan(web.indexOf("api"));
    expect(slugs(beginnerOrder(termsInDomain("js")))).toEqual(["scope", "callback", "closure", "promise"]);
  });
  it("beginner order respects prerequisites even when curated order says otherwise", () => {
    const base = termBySlug("variable")!;
    const x: Term = { ...base, slug: "x", order: 1, prereqs: ["y"] };
    const y: Term = { ...base, slug: "y", order: 5 };
    expect(slugs(beginnerOrder([x, y]))).toEqual(["y", "x"]);
  });
  it("most important uses curated importance, missing metadata last", () => {
    const base = termBySlug("variable")!;
    const { importance: _drop, ...noImp } = base;
    const list: Term[] = [{ ...noImp, slug: "none" }, { ...base, slug: "low", importance: 1 }, { ...base, slug: "high", importance: 3 }];
    expect(slugs(sortTerms(list, "important"))).toEqual(["high", "low", "none"]);
  });
  it("most popular uses curated popularity", () => {
    // All three Python terms are curated popularity 3, so beginner order breaks the tie.
    expect(slugs(sortTerms(termsInDomain("python"), "popular"))).toEqual(["python", "python-list", "pip"]);
    expect(slugs(sortTerms(termsInDomain("js"), "popular"))).toEqual(["callback", "promise", "scope", "closure"]);
  });
});

describe("relationship map", () => {
  it("web: HTML/CSS belong to Web Development, JavaScript is works-with, HTML comes before CSS", () => {
    const m = domainMap("web")!;
    expect(m.branches.map((b) => b.sub.id)).toEqual(["web-html", "web-css", "web-network"]);
    const has = (kind: string, from: string, to: string) => m.relations.some((r) => r.kind === kind && r.from.id === from && r.to.id === to);
    expect(has("belongs-to", "web-html", "web")).toBe(true);
    expect(has("belongs-to", "web-css", "web")).toBe(true);
    expect(has("prerequisite", "html", "css")).toBe(true);
    expect(has("works-with", "web", "js")).toBe(true);
    expect(has("belongs-to", "js", "web")).toBe(false);
  });
  it("domain prerequisites appear as prerequisite relations", () => {
    const m = domainMap("python")!;
    expect(m.learnFirst.map((c) => c.id)).toEqual(["basics"]);
    expect(m.relations.some((r) => r.kind === "prerequisite" && r.from.id === "basics" && r.to.id === "python")).toBe(true);
  });
  it("returns null for subcategories and unknown ids", () => {
    expect(domainMap("web-html")).toBeNull();
    expect(domainMap("nope")).toBeNull();
  });
});
