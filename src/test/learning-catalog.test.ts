import { describe, expect, it } from "vitest";
import {
  emptyLearningCatalog,
  isRecommendationEligible,
  validateLearningCatalog,
  type CatalogConcept,
  type CatalogCreator,
  type CatalogResource,
} from "@/lib/learning-catalog";

const creator: CatalogCreator = {
  id: "creator-ar-1",
  name: "Example Educator",
  languages: ["ar"],
  subjects: ["javascript"],
  reviewStatus: "in_review",
};

const resource: CatalogResource = {
  id: "resource-js-variable",
  type: "video",
  title: "JavaScript Variables",
  canonicalUrl: "https://example.com/javascript-variables",
  publisher: "Example Educator",
  creatorId: creator.id,
  language: "en",
  subject: "javascript",
  topic: "variables",
  learningObjective: "Understand variable declarations",
  level: "beginner",
  prerequisites: [],
  prerequisiteConfidence: "confirmed",
  scope: "focused_concept",
  practiceSupport: "examples",
  evidenceStatus: "verified",
  publicationStatus: "approved",
  availability: "available",
};

describe("learning catalog validation", () => {
  it("accepts an empty catalog as a valid starting state", () => {
    expect(validateLearningCatalog(emptyLearningCatalog)).toEqual([]);
  });

  it("accepts a fully linked, verified resource", () => {
    expect(validateLearningCatalog({
      ...emptyLearningCatalog,
      creators: [creator],
      resources: [resource],
    })).toEqual([]);
  });

  it("rejects insecure URLs and missing creator references", () => {
    const invalid = {
      ...resource,
      canonicalUrl: "http://example.com/video",
      creatorId: "missing-creator",
    };
    const errors = validateLearningCatalog({
      ...emptyLearningCatalog,
      resources: [invalid],
    });
    expect(errors).toContain("resource resource-js-variable: canonical URL must use HTTPS");
    expect(errors).toContain("resource resource-js-variable: unknown creator missing-creator");
  });

  it("does not allow an approved resource without verified evidence", () => {
    const unverified = { ...resource, evidenceStatus: "metadata_reviewed" as const };
    expect(validateLearningCatalog({
      ...emptyLearningCatalog,
      creators: [creator],
      resources: [unverified],
    })).toContain("resource resource-js-variable: approved resources must have verified evidence");
  });

  it("detects duplicate IDs and broken curriculum references", () => {
    const concept: CatalogConcept = {
      id: "variables",
      name: "Variables",
      aliases: [],
      subject: "javascript",
      learningObjectives: ["Declare and read variables"],
      prerequisiteConceptIds: ["missing"],
      relatedConceptIds: [],
      masteryCriteria: ["Correctly declare a variable"],
      localization: { ar: "draft", en: "draft" },
    };
    const errors = validateLearningCatalog({
      ...emptyLearningCatalog,
      creators: [creator, creator],
      concepts: [concept],
      lessons: [{
        id: "lesson-1",
        title: "Variables",
        language: "en",
        conceptIds: ["variables"],
        learningObjectives: ["Understand variables"],
        prerequisiteIds: [],
        resourceIds: ["missing-resource"],
        reviewStatus: "draft",
      }],
    });
    expect(errors.some((error) => error.includes("duplicate id creator-ar-1"))).toBe(true);
    expect(errors).toContain("concept prerequisite variables: unknown reference missing");
    expect(errors).toContain("lesson resource lesson-1: unknown reference missing-resource");
  });

  it("rejects prerequisite cycles", () => {
    const a: CatalogConcept = {
      id: "a", name: "A", aliases: [], subject: "python", learningObjectives: [],
      prerequisiteConceptIds: ["b"], relatedConceptIds: [], masteryCriteria: [],
      localization: { ar: "draft", en: "draft" },
    };
    const b: CatalogConcept = { ...a, id: "b", name: "B", prerequisiteConceptIds: ["a"] };
    expect(validateLearningCatalog({
      ...emptyLearningCatalog,
      concepts: [a, b],
    }).some((error) => error.includes("cycle"))).toBe(true);
  });

  it("keeps unreviewed and unavailable resources out of recommendations", () => {
    expect(isRecommendationEligible({ ...resource, evidenceStatus: "metadata_reviewed" })).toBe(false);
    expect(isRecommendationEligible({ ...resource, availability: "unavailable" })).toBe(false);
    expect(isRecommendationEligible(resource)).toBe(true);
  });
});
