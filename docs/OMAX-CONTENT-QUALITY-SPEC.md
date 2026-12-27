# Omax Educational Content Quality and Visual Teaching Standard

Status: **QUALITY STANDARD DESIGNED — NOT APPLIED AS A BULK CONTENT EDIT**
Last reviewed: 2026-11-17

## 1. Purpose

Set a consistent acceptance standard for dictionary entries, lessons, exercises, examples, diagrams, and external resources. The standard protects the product's central promise: teach learners to understand and apply programming concepts, including learners starting from zero.

## 2. Beginner-first explanation contract

For each foundational concept, content should answer:
- What is it?
- Why does it exist?
- What problem does it solve?
- Where is it used?
- How does it work?
- What does a small example demonstrate?
- What common mistake should the learner avoid?
- What should the learner learn next?

Use a simple explanation first, then deepen it. Analogies can introduce an idea but must be followed by a technically correct model. Do not hide important caveats behind oversimplified metaphors.

## 3. Arabic and English language standard

- Use clear, natural Arabic when Arabic is selected; avoid literal translations that make technical explanations harder.
- Introduce the English technical term alongside its Arabic meaning on first use when useful.
- Preserve exact code syntax, identifiers, API names, commands, and error messages.
- Explain acronyms on first use.
- Keep code blocks in their actual programming language, not translated pseudo-code unless explicitly labelled.
- Ensure examples and expected outputs match the selected language/runtime.
- Do not assume the learner can understand an English-heavy paragraph merely because the code is English.

## 4. Technical accuracy and verification

Every content item should identify its evidence level:
- editorially drafted;
- reference-checked;
- example-reviewed;
- executed/tested;
- peer-reviewed;
- approved for publication.

A claim must not be labelled tested unless the example was actually executed in a stated environment. Record language/runtime version, dependencies, and test conditions where relevant.

Check:
- syntax and semantics;
- expected output;
- edge cases appropriate to the lesson;
- terminology consistency;
- security and privacy implications;
- version compatibility;
- links and cited references.

If an example was not executed, say it was reviewed but not executed. Never invent test evidence.

## 5. Code example standard

A good example:
- demonstrates one main learning objective;
- is as small as possible without becoming misleading;
- uses meaningful variable and function names;
- avoids unexplained advanced syntax;
- includes expected output or observable behavior;
- explains important lines and decisions;
- distinguishes required code from optional improvements;
- avoids unsafe defaults and hard-coded secrets;
- includes a simpler version before an advanced variant when needed.

For debugging lessons, provide the symptom, likely cause, diagnostic reasoning, corrected example, and a way to verify the fix. Do not teach copy-paste fixes without explaining why they work.

## 6. Exercise progression

Use a progression where appropriate:
1. recognition/check understanding;
2. guided completion with hints;
3. independent small exercise;
4. transfer task with a changed example;
5. small practical project.

Hints should be progressive and should not immediately reveal the full solution. Solutions should explain the reasoning, not just present final code.

## 7. Visual teaching standard

A visual is required only when it materially improves understanding; not every term needs an image. Suitable formats include:
- labelled diagrams;
- execution-flow diagrams;
- before/after comparisons;
- annotated screenshots;
- memory or data-structure illustrations;
- browser rendering examples;
- request/response diagrams;
- simple tables when a diagram would be excessive.

Each visual must:
- teach one identifiable objective;
- be connected to the exact concept or lesson;
- include a caption and accessible text alternative;
- use readable labels in the selected language;
- avoid decorative complexity and misleading analogies;
- remain consistent with the code/example it illustrates.

Example: an HTML fundamentals visual should show a plain document structure and the rendered page structure without CSS styling. It should clarify what HTML contributes, not turn into a design showcase.

Do not create a large asset batch before the owner approves scope and visual direction.

## 8. Sources and citations

- Prefer official documentation for language behavior, APIs, and version-sensitive claims.
- Use educational videos as teaching supplements, not sole authority for critical technical facts.
- Cite sources close to the claim they support.
- Record access date and relevant version.
- Distinguish a source's statement from the editorial conclusion.
- Do not reproduce copyrighted lessons, transcripts, or substantial source text. Explain concepts independently and quote only within applicable limits.

## 9. Content review rubric

Score each dimension from 1 to 5, with written reasons:
- correctness and technical reliability: 30%;
- beginner accessibility and language clarity: 20%;
- structure and instructional progression: 20%;
- examples and practice value: 15%;
- freshness and version compatibility: 10%;
- accessibility and source transparency: 5%.

A severe correctness, safety, or security defect is a blocking failure regardless of weighted score. A high total score cannot compensate for a missing prerequisite or an incorrect central explanation.

## 10. Publication states

Use:
- DRAFT;
- IN_REVIEW;
- NEEDS_REVISION;
- APPROVED;
- PUBLISHED;
- DEPRECATED;
- ARCHIVED.

Publication state is separate from technical verification and resource evidence status. A published item may still need a version update; a technically checked draft is not automatically approved for publication.

## 11. Review workflow

1. Define the target learner and objective.
2. Check prerequisites and related concepts.
3. Draft the explanation and examples.
4. Verify technical claims against authoritative sources.
5. Test examples where feasible and record environment.
6. Review Arabic/English clarity and terminology.
7. Review exercises and expected answers.
8. Add visuals only when they improve comprehension.
9. Check links, accessibility, rights, and version freshness.
10. Record reviewer decision and unresolved limitations.

## 12. Defect severity

- BLOCKER: materially wrong instruction, unsafe/security-sensitive guidance, or broken core example.
- MAJOR: missing prerequisite, misleading explanation, incorrect output, or unusable exercise.
- MINOR: unclear wording, inconsistent terminology, or non-critical formatting issue.
- ENHANCEMENT: optional extra example, visual, or deeper explanation.

Blockers and major defects must be fixed before approval. Minor issues may be accepted only with a recorded decision.

## 13. Acceptance tests

- A complete beginner can understand the first explanation without unexplained prerequisite jargon.
- Technical terminology is accurate in Arabic and English.
- Code examples and expected outputs agree.
- Unexecuted examples are not labelled tested.
- Each exercise measures a stated objective.
- Visuals explain the exact concept and have captions/alt text.
- Version-sensitive content records its target version or limitation.
- Sources are traceable and copyrighted material is not copied wholesale.
- Serious technical/security defects block publication.
- Draft and published states are distinguishable.

## 14. Implementation boundary

This standard is a review policy only. It does not rewrite existing dictionary entries, add images, generate new lessons, modify the app, or authorize a bulk content operation.
