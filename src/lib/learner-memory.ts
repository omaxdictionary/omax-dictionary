/**
 * Storage-neutral learner memory contracts and privacy guards.
 *
 * This module does not persist, transmit, or retrieve data. A future repository
 * must enforce account isolation and user controls on the server (RLS/authorization).
 */

export type MemorySource = "explicit_user_statement" | "repeated_observation" | "system_summary";
export type MemoryConfidence = "high" | "medium" | "low";
export type MemoryStatus = "active" | "superseded" | "disputed";
export type MemoryCategory =
  | "learning_language"
  | "explanation_style"
  | "learning_goal"
  | "current_subject"
  | "tool_preference"
  | "concept_misconception"
  | "accessibility_preference"
  | "active_project";

export interface LearnerMemoryItem {
  id: string;
  accountId: string;
  category: MemoryCategory;
  value: string;
  source: MemorySource;
  sourceConversationId?: string;
  confidence: MemoryConfidence;
  status: MemoryStatus;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
  reviewAfter?: string;
}

export type ConceptProgressState =
  | "unseen"
  | "introduced"
  | "practicing"
  | "demonstrated_with_help"
  | "demonstrated_independently"
  | "needs_review";

export interface ConceptProgressEvidence {
  activityId: string;
  kind: "question" | "exercise" | "project" | "explanation_check";
  outcome: "incorrect" | "partial" | "correct_with_help" | "correct_independently";
  recordedAt: string;
  confidence: MemoryConfidence;
}

export interface ConceptProgress {
  accountId: string;
  subject: string;
  conceptId: string;
  state: ConceptProgressState;
  evidence: ConceptProgressEvidence[];
  lastPracticedAt?: string;
  nextReviewAt?: string;
  updatedAt: string;
}

export interface ConversationSummary {
  conversationId: string;
  version: number;
  title: string;
  learnerGoal?: string;
  conceptsExplained: string[];
  conceptsDemonstrated: string[];
  recurringMisconceptions: string[];
  relevantDecisions: string[];
  projectState?: string;
  unresolvedQuestions: string[];
  nextAction?: string;
  sourceConfidence: MemoryConfidence;
  createdAt: string;
  updatedAt: string;
}

const blockedCategories = new Set([
  "health", "medical", "identity", "religion", "politics", "sexuality",
  "precise_location", "financial", "credentials", "password", "secret",
]);

const secretPatterns = [
  /\bsk-[A-Za-z0-9_-]{12,}\b/i,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/i,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i,
  /\b(?:password|api[_ -]?key|access[_ -]?token|secret)\s*[:=]\s*\S+/i,
];

/** Reject secret-like values and explicitly disallowed personal categories. */
export function isSafeMemoryCandidate(input: {
  category: string;
  value: string;
  source: MemorySource;
  confidence: MemoryConfidence;
}): boolean {
  if (blockedCategories.has(input.category.toLowerCase())) return false;
  if (!input.value.trim() || input.value.length > 500) return false;
  if (secretPatterns.some((pattern) => pattern.test(input.value))) return false;
  if (input.source === "system_summary" || input.confidence === "low") return false;
  return true;
}

/** Only explicit statements or repeated, high-confidence learning patterns may persist. */
export function canPersistMemoryItem(item: LearnerMemoryItem): boolean {
  return item.status === "active"
    && isSafeMemoryCandidate(item)
    && (item.source === "explicit_user_statement"
      || (item.source === "repeated_observation" && item.confidence === "high"));
}

/**
 * Merge a correction without erasing provenance. New explicit statements win;
 * older conflicting records are returned as superseded for an audit trail.
 */
export function resolveMemoryConflict(
  existing: LearnerMemoryItem,
  incoming: LearnerMemoryItem,
): { current: LearnerMemoryItem; superseded?: LearnerMemoryItem } {
  const incomingWins = incoming.source === "explicit_user_statement"
    || (existing.source !== "explicit_user_statement" && Date.parse(incoming.updatedAt) >= Date.parse(existing.updatedAt));
  if (!incomingWins) return { current: existing };
  return {
    current: incoming,
    superseded: { ...existing, status: "superseded" },
  };
}

/** Mastery requires multiple independent evidence events, not a single correct answer. */
export function deriveConceptProgressState(
  evidence: ConceptProgressEvidence[],
): ConceptProgressState {
  if (!evidence.length) return "unseen";
  const independent = evidence.filter((item, index, all) =>
    item.outcome === "correct_independently"
    && all.findIndex((candidate) => candidate.activityId === item.activityId) === index,
  );
  const assisted = evidence.some((item) => item.outcome === "correct_with_help");
  const partial = evidence.some((item) => item.outcome === "partial");
  const incorrect = evidence.some((item) => item.outcome === "incorrect");
  if (independent.length >= 2) return "demonstrated_independently";
  if (independent.length === 1) return "practicing";
  if (assisted) return "demonstrated_with_help";
  if (partial || incorrect) return "needs_review";
  return "introduced";
}
