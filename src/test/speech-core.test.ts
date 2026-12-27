import { describe, expect, it } from "vitest";
import { RATE_STEPS, chunkText, normalizeRate, pickVoice } from "@/lib/speech-core";

describe("normalizeRate", () => {
  it("defaults invalid input to 1.0", () => { expect(normalizeRate(undefined)).toBe(1); expect(normalizeRate("abc")).toBe(1); expect(normalizeRate(NaN)).toBe(1); });
  it("clamps below 1.0", () => expect(normalizeRate(0.5)).toBe(1));
  it("clamps above 2.0", () => expect(normalizeRate(2.4)).toBe(2));
  it("rounds to 0.1 steps", () => { expect(normalizeRate(1.63)).toBe(1.6); expect(normalizeRate("1.9")).toBe(1.9); });
});
describe("RATE_STEPS", () => {
  it("is 1.0..2.0 in 0.1 steps", () => { expect(RATE_STEPS.length).toBe(11); expect(RATE_STEPS[0]).toBe(1); expect(RATE_STEPS[6]).toBe(1.6); expect(RATE_STEPS[10]).toBe(2); });
});
describe("pickVoice", () => {
  const vs = [{ lang: "en-GB", name: "a" }, { lang: "en-US", name: "b" }, { lang: "ar-SA", name: "c" }];
  it("prefers en-US for English", () => expect(pickVoice(vs, "en")?.name).toBe("b"));
  it("finds Arabic", () => expect(pickVoice(vs, "ar")?.name).toBe("c"));
  it("returns null without Arabic voice", () => expect(pickVoice([vs[0]!], "ar")).toBeNull());
});
describe("chunkText", () => {
  it("splits sentences", () => expect(chunkText("One. Two? ثلاثة؟")).toEqual(["One.", "Two?", "ثلاثة؟"]));
});
