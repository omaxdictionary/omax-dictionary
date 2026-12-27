/**
 * Structured learning-resource catalog foundation.
 *
 * This module is intentionally storage-agnostic: it can run with local seed data
 * today and be persisted by a future server-side repository without changing the
 * domain model. It does not import unreviewed research candidates.
 */

export type CatalogLanguage = "ar" | "en" | "multi" | "unknown";
export type LearnerLevel = "beginner" | "intermediate" | "advanced" | "unknown";
export type ResourceType = "video" | "article" | "documentation" | "interactive" | "other";
export type EvidenceStatus =
  | "discovered"
  | "metadata_reviewed"
  | "transcript_reviewed"
  | "partially_reviewed"
  | "technical_checked"
  | "fully_reviewed"
  | "verified"
  | "needs_review"
  | "stale"
  | "unavailable"
  | "rejected";
export type AvailabilityStatus = "available" | "unavailable" | "unknown";
export type PublicationStatus = "draft" | "in_review" | "approved" | "archived";

export interface CatalogCreator {
  id: string;
  name: string;
  aliases?: string[];
  channelUrl?: string;
  platform?: string;
  languages: CatalogLanguage[];
  subjects: string[];
  reviewStatus: PublicationStatus;
  notes?: string;
  lastCheckedAt?: string;
}

export interface CatalogCourse {
  id: string;
  creatorId: string;
  title: string;
  canonicalUrl: string;
  platform: string;
  language: CatalogLanguage;
  subject: string;
  learningOutcomes: string[];
  resourceIds: string[];
  level: LearnerLevel;
  prerequisites: string[];
  reviewStatus: PublicationStatus;
  lastCheckedAt?: string;
}

export interface CatalogResource {
  id: string;
  type: ResourceType;
  title: string;
  canonicalUrl: string;
  publisher: string;
  creatorId?: string;
  courseId?: string;
  language: CatalogLanguage;
  subject: string;
  topic: string;
  learningObjective: string;
  level: LearnerLevel;
  prerequisites: string[];
  prerequisiteConfidence: "confirmed" | "uncertain" | "unknown";
  scope: "overview" | "fundamentals" | "focused_concept" | "guided_project" | "reference" | "algorithms" | "practice";
  durationMinutes?: number;
  publishedAt?: string;
  updatedAt?: string;
  technology?: string;
  technologyVersion?: string;
  practiceSupport: "none" | "examples" | "exercises" | "project" | "quiz" | "repository";
  captionsAvailable?: boolean;
  transcriptAvailable?: boolean;
  evidenceStatus: EvidenceStatus;
  publicationStatus: PublicationStatus;
  availability: AvailabilityStatus;
  lastLinkCheckAt?: string;
}

export interface CatalogConcept {
  id: string;
  name: string;
  aliases: string[];
  subject: string;
  learningObjectives: string[];
  prerequisiteConceptIds: string[];
  relatedConceptIds: string[];
  masteryCriteria: string[];
  localization: { ar: PublicationStatus; en: PublicationStatus };
}

export interface CatalogLesson {
  id: string;
  title: string;
  language: CatalogLanguage;
  conceptIds: string[];
  learningObjectives: string[];
  prerequisiteIds: string[];
  resourceIds: string[];
  estimatedMinutes?: number;
  reviewStatus: PublicationStatus;
}

export interface CatalogExercise {
  id: string;
  lessonId: string;
  objective: string;
  prompt: string;
  difficulty: LearnerLevel;
  hints: string[];
  solutionExplanation?: string;
  language: CatalogLanguage;
  validationStatus: PublicationStatus;
}

export interface CatalogVisual {
  id: string;
  lessonId?: string;
  conceptId?: string;
  assetType: "diagram" | "screenshot" | "illustration" | "code_visual";
  provenance: string;
  purpose: string;
  altText: string;
  language: CatalogLanguage;
  rightsStatus: "owned" | "licensed" | "public_domain" | "pending" | "unknown";
  reviewStatus: PublicationStatus;
}

