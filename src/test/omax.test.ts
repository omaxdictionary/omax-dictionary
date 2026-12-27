import { describe, expect, it } from "vitest";
import { getOmaxContext, validateOmaxSearch } from "@/lib/omax";
import { normalizeDisplayName, withProfileDefaults } from "@/lib/profile";

const english = (value: { en: string }) => value.en;

describe("learner display name", () => {
  it("keeps legacy saved state working and defaults the first-run prompt", () => {
    expect(withProfileDefaults({ theme: "dark", learned: ["variable"] })).toMatchObject({
      theme: "dark", learned: ["variable"], displayName: "", namePromptSeen: false,
    });
  });

  it("normalizes and preserves an existing name without prompting again", () => {
    expect(withProfileDefaults({ displayName: "  Omar  " })).toMatchObject({ displayName: "Omar", namePromptSeen: true });
    expect(normalizeDisplayName(undefined)).toBe("");
  });
});

describe("Omax context handoff", () => {
  it("accepts a real term and section and rejects unknown context", () => {
    expect(validateOmaxSearch({ term: "variable", section: "explanation" })).toEqual({ term: "variable", section: "explanation" });
    expect(validateOmaxSearch({ term: "not-a-term", section: "explanation" })).toEqual({});
  });

  it("resolves the exact requested local section", () => {
    const context = getOmaxContext("variable", "example", english);
    expect(context?.term.slug).toBe("variable");
    expect(context?.section).toBe("example");
    expect(context?.text).toContain("shopping cart");
  });
});
