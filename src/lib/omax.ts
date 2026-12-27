import { termBySlug, type L, type Term } from "./data";

export const OMAX_SECTIONS = ["summary", "explanation", "deep", "analogy", "example", "useCases", "mistakes"] as const;
export type OmaxSection = (typeof OMAX_SECTIONS)[number];
export type OmaxSearch = { term?: string; section?: OmaxSection };

/** Only valid dictionary context enters the Omax route; arbitrary query text is ignored. */
export function validateOmaxSearch(search: Record<string, unknown>): OmaxSearch {
  const term = typeof search["term"] === "string" && termBySlug(search["term"]) ? search["term"] : undefined;
  const section = typeof search["section"] === "string" && OMAX_SECTIONS.includes(search["section"] as OmaxSection)
    ? search["section"] as OmaxSection
    : undefined;
  return { ...(term ? { term } : {}), ...(term && section ? { section } : {}) };
}

/** Resolve the exact local term section shared with Omax. No network or model call is involved. */
export function getOmaxContext(termSlug: string | undefined, section: OmaxSection | undefined, pickText: (value: L) => string) {
  const term = termSlug ? termBySlug(termSlug) : undefined;
  if (!term) return null;
  const selected = section ?? "summary";
  const text = sectionText(term, selected, pickText);
  if (!text) return null;
  return { term, section: selected, text };
}

function sectionText(term: Term, section: OmaxSection, pickText: (value: L) => string): string {
  switch (section) {
    case "summary": return `${term.title}. ${pickText(term.summary)}`;
    case "explanation": return pickText(term.simple ?? term.explanation);
    case "deep": return term.deep ? pickText(term.deep) : "";
    case "analogy": return term.analogy ? pickText(term.analogy) : "";
    case "example": return pickText(term.example);
    case "useCases": return (term.useCases ?? []).map(pickText).join("\n");
    case "mistakes": return (term.mistakes ?? []).map(pickText).join("\n");
  }
}
