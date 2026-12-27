import { describe, expect, it } from "vitest";
import {
  aggregateFeedback,
  MIN_INDEPENDENT_FEEDBACK,
  requiresEditorialReview,
  type LearningFeedback,
} from "@/lib/learning-feedback";

const feedback = (index: number, overrides: Partial<LearningFeedback> = {}): LearningFeedback => ({
  id: `feedback-${index}`,
  accountId: `account-${index}`,
  targetType: "resource",
  targetId: "video-1",
  usefulness: 4,
  clarity: 4,
  status: "submitted",
  createdAt: "2026-11-17T10:00:00.000Z",
  ...overrides,
});

describe("learning feedback safeguards", () => {
  it("does not expose crowd averages below the independent sample threshold", () => {
    const result = aggregateFeedback(
      Array.from({ length: MIN_INDEPENDENT_FEEDBACK - 1 }, (_, index) => feedback(index)),
      "resource",
      "video-1",
    );
    expect(result.crowdSignalEligible).toBe(false);
    expect(result.averageUsefulness).toBeNull();
    expect(result.label).toBe("not_enough_feedback");
  });

  it("enables aggregates after ten distinct accounts", () => {
    const result = aggregateFeedback(
      Array.from({ length: MIN_INDEPENDENT_FEEDBACK }, (_, index) => feedback(index)),
      "resource",
      "video-1",
    );
    expect(result.crowdSignalEligible).toBe(true);
    expect(result.averageUsefulness).toBe(4);
    expect(result.sampleSize).toBe(10);
  });

  it("counts only one record per account and excludes rejected records", () => {
    const result = aggregateFeedback([
      ...Array.from({ length: 9 }, (_, index) => feedback(index)),
      feedback(1, { id: "duplicate", usefulness: 1 }),
      feedback(10, { status: "rejected" }),
    ], "resource", "video-1");
    expect(result.sampleSize).toBe(9);
    expect(result.averageUsefulness).toBeNull();
  });

  it("keeps resource and creator feedback separate", () => {
    const result = aggregateFeedback([
      feedback(1),
      feedback(2, { targetType: "creator", targetId: "creator-1" }),
    ], "resource", "video-1");
    expect(result.sampleSize).toBe(1);
  });

  it("flags technical claims and broken links for editorial review", () => {
    expect(requiresEditorialReview(feedback(1, { issueCategory: "incorrect" }))).toBe(true);
    expect(requiresEditorialReview(feedback(2, { issueCategory: "broken_link" }))).toBe(true);
    expect(requiresEditorialReview(feedback(3))).toBe(false);
  });
});
