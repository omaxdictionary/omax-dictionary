# Omax Video Recommendation & Learner Feedback Specification

Status: **DESIGNED — NOT IMPLEMENTED**
Last reviewed: 2026-11-17

## 1. Goals

Turn the researched video inventory into useful, level-aware learning recommendations and improve those recommendations using learner feedback without turning popularity into a proxy for quality.

The system must distinguish:
- the quality and evidence of an individual video;
- the broader consistency/reliability of a creator or channel;
- the fit of a video for a particular learner and learning goal;
- the learner's personal experience with that recommendation;
- aggregate feedback from many learners.

A creator can publish both excellent and weak videos. A useful video for one learner level may be unsuitable for another. These dimensions must not be collapsed into one unqualified star score.

## 2. Recommendation record

Every video presented as a recommendation creates a record, even if the learner does not click it. Do not create records for videos merely mentioned in passing unless Omax explicitly presents them as recommendations.

Suggested backend-neutral shape:

```ts
type Language = "ar" | "en";
type PromptState =
  | "pending"
  | "asked"
  | "answered"
  | "skipped"
  | "dismissed";

type LearnerEntryLevel =
  | "new_to_programming"
  | "knows_programming_new_language"
  | "knows_language_new_topic";

// Canonical lifecycle status shared with OMAX-CONTENT-CATALOG-SPEC.md.
type EvidenceStatus =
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

// What evidence was inspected in a particular review event is recorded separately.
type ReviewEvidenceType =
  | "metadata"
  | "course_outline"
  | "transcript_or_excerpt"
  | "lesson_code"
  | "example_execution"
  | "official_reference"
  | "full_video";

interface VideoRecommendation {
  id: string;
  userId: string;
  resourceId: string;
  videoId: string;
  videoUrl: string;
  topic: string;
  subtopic?: string;
  language: Language;
  learnerEntryLevel: LearnerEntryLevel;
  recommendationReason: string;
  contextRef?: string;
  recommendedAt: string;
  promptState: PromptState;
  promptShownAt?: string;
}
```

Store the catalog/resource record separately from each recommendation event. The same video can be recommended to different learners or at different times for different reasons.

## 3. One-time feedback prompt

- When the learner returns after a recommendation, Omax may ask once whether the video was watched and whether it helped.
- The prompt must be contextual and low-pressure.
- The learner can skip. A skipped prompt is final.
- The prompt is shown at most once per recommendation. Persist the state as soon as it is shown; if the learner dismisses/closes it without submitting, mark it dismissed and do not show it again.
- Never nag, schedule reminders, interrupt an active lesson, or ask repeatedly in later chats.
- Do not require feedback to continue using Omax.
- If the learner says they did not watch it, record that answer and do not ask for a rating of teaching quality.

Suggested feedback:

```ts
type LearningOutcome =
  | "understood"
  | "partly_understood"
  | "not_helpful"
  | "too_long_or_complex"
  | "not_watched";

interface VideoFeedback {
  id: string;
  recommendationId: string;
  userId: string;
  watched: boolean;
  rating?: 1 | 2 | 3 | 4 | 5;
  outcome?: LearningOutcome;
  comment?: string;
  language: Language;
  createdAt: string;
}
```

Rating and comment are optional. If watched=false, rating should be absent. Comments must be length-capped, optional, and stored only after clear consent.

## 4. Separate video feedback from creator feedback

**Video-level evidence** concerns one exact video:
- correctness of the explanation;
- clarity and pacing;
- level suitability;
- practical usefulness;
- audio/caption/accessibility issues;
- outdated or broken examples.

**Creator/channel-level evidence** concerns repeated patterns across multiple reviewed videos:
- consistency of accuracy;
- consistency of beginner accessibility;
- course organization;
- correction/update practices;
- clarity of prerequisites;
- transparency about versions and limitations.

Do not let one video rating automatically change the creator's overall score. Creator-level assessment requires multiple distinct videos and independent review evidence. Keep creator identity, course/playlist identity, and individual video identity separate.

## 5. Quality evaluation model

The research dossier uses this editorial rubric for individual resource review:

| Dimension | Weight |
|---|---:|
| Technical accuracy | 30% |
| Beginner accessibility | 20% |
| Teaching structure and clarity | 20% |
| Practical examples and exercises | 10% |
| Freshness and maintenance | 10% |
| Transparency and credibility | 5% |
| Accessibility | 5% |

This rubric is a human-review framework, not an automatic score inferred from metadata. If a dimension has not been reviewed, mark it unknown; do not silently assign a neutral or perfect score.

Keep three separate outputs:
1. **Editorial quality/evidence:** reviewer's assessment of the resource.
2. **Learner fit:** match to this learner's language, prerequisites, level, topic, and available time.
3. **Community feedback:** aggregated outcomes from actual learners.

A high learner-fit score cannot compensate for a serious correctness issue. A high community rating cannot upgrade an unreviewed resource to verified.

## 6. Aggregate feedback and confidence

