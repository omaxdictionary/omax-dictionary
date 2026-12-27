# Omax Implementation Roadmap — Specification First, Backend Later

Status: **CATALOG / PURE LOGIC / TUTOR PROMPT / LOCAL CHAT CONTINUITY INTEGRATED IN REPOSITORY — LATEST REPO CI AND PREVIEW VERIFICATION PENDING**
Last reviewed: 2026-11-17

## Guiding constraints

- The owner approved implementation of the specified learning-intelligence systems on 2026-11-17.
- Implement in dependency order, beginning with a storage-agnostic catalog model and validation.
- Preserve the approved UI; no redesign or unrelated dictionary-content edits.
- Do not modify Supabase migrations directly: `AGENTS.md` reserves database changes for the Lovable-managed workflow.
- Do not import a curated batch of researched resources until its membership is explicitly approved.
- Do not spend Lovable credits or send a Lovable request without explicit approval.
- Preserve the approved UI and brand.
- Keep the existing provider integration and its verification status separate from future memory/recommendation backend work.
- Never expose provider secrets or ask the owner to paste them.

## Phase 0 — Product specification lock (COMPLETED; OWNER APPROVED IMPLEMENTATION)

Required reference documents:
- [x] docs/OMAX-VIDEO-INTELLIGENCE.md — broad Arabic/English source inventory and evidence boundaries.
- [x] docs/OMAX-PERSONALITY.md — tutor persona and teaching contract.
- [x] docs/OMAX-MEMORY-SPEC.md — conversation, summary, persistent learner memory and progress.
- [x] docs/video-feedback-spec.md — per-recommendation learner feedback and aggregate quality policy.
- [x] docs/OMAX-PRODUCT-SPEC.md — reconciled implementation status, product behavior and cross-document links.
- [x] docs/OMAX-CONTENT-CATALOG-SPEC.md — normalized resource records and canonical evidence lifecycle.
- [x] docs/OMAX-RECOMMENDATION-ENGINE-SPEC.md — eligibility, ranking, explanations, and evaluation.
- [x] docs/OMAX-CURRICULUM-KNOWLEDGE-MAP.md — learner journeys, prerequisite graph, and mastery evidence.
- [x] docs/OMAX-CONTENT-QUALITY-SPEC.md — editorial, technical, exercise, and visual quality gates.
- [x] This roadmap — dependencies and approval gates documented; owner approved implementation on 2026-11-17.

Exit criteria:
- Owner reviews the documents and approves any unresolved product decisions.
- No contradictory behavior remains between recommendation, feedback, memory, catalog evidence states, curriculum, and product specs.
- Acceptance tests are agreed before implementation.

## Phase 1 — Content catalog and evidence registry (DISCOVERY SEED IMPLEMENTED — UNVERIFIED; EDITORIAL APPROVAL PENDING)

Authoritative specification: [docs/OMAX-CONTENT-CATALOG-SPEC.md](OMAX-CONTENT-CATALOG-SPEC.md). It defines creator/course/resource/concept/lesson/exercise/visual records, evidence states, provenance, version freshness, and curated import safeguards.



Purpose: make the researched video inventory usable without prematurely building a recommender. The first code checkpoint adds a typed, storage-agnostic catalog model and integrity/eligibility validation; it deliberately ships with no imported research records.

Deliverables:
- [x] Add typed creator, course, resource, concept, lesson, exercise, and visual records in `src/lib/learning-catalog.ts`.
- [x] Add catalog integrity validation, prerequisite-cycle detection, and recommendation eligibility guard.
- [x] Add automated unit tests in `src/test/learning-catalog.test.ts`.
- [x] Import 27 exact shortlist candidates as draft discovery records across all researched subject areas.
- [ ] Review each resource's current link, exact scope, prerequisites, lesson evidence, and technical correctness before approval.
- Separate creator/channel from course/playlist and individual video.
- Keep one record per individual video or coherent course module.
- Store subject, topic, language, URL, publication date, duration, level, prerequisites, scope, standard/toolchain, and practice type.
- Store evidence status and reviewer notes separately from creator claims.
- Add a status for stale links, removed videos, and version-sensitive guidance.
- Keep unreviewed sources out of "verified" recommendations.
- Do not bulk-add every discovery lead; import a curated first cohort with owner approval.

Exit criteria:
- Every imported item has a canonical URL and identifiable creator.
- Each item has a declared learner level and known prerequisite status.
- No item is labelled verified without evidence.
- Arabic and English coverage is visible by subject, not hidden behind a single overall score.

## Phase 2 — Recommendation policy (RUNTIME ENGINE IMPLEMENTED AND CI VERIFIED; UI INTEGRATION NOT STARTED)

