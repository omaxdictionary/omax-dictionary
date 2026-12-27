import { describe, expect, it } from "vitest";
import {
  canPersistMemoryItem,
  deriveConceptProgressState,
  isSafeMemoryCandidate,
  resolveMemoryConflict,
  type LearnerMemoryItem,
  type ConceptProgressEvidence,
} from "@/lib/learner-memory";

const memory = (overrides: Partial<LearnerMemoryItem> = {}): LearnerMemoryItem => ({
  id: "memory-1",
  accountId: "account-1",
  category: "learning_goal",
  value: "Learn JavaScript fundamentals",
  source: "explicit_user_statement",
  confidence: "high",
  status: "active",
  createdAt: "2026-11-17T10:00:00.000Z",
  updatedAt: "2026-11-17T10:00:00.000Z",
  ...overrides,
});

const evidence = (outcome: ConceptProgressEvidence["outcome"], activityId: string): ConceptProgressEvidence => ({
  activityId, kind: "exercise", outcome, recordedAt: "2026-11-17T10:00:00.000Z", confidence: "high",
});

describe("learner memory privacy and provenance", () => {
  it("allows explicit, relevant learning preferences", () => {
    expect(canPersistMemoryItem(memory())).toBe(true);
  });

  it("rejects credentials, sensitive categories, low-confidence and summary-only guesses", () => {
    expect(isSafeMemoryCandidate({ category: "credentials", value: "token", source: "explicit_user_statement", confidence: "high" })).toBe(false);
    expect(isSafeMemoryCandidate({ category: "learning_goal", value: "api_key=abc123", source: "explicit_user_statement", confidence: "high" })).toBe(false);
    expect(canPersistMemoryItem(memory({ source: "system_summary" }))).toBe(false);
    expect(canPersistMemoryItem(memory({ confidence: "low" }))).toBe(false);
  });

  it("requires repeated high-confidence observations before persistence", () => {
    expect(canPersistMemoryItem(memory({ source: "repeated_observation", confidence: "medium" }))).toBe(false);
    expect(canPersistMemoryItem(memory({ source: "repeated_observation", confidence: "high" }))).toBe(true);
  });

  it("lets a newer explicit correction supersede an older record", () => {
    const old = memory();
    const incoming = memory({ id: "memory-2", value: "Learn Python first", updatedAt: "2026-11-18T10:00:00.000Z" });
    const result = resolveMemoryConflict(old, incoming);
    expect(result.current.id).toBe("memory-2");
    expect(result.superseded?.status).toBe("superseded");
  });
});

describe("concept progress evidence", () => {
  it("does not claim mastery from one correct answer", () => {
    expect(deriveConceptProgressState([evidence("correct_independently", "a")])).toBe("practicing");
  });

  it("does not count duplicate activity evidence twice", () => {
    expect(deriveConceptProgressState([
      evidence("correct_independently", "same-activity"),
      evidence("correct_independently", "same-activity"),
    ])).toBe("practicing");
  });

  it("requires two independent demonstrations for independent mastery", () => {
    expect(deriveConceptProgressState([
      evidence("correct_independently", "a"),
      evidence("correct_independently", "b"),
    ])).toBe("demonstrated_independently");
  });

  it("distinguishes assisted success and review needs", () => {
    expect(deriveConceptProgressState([evidence("correct_with_help", "a")])).toBe("demonstrated_with_help");
    expect(deriveConceptProgressState([evidence("incorrect", "a")])).toBe("needs_review");
  });
});