- Aggregate by exact video ID and, where useful, by (video ID, topic, learner entry level, language).
- Always show sample count with mean rating and outcome distribution.
- Initial minimum sample threshold: **10 independent feedback records** before community aggregates influence public ranking. Below this, show "not enough feedback yet".
- Use a confidence-aware estimate (e.g. Bayesian average toward a neutral prior or a lower confidence bound), not raw mean alone.
- Do not treat repeated feedback from the same account as independent samples for the same video. Enforce one feedback record per recommendation and guard against duplicate recommendations inflating confidence.
- Detect obvious abuse, spam, coordinated ratings, and anomalous patterns for review; do not silently delete legitimate negative feedback.
- Do not expose user IDs, raw private comments, or individual learning histories in public aggregates.
- Keep rating distributions and outcomes visible to reviewers so a mean does not hide polarized feedback.

The threshold of 10 is an initial product policy, not a claim of statistical certainty. Reassess it with real sample sizes and uncertainty analysis before relying heavily on crowd ranking.

## 7. Recommendation decision sequence

For each learner request:

1. Identify the learning objective and exact topic.
2. Determine learner entry level: new to programming, knows programming/new language, or knows language/new topic.
3. Check hard prerequisites; exclude resources whose prerequisites are unmet unless clearly labelled as a future step.
4. Match language and explanation preference.
5. Match scope: quick concept, foundational course, platform/browser topic, project, algorithms/DSA.
6. Apply minimum editorial evidence/quality requirements; unknown correctness is not equivalent to verified correctness.
7. Rank by topic match, level fit, pedagogy, technical reliability, freshness, practical support, and learner feedback confidence.
8. Explain why the resource is recommended and disclose known limitations.
9. Offer a smaller alternative when a long course is unnecessary.
10. Record the recommendation event.

Never rank solely by views, likes, subscriber count, course length, upload recency, or one rating. Never imply that a video was watched or tested by Omax when it was not.

## 8. Evidence and trust labels

The machine-readable `EvidenceStatus` must use the canonical lifecycle values from `OMAX-CONTENT-CATALOG-SPEC.md`. The specific material inspected belongs in `ReviewEvidenceType` and the review record; do not create new lifecycle statuses for every evidence type. Map the research dossier's detailed labels to the canonical lifecycle status while preserving the exact evidence type and scope in provenance. The user-facing wording must be plain:
- "Basic details checked" for metadata-only review.
- "Course outline checked" for syllabus/chapter review.
- "Transcript excerpt checked" when only an excerpt was reviewed.
- "Lesson code reviewed" when actual lesson code was inspected.
- "Example run" only when the educator's actual example was executed and the environment/output recorded.
- "Full lesson reviewed" only after the full video was reviewed.
- "Verified" only after the resource meets the documented review standard.

A channel's identity being verified does not mean every video is verified. A transcript being available does not mean it is complete or accurate.

## 9. Privacy and security

- Recommendation and feedback rows are private to the learner account.
- Enforce ownership with server-side authorization and row-level security.
- Aggregates must be computed server-side or through controlled views that cannot leak individual rows.
- Never accept userId from an untrusted client as proof of identity.
- Allow learners to delete their own feedback where legally and technically possible.
- Explain comment storage and ask consent before storing optional free text.
- Do not use private comments or learning outcomes to publicly identify learners.
- Do not collect unnecessary personal data for recommendations.

## 10. Logical data entities

- Resource: canonical video/course identity and metadata.
- Creator: channel/educator identity and channel-level evidence.
- ResourceReview: editorial review, evidence status, rubric dimensions, reviewer, date, limitations.
- RecommendationEvent: one record for each explicit recommendation to a learner.
- LearnerFeedback: one response per recommendation.
- AggregateSnapshot: video/topic/level/language aggregates with sample count and calculation version.
- ModerationFlag: suspected abuse or disputed technical claim requiring review.

These are logical entities only. No database migrations or Supabase tables are created by this document.

## 11. Acceptance tests

1. Every explicit recommendation creates exactly one event.
2. A passing mention does not create a recommendation event.
3. The feedback prompt is shown at most once and never nags.
4. Skip and dismiss are final.
5. A learner who did not watch is not asked to rate teaching quality.
6. One rating cannot make a video "verified".
7. Fewer than 10 independent feedback records do not affect public ranking.
8. Any displayed average includes its sample count and outcome distribution.
9. Video and creator feedback remain separate.
10. A video with a serious confirmed technical error is flagged even if its average rating is high.
11. One learner cannot read another learner's private feedback.
12. Deleting feedback removes it from future aggregates after the documented refresh period.

No implementation or data collection is active until the backend and privacy design are approved.


## Implementation checkpoint — 2026-11-17

Pure logic now exists in `src/lib/learning-feedback.ts`: resource and creator feedback are separate; only one non-rejected record per account is counted; crowd averages remain hidden below ten distinct accounts; technical accuracy, outdated-content, and broken-link reports are flagged for editorial review. Unit tests were added. No feedback is collected, stored, or exposed in the app yet.


CI verification: GitHub Actions run [44116326503](https://github.com/omgh32456u-wq/omar-s-code-compass/actions/runs/44116326503) passed formatting/lint for the new modules, strict TypeScript, the full unit-test suite, and production build on 2026-11-17. This does not verify deployment, UI integration, persistence, or Android behavior.