Authoritative specification: [docs/OMAX-RECOMMENDATION-ENGINE-SPEC.md](OMAX-RECOMMENDATION-ENGINE-SPEC.md). It defines eligibility filters, ranking order, explainability, diversity, cold-start behavior, evaluation, and fallbacks.



Purpose: select the best next resource for a learner and learning goal.

Recommendation inputs:
- current question/concept;
- learner's current language and explanation preference;
- programming foundation and language familiarity;
- topic progress and prerequisite completion;
- desired depth/time available, if stated;
- source quality/evidence status;
- learner's prior feedback on the same video or educator.

Decision order:
1. Match the topic and learning objective.
2. Reject resources with unmet hard prerequisites.
3. Match language and learner entry level.
4. Match scope (quick explanation, fundamentals, project, algorithms).
5. Apply quality/evidence threshold.
6. Rank remaining candidates by pedagogy, technical reliability, freshness, practice support, and learner fit.
7. Explain why the resource was selected and disclose limitations.

Never rank solely by views, likes, channel size, or a single user's rating. Do not show a numeric confidence score unless its meaning and sample basis are clear.

## Phase 3 — Learner feedback and aggregate quality

The companion feedback policy remains [docs/video-feedback-spec.md](video-feedback-spec.md); recommendation events must link to catalog resource IDs, while feedback stays separate from editorial review.


Purpose: learn whether recommended resources actually helped without annoying learners or turning feedback into a popularity contest.

Rules:
- Create a recommendation event whenever Omax presents a video as a recommendation.
- Ask once, later, whether it was watched and whether it helped.
- Allow skip; never nag or repeatedly prompt.
- Keep per-video feedback separate from creator/channel feedback.
- Show count and outcome distribution with any average rating.
- Start with a minimum sample threshold of 10 independent feedback records before using crowd aggregates in ranking; revisit threshold after real usage.
- Use confidence-aware estimates and moderation for suspicious, abusive, or coordinated feedback.
- Preserve "not enough feedback" status for low-sample items.
- Do not expose private comments or user identities in public aggregates.

## Phase 4 — Conversation and learner memory

The curriculum's per-concept progress model is defined in [docs/OMAX-CURRICULUM-KNOWLEDGE-MAP.md](OMAX-CURRICULUM-KNOWLEDGE-MAP.md) and must align with [docs/OMAX-MEMORY-SPEC.md](OMAX-MEMORY-SPEC.md).


Purpose: enable continuity across chats with controlled retrieval.

Implement the three layers described in OMAX-MEMORY-SPEC:
1. active conversation context;
2. structured conversation summaries;
3. minimal persistent learner memory and concept progress.

Build inspect/correct/delete controls and data lifecycle rules alongside storage, not as a later cosmetic add-on.

## Phase 5 — Backend and Supabase design

The first pure, storage-independent runtime implementation now exists. Remaining work:
- inspect existing Supabase project and access;
- design normalized tables and indexes;
- design RLS policies before enabling user data;
- define server-only operations and role boundaries;
- define retention/deletion and aggregate computation;
- document quotas, recurring costs, and free-tier limits;
- write migrations only through the Lovable-managed workflow required by AGENTS.md;
- test account isolation and adversarial access attempts.

No database changes are part of the current specification phase.

## Phase 6 — Controlled integration

- Integrate catalog retrieval and recommendation logic behind server-side interfaces.
- Persist recommendation events and learner feedback.
- Add conversation summaries and memory retrieval.
- Add observability without logging private message contents or secrets.
- Test model output against the tutor behavior acceptance suite.
- Keep paid-provider fallback disabled unless explicitly approved.

## Phase 7 — Release verification

- Verify real preview and production behavior separately.
- Test Arabic and English learning flows.
- Test guest/authenticated access according to approved product rules.
- Test memory isolation, feedback once-only behavior, deletion, and recommendation explanations.
- Record build/deployment identifiers and exact verification results.
- Only then mark features VERIFIED.

## Dependencies and approval gates

| Work item | Depends on | Approval gate |
|---|---|---|
| Catalog model and validation | Catalog specification | Owner implementation approval (received 2026-11-17) |
| Content catalog import | Video research and evidence model | Owner approves initial curated batch |
| Recommendation runtime | Catalog model and approved resources | Catalog eligibility tests and owner policy approval |

| Recommendation engine | Catalog and learner-level model | Owner approves ranking policy |
| Feedback persistence | Recommendation events and privacy rules | Owner approves data collection |
| Learner memory | Memory lifecycle and controls | Owner approves what is stored |
| Supabase schema/RLS | Finalized data model and project inspection | Explicit backend implementation approval |
| Lovable work | Consolidated implementation brief | Explicit credit-spend approval |

## Additional content and curriculum standards

