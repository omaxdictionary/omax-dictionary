/**
 * Privacy-aware resource and creator feedback primitives.
 * No collection, persistence, or public display is implemented here.
 */

export type FeedbackTargetType = "resource" | "creator";
export type FeedbackStatus = "submitted" | "needs_review" | "moderated" | "rejected";

export interface LearningFeedback {
  id: string;
  accountId: string;
  targetType: FeedbackTargetType;
  targetId: string;
  usefulness: 1 | 2 | 3 | 4 | 5;
  clarity?: 1 | 2 | 3 | 4 | 5;
  technicalAccuracyConcern?: boolean;
  levelFit?: "too_easy" | "right_level" | "too_advanced" | "unsure";
  practiceHelpfulness?: "helpful" | "not_helpful" | "not_applicable";
  issueCategory?: "outdated" | "incorrect" | "broken_link" | "accessibility" | "other";
  comment?: string;
  status: FeedbackStatus;
  createdAt: string;
}

export interface FeedbackAggregate {
  targetType: FeedbackTargetType;
  targetId: string;
  sampleSize: number;
  averageUsefulness: number | null;
  averageClarity: number | null;
  crowdSignalEligible: boolean;
  unresolvedTechnicalReports: number;
  label: "not_enough_feedback" | "crowd_signal_available";
}

export const MIN_INDEPENDENT_FEEDBACK = 10;

function isRating(value: number | undefined): value is 1 | 2 | 3 | 4 | 5 {
  return value !== undefined && Number.isInteger(value) && value >= 1 && value <= 5;
}

/** Aggregate only one valid, non-rejected record per independent account. */
export function aggregateFeedback(
  feedback: LearningFeedback[],
  targetType: FeedbackTargetType,
  targetId: string,
  minimumSample = MIN_INDEPENDENT_FEEDBACK,
): FeedbackAggregate {
  const seenAccounts = new Set<string>();
  const accepted: LearningFeedback[] = [];

  for (const item of feedback) {
    if (item.targetType !== targetType || item.targetId !== targetId) continue;
    if (item.status === "rejected" || !item.accountId || !isRating(item.usefulness)) continue;
    if (seenAccounts.has(item.accountId)) continue;
    seenAccounts.add(item.accountId);
    accepted.push(item);
  }

  const usefulness = accepted.map((item) => item.usefulness);
  const clarity = accepted.flatMap((item) => isRating(item.clarity) ? [item.clarity] : []);
  const average = (values: number[]) => values.length
    ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) / 100
    : null;
  const unresolvedTechnicalReports = accepted.filter((item) =>
    item.technicalAccuracyConcern === true
    || item.issueCategory === "incorrect"
    || item.issueCategory === "outdated",
  ).length;
  const crowdSignalEligible = accepted.length >= Math.max(1, minimumSample);

  return {
    targetType,
    targetId,
    sampleSize: accepted.length,
    averageUsefulness: crowdSignalEligible ? average(usefulness) : null,
    averageClarity: crowdSignalEligible ? average(clarity) : null,
    crowdSignalEligible,
    unresolvedTechnicalReports,
    label: crowdSignalEligible ? "crowd_signal_available" : "not_enough_feedback",
  };
}

/** A feedback record is a report, not proof; technical concerns require editorial review. */
export function requiresEditorialReview(item: LearningFeedback): boolean {
  return item.technicalAccuracyConcern === true
    || item.issueCategory === "incorrect"
    || item.issueCategory === "outdated"
    || item.issueCategory === "broken_link";
}
