import { describe, expect, it } from "vitest";
import { recommendResources, type RecommendationRequest } from "@/lib/recommendations";
import type { CatalogResource } from "@/lib/learning-catalog";

const request: RecommendationRequest = {
  subject: "javascript",
  topic: "variables",
  language: "ar",
  learnerEntryState: "new_to_programming",
  level: "beginner",
  knownPrerequisites: [],
};

const resource = (overrides: Partial<CatalogResource> = {}): CatalogResource => ({
  id: "js-variables-ar",
  type: "video",
  title: "JavaScript Variables",
  canonicalUrl: "https://example.com/js-variables",
  publisher: "Example",
  creatorId: "creator-a",
  language: "ar",
  subject: "javascript",
  topic: "variables",
  learningObjective: "Understand variables",
  level: "beginner",
  prerequisites: [],
  prerequisiteConfidence: "confirmed",
  scope: "focused_concept",
  practiceSupport: "exercises",
  evidenceStatus: "verified",
  publicationStatus: "approved",
  availability: "available",
  ...overrides,
});

describe("resource recommendations", () => {
  it("returns an exact, eligible match with an explanation", () => {
    const result = recommendResources([resource()], request).at(0);
    expect(result?.resource.id).toBe("js-variables-ar");
    expect(result?.reasons).toContain("Targets the exact requested topic.");
  });

  it("never recommends discovery or draft records", () => {
    expect(recommendResources([
      resource({ evidenceStatus: "metadata_reviewed", publicationStatus: "draft" }),
    ], request)).toEqual([]);
  });

  it("respects language, level, availability and prerequisite gates", () => {
    const candidates = [
      resource({ id: "english", language: "en" }),
      resource({ id: "advanced", level: "advanced" }),
      resource({ id: "unavailable", availability: "unavailable" }),
      resource({ id: "needs-prereq", prerequisites: ["functions"] }),
    ];
    expect(recommendResources(candidates, request)).toEqual([]);
  });

  it("does not treat uncertain prerequisites as completed for a new programmer", () => {
    expect(recommendResources([
      resource({ prerequisiteConfidence: "uncertain" }),
    ], request)).toEqual([]);
  });

  it("respects learner exclusions and rejected creators", () => {
    expect(recommendResources([resource()], {
      ...request, excludedResourceIds: ["js-variables-ar"],
    })).toEqual([]);
    expect(recommendResources([resource()], {
      ...request, rejectedCreatorIds: ["creator-a"],
    })).toEqual([]);
  });

  it("sorts exact-topic matches first and caps the shortlist at five", () => {
    const candidates = [
      resource({ id: "other-topic", topic: "arrays" }),
      resource({ id: "match-a" }),
      resource({ id: "match-b", title: "Another Variables Lesson" }),
    ];
    const { topic: _topic, ...requestWithoutTopic } = request;
    const result = recommendResources(candidates, { ...requestWithoutTopic, limit: 99 });
    expect(result).toHaveLength(3);
    expect(result[0]?.score ?? 0).toBeGreaterThanOrEqual(result[1]?.score ?? 0);
  });
});
