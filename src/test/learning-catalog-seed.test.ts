import { describe, expect, it } from "vitest";
import { initialLearningCatalog, initialLearningCatalogValidation } from "@/lib/learning-catalog-seed";
import { isRecommendationEligible } from "@/lib/learning-catalog";

describe("researched discovery catalog seed", () => {
  it("contains a structurally valid cross-subject shortlist", () => {
    expect(initialLearningCatalogValidation).toEqual([]);
    expect(initialLearningCatalog.resources.length).toBeGreaterThanOrEqual(20);
    const subjects = new Set(initialLearningCatalog.resources.map((resource) => resource.subject));
    for (const subject of ["python", "javascript", "html", "html-css", "csharp", "cpp", "algorithms"]) {
      expect(subjects.has(subject)).toBe(true);
    }
  });

  it("keeps every discovery record out of live recommendations until editorial approval", () => {
    expect(initialLearningCatalog.resources.every((resource) => !isRecommendationEligible(resource))).toBe(true);
    expect(initialLearningCatalog.resources.every((resource) => resource.publicationStatus === "draft")).toBe(true);
  });

  it("preserves unique creator and resource identifiers", () => {
    expect(new Set(initialLearningCatalog.creators.map((creator) => creator.id)).size).toBe(initialLearningCatalog.creators.length);
    expect(new Set(initialLearningCatalog.resources.map((resource) => resource.id)).size).toBe(initialLearningCatalog.resources.length);
  });
});
