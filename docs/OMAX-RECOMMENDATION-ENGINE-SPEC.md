# Omax Learning Resource Recommendation Engine

Status: **POLICY AND PURE RUNTIME ENGINE IMPLEMENTED — CI VERIFIED; UI INTEGRATION NOT IMPLEMENTED**
Last reviewed: 2026-11-17

## 1. Purpose

Specify how Omax selects a useful next learning resource for a learner. Recommendations should solve the learner's current learning need, not maximize clicks, views, watch time, or popularity.

The recommendation engine is distinct from the content catalog, learner memory, and feedback store. It consumes approved data from those systems and returns a small, explainable shortlist.

## 2. Recommendation request

A recommendation request should capture only relevant context:
- current question, concept, or learning objective;
- requested subject/language/framework;
- explanation language preference;
- learner entry state: new to programming, new to this language, or new to this topic;
- demonstrated prerequisite knowledge and uncertainty;
- concept progress and recent learning activity when available;
- desired resource type and time budget, if stated;
- accessibility or format needs, if explicitly supplied;
- previous feedback on the same resource or creator, when relevant.

Do not demand a complete learner profile for a simple request. Missing optional context should reduce certainty, not block useful help.

## 3. Hard eligibility filters

Before ranking, exclude a candidate if:
- its topic does not match the learning objective;
- a confirmed hard prerequisite is unmet;
- it is unavailable, broken, rejected, or materially stale for the requested task;
- its language is incompatible with the learner's request and no suitable alternative is offered;
- its evidence is below the minimum threshold for the risk and specificity of the claim;
- it contains unsafe or materially misleading instruction;
- it duplicates a better-fitting resource without adding value.

If prerequisite status is uncertain, do not silently treat it as completed. Either choose a more foundational resource or disclose the uncertainty.

## 4. Ranking sequence

Apply ranking in this order:

1. **Objective match:** Does the resource teach the exact concept or skill requested?
2. **Prerequisite fit:** Can the learner understand it now?
3. **Language fit:** Does the teaching language match the learner's preference?
4. **Entry-level fit:** Is it appropriate for the learner's actual starting point?
5. **Scope fit:** Is it an overview, focused explanation, full course, project, or practice item matching the request?
6. **Evidence and technical reliability:** Is the resource sufficiently reviewed and current?
7. **Pedagogical quality:** Is the explanation structured, clear, accurate, and supported by examples?
8. **Practice value:** Does it offer exercises, projects, or useful demonstrations?
9. **Learner-specific fit:** Has this learner previously found the resource or educator helpful?
10. **Freshness and accessibility:** Are versions, captions, transcript, and access conditions suitable?

Do not let a later popularity signal override a hard mismatch in topic or prerequisites.

## 5. Quality model

Use a transparent editorial rubric as a ranking aid, not an unquestionable truth:
- technical accuracy: 30%;
- beginner accessibility: 20%;
- teaching structure and clarity: 20%;
- examples and exercises: 10%;
- freshness/version suitability: 10%;
- source transparency: 5%;
- accessibility: 5%.

These weights are an initial policy baseline and may be revised after documented evaluation. A resource with a severe technical or safety defect is ineligible regardless of its average score.

Learner fit and community feedback are separate signals. Do not blend personal preference into the editorial quality score.

## 6. Feedback and popularity safeguards

- Use individual learner feedback only when it is relevant to that learner or when privacy-safe aggregates meet the feedback specification.
- Follow the minimum 10 independent feedback-record threshold before crowd aggregates influence ranking.
- Use confidence-aware aggregation; low-sample resources remain labelled "not enough feedback".
- Views, likes, subscriber count, and search rank may help discovery but must not be treated as quality proof.
- Detect suspicious bursts, duplicates, coordinated rating, and abuse.
- Do not expose private comments or identities in public ranking explanations.
- A creator-level score must never substitute for resource-level review.

## 7. Shortlist and diversity

Return a small shortlist rather than a long wall of links. Normally:
- one best-fit primary resource;
- one alternative when it offers a meaningful difference (language, format, depth, or teaching style);
- a foundational prerequisite resource if the learner is not ready for the requested advanced item.

Avoid showing near-identical videos from the same creator unless there is a pedagogical reason. Do not force Arabic/English parity when no suitable resource exists; explain the gap and offer the best honest alternative.

## 8. Explanation shown to the learner

Each recommendation should explain, in plain language:
- why it matches the learner's question;
- what the learner should know before starting;
- what the resource covers and does not cover;
- its language and approximate duration when known;
- evidence/review status in an understandable form;
- any meaningful limitation, such as an older framework version.

Never show an unexplained numeric confidence score. Do not claim Omax watched, tested, or verified a resource unless the evidence record supports that exact claim.

## 9. Interaction with Omax teaching

A video is a supplement, not a replacement for the tutor. Omax should:
- first answer or clarify the learner's immediate question;
- explain the concept at an appropriate level;
- recommend a resource when it adds value or the learner asks for one;
- tell the learner what to focus on while watching;
- offer a short follow-up check or practice task;
- avoid sending the learner away when Omax can answer a simple question directly.

If no suitable verified resource exists, say so and teach the concept directly rather than fabricating a recommendation.

## 10. Cold start and missing data

For new learners:
- use the stated goal and explicit language preference;
- choose a genuinely introductory resource when background is unknown;
- ask at most one clarification when it materially changes the recommendation;
- do not infer skill from age, location, or unrelated personal data.

For new resources:
- rely on editorial evidence, not absent feedback;
- mark low confidence or unreviewed status;
- do not let the model invent quality metadata.

## 11. Failure and fallback behavior

If search or catalog retrieval fails:
- tell the learner that recommendations are temporarily unavailable;
- continue teaching from available knowledge where appropriate;
- do not fabricate links, titles, durations, or creator details;
- do not silently substitute a paid model or incur provider costs.

If all candidates fail eligibility, return no recommendation and explain the reason briefly.

## 12. Evaluation metrics

Evaluate recommendations with:
- objective relevance;
- prerequisite suitability;
- language match;
- resource availability;
- learner-reported usefulness;
- completion/engagement only as contextual, non-primary signals;
- rate of stale, rejected, or misleading recommendations;
- diversity across subjects, languages, and creators.

Do not optimize solely for clicks or watch time. Compare results by subject and language to identify coverage gaps.

## 13. Acceptance tests

- A beginner asking about variables is not sent directly to an advanced project.
- A learner who knows Python but is new to JavaScript is not treated as new to programming.
- A learner requesting Arabic receives Arabic instruction when a suitable reviewed resource exists.
- An old resource with version-sensitive outdated instructions is filtered or clearly qualified.
- An unreviewed discovery candidate is never labelled verified.
- Popularity cannot override prerequisite or technical-quality failures.
- If no suitable resource exists, Omax still provides a useful explanation without inventing a link.
- Every recommendation has an understandable reason and a traceable resource record.
- Crowd feedback below the defined threshold does not affect ranking.
- The same learner is not repeatedly shown a resource they explicitly rejected unless circumstances materially change.

## 14. Implementation boundary

The pure engine now exists in `src/lib/recommendations.ts` and the discovery shortlist is imported as draft records. The engine is not yet integrated into Omax responses or UI, and no resource is recommendation-eligible until editorial review. No feedback data is collected.


CI verification: GitHub Actions run [44116326503](https://github.com/omgh32456u-wq/omar-s-code-compass/actions/runs/44116326503) passed formatting/lint for the new modules, strict TypeScript, the full unit-test suite, and production build on 2026-11-17. This does not verify deployment, UI integration, persistence, or Android behavior.