export interface LearningCatalog {
  creators: CatalogCreator[];
  courses: CatalogCourse[];
  resources: CatalogResource[];
  concepts: CatalogConcept[];
  lessons: CatalogLesson[];
  exercises: CatalogExercise[];
  visuals: CatalogVisual[];
}

export const emptyLearningCatalog: LearningCatalog = {
  creators: [],
  courses: [],
  resources: [],
  concepts: [],
  lessons: [],
  exercises: [],
  visuals: [],
};

const isNonEmpty = (value: string | undefined) => typeof value === "string" && value.trim().length > 0;
const isHttpsUrl = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

function duplicateIds<T extends { id: string }>(items: T[], label: string, errors: string[]) {
  const seen = new Set<string>();
  for (const item of items) {
    if (!isNonEmpty(item.id)) errors.push(`${label}: empty id`);
    else if (seen.has(item.id)) errors.push(`${label}: duplicate id ${item.id}`);
    seen.add(item.id);
  }
}

function checkReferences(
  sourceId: string,
  refs: string[],
  targetIds: Set<string>,
  label: string,
  errors: string[],
) {
  for (const ref of refs) {
    if (!targetIds.has(ref)) errors.push(`${label} ${sourceId}: unknown reference ${ref}`);
  }
}

/** Validate catalog integrity before publishing, importing, or persisting a batch. */
export function validateLearningCatalog(catalog: LearningCatalog): string[] {
  const errors: string[] = [];
  const collections = [
    ["creator", catalog.creators],
    ["course", catalog.courses],
    ["resource", catalog.resources],
    ["concept", catalog.concepts],
    ["lesson", catalog.lessons],
    ["exercise", catalog.exercises],
    ["visual", catalog.visuals],
  ] as const;

  for (const [label, items] of collections) duplicateIds(items as { id: string }[], label, errors);

  const creatorIds = new Set(catalog.creators.map((item) => item.id));
  const courseIds = new Set(catalog.courses.map((item) => item.id));
  const resourceIds = new Set(catalog.resources.map((item) => item.id));
  const conceptIds = new Set(catalog.concepts.map((item) => item.id));
  const lessonIds = new Set(catalog.lessons.map((item) => item.id));

  for (const creator of catalog.creators) {
    if (!isNonEmpty(creator.name)) errors.push(`creator ${creator.id}: missing name`);
    if (creator.channelUrl && !isHttpsUrl(creator.channelUrl)) errors.push(`creator ${creator.id}: channel URL must use HTTPS`);
    if (!creator.languages.length) errors.push(`creator ${creator.id}: language is required`);
  }

  for (const course of catalog.courses) {
    if (!creatorIds.has(course.creatorId)) errors.push(`course ${course.id}: unknown creator ${course.creatorId}`);
    if (!isHttpsUrl(course.canonicalUrl)) errors.push(`course ${course.id}: canonical URL must use HTTPS`);
    if (!isNonEmpty(course.title) || !isNonEmpty(course.subject)) errors.push(`course ${course.id}: title and subject are required`);
    checkReferences(course.id, course.resourceIds, resourceIds, "course", errors);
  }

  for (const resource of catalog.resources) {
    if (!isHttpsUrl(resource.canonicalUrl)) errors.push(`resource ${resource.id}: canonical URL must use HTTPS`);
    if (![resource.title, resource.publisher, resource.subject, resource.topic, resource.learningObjective].every(isNonEmpty)) {
      errors.push(`resource ${resource.id}: title, publisher, subject, topic and objective are required`);
    }
    if (resource.creatorId && !creatorIds.has(resource.creatorId)) errors.push(`resource ${resource.id}: unknown creator ${resource.creatorId}`);
    if (resource.courseId && !courseIds.has(resource.courseId)) errors.push(`resource ${resource.id}: unknown course ${resource.courseId}`);
    if (resource.durationMinutes !== undefined && (!Number.isFinite(resource.durationMinutes) || resource.durationMinutes <= 0)) {
      errors.push(`resource ${resource.id}: duration must be positive`);
    }
    if (resource.publishedAt && Number.isNaN(Date.parse(resource.publishedAt))) errors.push(`resource ${resource.id}: invalid publishedAt date`);
    if (resource.updatedAt && Number.isNaN(Date.parse(resource.updatedAt))) errors.push(`resource ${resource.id}: invalid updatedAt date`);
    if (resource.lastLinkCheckAt && Number.isNaN(Date.parse(resource.lastLinkCheckAt))) errors.push(`resource ${resource.id}: invalid lastLinkCheckAt date`);
    if (resource.publicationStatus === "approved" && resource.evidenceStatus !== "verified") {
      errors.push(`resource ${resource.id}: approved resources must have verified evidence`);
    }
    if (resource.availability === "unavailable" && resource.evidenceStatus === "verified") {
      errors.push(`resource ${resource.id}: unavailable resources cannot remain verified`);
    }
  }

  for (const concept of catalog.concepts) {
    if (!isNonEmpty(concept.name) || !isNonEmpty(concept.subject)) errors.push(`concept ${concept.id}: name and subject are required`);
    checkReferences(concept.id, concept.prerequisiteConceptIds, conceptIds, "concept prerequisite", errors);
    checkReferences(concept.id, concept.relatedConceptIds, conceptIds, "related concept", errors);
    if (concept.prerequisiteConceptIds.includes(concept.id)) errors.push(`concept ${concept.id}: cannot require itself`);
  }

  // Detect prerequisite cycles so curriculum order cannot become impossible.
  const graph = new Map(catalog.concepts.map((concept) => [concept.id, concept.prerequisiteConceptIds]));
  const state = new Map<string, "visiting" | "visited">();
  const visit = (id: string, path: string[]) => {
    if (state.get(id) === "visited") return;
    if (state.get(id) === "visiting") {
      errors.push(`concept prerequisite cycle: ${[...path, id].join(" -> ")}`);
      return;
    }
    state.set(id, "visiting");
    for (const prerequisite of graph.get(id) ?? []) if (graph.has(prerequisite)) visit(prerequisite, [...path, id]);
    state.set(id, "visited");
  };
  for (const id of graph.keys()) visit(id, []);

  for (const lesson of catalog.lessons) {
    checkReferences(lesson.id, lesson.conceptIds, conceptIds, "lesson concept", errors);
    checkReferences(lesson.id, lesson.resourceIds, resourceIds, "lesson resource", errors);
    checkReferences(lesson.id, lesson.prerequisiteIds, lessonIds, "lesson prerequisite", errors);
    if (lesson.estimatedMinutes !== undefined && (!Number.isFinite(lesson.estimatedMinutes) || lesson.estimatedMinutes <= 0)) {
      errors.push(`lesson ${lesson.id}: estimatedMinutes must be positive`);
    }
  }

  for (const exercise of catalog.exercises) {
    if (!lessonIds.has(exercise.lessonId)) errors.push(`exercise ${exercise.id}: unknown lesson ${exercise.lessonId}`);
    if (![exercise.objective, exercise.prompt].every(isNonEmpty)) errors.push(`exercise ${exercise.id}: objective and prompt are required`);
  }

  for (const visual of catalog.visuals) {
    if (!visual.lessonId && !visual.conceptId) errors.push(`visual ${visual.id}: must reference a lesson or concept`);
    if (visual.lessonId && !lessonIds.has(visual.lessonId)) errors.push(`visual ${visual.id}: unknown lesson ${visual.lessonId}`);
    if (visual.conceptId && !conceptIds.has(visual.conceptId)) errors.push(`visual ${visual.id}: unknown concept ${visual.conceptId}`);
    if (![visual.provenance, visual.purpose, visual.altText].every(isNonEmpty)) {
      errors.push(`visual ${visual.id}: provenance, purpose and alt text are required`);
    }
    if (visual.reviewStatus === "approved" && visual.rightsStatus === "pending") {
      errors.push(`visual ${visual.id}: rights must be resolved before approval`);
    }
  }

  return errors;
}

/** Only fully reviewed, approved, available items may enter the verified recommendation pool. */
export function isRecommendationEligible(resource: CatalogResource): boolean {
  return resource.publicationStatus === "approved"
    && resource.evidenceStatus === "verified"
    && resource.availability === "available"
    && resource.level !== "unknown"
    && resource.language !== "unknown";
}