- [docs/OMAX-CURRICULUM-KNOWLEDGE-MAP.md](OMAX-CURRICULUM-KNOWLEDGE-MAP.md) defines domains, tracks, lessons, concepts, prerequisite edges, mastery evidence, and coverage analysis.
- [docs/OMAX-CONTENT-QUALITY-SPEC.md](OMAX-CONTENT-QUALITY-SPEC.md) defines beginner-first writing, technical verification, code examples, exercise progression, visual teaching, source use, review states, and defect severity.
- These are specifications only. They do not authorize dictionary edits, lesson creation, image generation, catalog import, app code, database work, or Lovable usage.

## Definition of done for the specification phase

The cross-document consistency pass on 2026-11-17 aligned the feedback model's machine-readable evidence lifecycle with the canonical catalog statuses. Detailed evidence types (outline, transcript excerpt, code review, execution, full video) are now recorded separately from lifecycle status. This resolves a schema-level vocabulary mismatch; it does not constitute implementation or owner approval.


- Product, personality, memory, video research, feedback, catalog, recommendation, curriculum, content-quality, and roadmap documents agree.
- All statuses distinguish designed, implemented, tested, and verified.
- No code/UI/database changes were made.
- Owner can approve the next implementation phase with one consolidated decision.


## Implementation log — 2026-11-17

- Owner approved implementation of the learning-intelligence systems while keeping Lovable credit spend separately gated.
- Added `src/lib/learning-catalog.ts`: storage-agnostic typed entities, referential-integrity checks, HTTPS URL checks, evidence/publication consistency, prerequisite-cycle detection, and a strict recommendation-eligibility predicate.
- Added `src/test/learning-catalog.test.ts` covering empty state, valid resources, invalid URLs/references, evidence gating, duplicate IDs, curriculum references, prerequisite cycles, and eligibility.
- No curated research items were imported because the initial cohort still needs owner approval.
- No UI, dictionary entries, Supabase schema/migrations, Lovable requests, or Lovable credits were touched.
- Status: IMPLEMENTED IN REPOSITORY — NOT YET BUILD/TEST VERIFIED. CI or a local build/test run is still required before calling this checkpoint verified.


## Expanded implementation log — 2026-11-17

- Imported 27 research-shortlist records as draft discovery entries; no record is approved or recommendation-eligible.
- Implemented the pure recommendation engine with strict evidence/publication/availability gates and explainable ranking.
- Implemented storage-neutral learner memory and concept-progress contracts with secret filtering, provenance, conflict handling, and distinct-evidence mastery.
- Added unit tests for all three systems and the seed cohort.
- Added Bun-based GitHub Actions CI. A passing CI run has not yet been observed; status remains unverified.
- No UI, dictionary content, database migrations, Supabase changes, feedback collection, or Lovable credits were touched.


## Verification record — 2026-11-17

GitHub Actions run [44116326503](https://github.com/omgh32456u-wq/omar-s-code-compass/actions/runs/44116326503) passed on commit `93baa061c65e633d82b73357ac95753cbdc4568f`: formatting and lint of new modules, strict TypeScript, full unit tests, and production build. This is code/CI verification, not deployment, UI integration, data persistence, or Android verification.


## Runtime tutor integration — 2026-11-17

- Implemented `src/lib/omax-prompt.ts` and connected it to `src/routes/api.omax.ts`.
- Added tests for the tutor teaching contract, learner entry-state distinctions, honest debugging claims, resource endorsement gates, and dictionary-context prompt-injection boundary.
- Added request body and total conversation text limits.
- Updated the Omax metadata and bilingual preview status copy so it no longer says AI replies are disconnected.
- The latest code still needs CI verification and a fresh Lovable Preview round-trip. The previous Preview success predates this prompt update.
- Production deployment, persistent memory, account-scoped conversations, Supabase schema/RLS, shared rate limiting, curated resource review, feedback collection, and Android packaging remain separate unfinished phases.


## Conversation continuity implementation — 2026-11-17

- Added browser-local Omax conversation persistence and controls: new chat, automatic save, restore most recently active chat, reopen, rename, and delete.
- Added bilingual UI labels and a local-only storage disclosure.
- The local history is intentionally device/browser scoped. It does not replace account-scoped learner memory or server-side conversation persistence.
- The updated Omax route and prompt contract require a fresh CI/build check and a Preview round-trip before verification.


## Verification blocker — 2026-11-17

The latest Vercel deployment status for the main-branch changes reports an account `build-rate-limit` failure. This is an account/deployment quota blocker and does not establish whether the source compiles. The repository CI workflow includes the new Omax prompt and conversation modules/tests, but no successful run for the latest commit has been observed in the available status results. Do not mark the latest UI or prompt integration verified until a repository CI result and fresh Lovable Preview round-trip are available.
