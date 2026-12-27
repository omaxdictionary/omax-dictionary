import {
  isRecommendationEligible,
  type CatalogResource,
  type CatalogLanguage,
  type LearnerLevel,
} from "./learning-catalog";

export type LearnerEntryState = "new_to_programming" | "new_to_language" | "new_to_topic";

export interface RecommendationRequest {
  subject: string;
  topic?: string;
  language: Exclude<CatalogLanguage, "unknown">;
  learnerEntryState: LearnerEntryState;
  level: Exclude<LearnerLevel, "unknown">;
  knownPrerequisites?: string[];
  requestedType?: CatalogResource["type"];
  timeBudgetMinutes?: number;
  excludedResourceIds?: string[];
  rejectedCreatorIds?: string[];
  limit?: number;
}

export interface ResourceRecommendation {
  resource: CatalogResource;
  score: number;
  reasons: string[];
  limitations: string[];
}

const levelRank: Record<Exclude<LearnerLevel, "unknown">, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
};

function languageMatches(resource: CatalogResource, requested: RecommendationRequest["language"]) {
  return resource.language === requested || resource.language === "multi";
}

function prerequisitesSatisfied(resource: CatalogResource, request: RecommendationRequest) {
  if (resource.prerequisiteConfidence === "unknown") {
    return request.learnerEntryState !== "new_to_programming" && request.level !== "beginner";
  }
  if (resource.prerequisiteConfidence === "uncertain") {
    return request.learnerEntryState === "new_to_topic" && request.level !== "beginner";
  }
  const known = new Set(request.knownPrerequisites ?? []);
  return resource.prerequisites.every((prerequisite) => known.has(prerequisite));
}

function scoreResource(resource: CatalogResource, request: RecommendationRequest): ResourceRecommendation {
  let score = 0;
  const reasons: string[] = [];
  const limitations: string[] = [];

  if (resource.subject === request.subject) {
    score += 40;
    reasons.push("Matches the requested subject.");
  }
  if (request.topic && resource.topic === request.topic) {
    score += 25;
    reasons.push("Targets the exact requested topic.");
  }
  if (languageMatches(resource, request.language)) {
    score += 15;
    reasons.push("Matches the requested teaching language.");
  }
  if (resource.level === request.level) {
    score += 10;
    reasons.push("Matches the learner's stated level.");
  } else if (levelRank[resource.level as Exclude<LearnerLevel, "unknown">] < levelRank[request.level]) {
    score += 6;
    reasons.push("Provides a useful review at a more foundational level.");
  }
  if (request.requestedType && resource.type === request.requestedType) {
    score += 5;
    reasons.push("Matches the requested resource format.");
  }
  if (resource.practiceSupport !== "none") {
    score += 3;
    reasons.push("Includes examples or practice support.");
  }
  if (request.timeBudgetMinutes && resource.durationMinutes && resource.durationMinutes <= request.timeBudgetMinutes) {
    score += 2;
    reasons.push("Fits the requested time budget.");
  } else if (request.timeBudgetMinutes && resource.durationMinutes && resource.durationMinutes > request.timeBudgetMinutes) {
    limitations.push("Longer than the requested time budget.");
  }
  if (resource.evidenceStatus !== "verified") limitations.push("Not yet technically verified; excluded from live recommendations.");
  return { resource, score, reasons, limitations };
}

/**
 * Returns only approved, verified, available resources. Discovery candidates
 * remain visible to editorial tooling but can never leak into learner results.
 */
export function recommendResources(
  resources: CatalogResource[],
  request: RecommendationRequest,
): ResourceRecommendation[] {
  const excluded = new Set(request.excludedResourceIds ?? []);
  const rejectedCreators = new Set(request.rejectedCreatorIds ?? []);
  const limit = Math.max(1, Math.min(request.limit ?? 3, 5));

  return resources
    .filter((resource) => isRecommendationEligible(resource))
    .filter((resource) => !excluded.has(resource.id))
    .filter((resource) => !resource.creatorId || !rejectedCreators.has(resource.creatorId))
    .filter((resource) => resource.subject === request.subject)
    .filter((resource) => !request.topic || resource.topic === request.topic)
    .filter((resource) => languageMatches(resource, request.language))
    .filter((resource) => levelRank[resource.level as Exclude<LearnerLevel, "unknown">] <= levelRank[request.level])
    .filter((resource) => !request.requestedType || resource.type === request.requestedType)
    .filter((resource) => prerequisitesSatisfied(resource, request))
    .map((resource) => scoreResource(resource, request))
    .sort((a, b) => b.score - a.score || a.resource.title.localeCompare(b.resource.title))
    .slice(0, limit);
}
