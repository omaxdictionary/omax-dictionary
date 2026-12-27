# Omar's Code Compass — Product & Delivery Plan

> Living source of truth. Update this document whenever work is implemented, tested, deployed, or a product decision changes. Never mark an item complete based only on code being written: record the verification performed.

## 1. Project identity and working environment

- Product: **Omar's Code Compass** (also previously called Omar's Dev Dictionary).
- Repository: `omgh32456u-wq/omar-s-code-compass`.
- Working branch: `main`.
- Current Lovable workspace ID supplied by the owner: `172f72655490f80741d4`.
- Previously known Lovable project ID: `c2e654f8-4404-4a89-9811-be56fc6bbdca`. Verify that this is still the correct project after the workspace move; do not assume.
- Lovable credits are scarce: the owner reported **10 credits** in the new workspace. Batch requirements, inspect the repo first, and avoid spending credits on cosmetic changes or repeated prompts. Do not send a Lovable AI request without the owner's go-ahead.
- Preserve the approved existing UI, information architecture, and brand. Do not redesign the product unless explicitly requested.

## 2. Non-negotiable security rules

- Never put provider API keys, Supabase service-role keys, signing credentials, or other secrets in browser code, APK assets, GitHub, documentation, chat, or committed environment files.
- Secrets belong only in the server-side secret manager for the environment that executes the request.
- The client must call our backend; the backend calls the AI provider.
- Enforce subscription entitlements and active-device/session rules on the server. Hiding UI or checking only in the client is not security.
- Do not log activation codes, raw provider keys, passwords, or access tokens.
- Do not claim a connection, deployment, build, APK, or feature works until it has been tested in the actual target environment.

## 3. Phase 1 — Make Omax genuinely work (first priority)

### Existing implementation known from repository review
- Omax page: `src/routes/omax.tsx`.
- Same-origin server endpoint: `src/routes/api.omax.ts`.
- The frontend is intended to send messages to `/api/omax`; the server reads the provider secret at runtime.
- `AGENTS.md` states that Omax requests use the same-origin server route and the Token Harbor key is read only on the server from the runtime secret named `Omax`.
- This is **implementation evidence only**, not proof of a successful deployment or real provider response.

### Provider configuration agreed with the owner
- Provider: Token Harbor.
- Base URL: `https://tokenharbor.ai/v1`.
- Model: `deepseek-v4.1-flash:free`.
- Secret name in the current Lovable environment: `Omax`.
- The owner says this secret is already present in Lovable Secrets. Do not ask them to paste or expose its value.
- Current free model availability/rate limits are provider-controlled; do not promise unlimited usage.

### Required completion criteria
- [ ] Confirm the correct Lovable project is connected to this repo and the new workspace.
- [ ] Confirm a fresh build/deployment includes the current `/api/omax` route.
- [ ] Confirm the server runtime can see the `Omax` secret without returning or logging its value.
- [ ] Test a real message from the Omax UI and receive a real Token Harbor model response.
- [ ] Verify pending/loading state, empty input handling, provider errors, rate limits, and retry behavior.
- [ ] Confirm the API key never appears in browser requests, browser bundles, client logs, or repository files.
- [ ] Record the date, deployment/version, and test outcome here.

**Current status (2026-11-17): PREVIEW ROUND-TRIP VERIFIED; PRODUCTION NOT VERIFIED.** The owner confirmed a real AI response from the Omax UI in Lovable Preview through the Token Harbor integration using the `Omax` runtime secret and `deepseek-v4.1-flash:free`. This verifies the preview request/response path only. It does not verify a production deployment, Android APK, complete abuse protection, all error/loading states, or long-term provider availability. Do not repeat the stale claim that no real response has ever been verified. Remaining work: verify the correct current workspace/project, production build and deployment, secret isolation, origin/input protections, rate limits, provider errors, and retry behavior.

## 4. Phase 2 — Accounts, sign-in, and sign-out

Use **Supabase Auth** for user accounts. Supported sign-in methods:
- Email + password.
- Google sign-in is optional and may be enabled for convenience; it is not forbidden or required.

Required user experience:
- [ ] Sign up.
- [ ] Sign in.
- [ ] Sign out (yes, the app must have a clear Sign out action).
- [ ] Persist the authenticated session securely across normal app restarts according to Supabase's supported client flow.
- [ ] Password reset / account recovery.
- [ ] Clear signed-out and expired-session states.

A user may sign out and later sign back into the same account. Signing out must not delete their account, activation history, or entitlement.

## 5. Phase 3 — Subscription and activation-code system

### Product decision
Access is controlled by a subscription entitlement attached to the **user account**, not permanently to one physical device. The app asks the user to authenticate and activate an entitlement using an activation code.

### Subscription types
- Lifetime.
- Monthly.
- Yearly.
- Additional durations/trials only if the owner later approves them.

The owner wants the ability to grant lifetime access to an initial group of users (for example, a configurable first cohort), and to generate/manage codes for later paid subscriptions.

### Activation code behavior
- [ ] Generate high-entropy, unpredictable codes from a private admin-only workflow.
- [ ] Store only a cryptographic hash of each code in the database; show the raw code only at creation time for the owner to distribute.
- [ ] Each code is single-use and is atomically claimed by one authenticated account.
- [ ] Store plan type, duration/expiry where applicable, status, creation time, redemption time, and redeemed user.
- [ ] Prevent guessing, brute force, replay, and concurrent double-redemption with server-side validation and rate limits.
- [ ] Support revocation/disablement and an auditable admin history.
- [ ] Lifetime entitlements do not expire; monthly/yearly entitlements have server-checked expiry.
- [ ] The user can see their current plan/status in the app.

Do not treat a code as a secret that permanently authenticates the user. The code grants an entitlement to the account once; subsequent access uses normal account sign-in.

## 6. Phase 4 — One active device/session per account

**Owner's explicit requirement:** one account may have only one active device session at a time. If the same account signs in on a second device while the first is active, the new sign-in takes over and the first device is forced to sign out / loses access.

Implementation requirements:
- [ ] Enforce this on the backend, not only in UI.
- [ ] Maintain a server-controlled active session/device record per user.
- [ ] On a new login, atomically replace/invalidate the previous active session.
- [ ] Protected API/Edge Function requests must validate that the caller's session is still the active one; an old device must stop accessing protected services after takeover.
- [ ] The old device should receive a clear “Your account was signed in on another device” state and return to sign-in.
- [ ] Sign out clears the active session if it belongs to that client.
- [ ] Handle races, token refresh, app offline/reconnect, and stale sessions.
- [ ] Do not rely on a hardware ID alone; mobile identifiers can change and are not a trustworthy authentication factor.

Important: Supabase Auth alone should not be assumed to provide this exact single-active-device policy automatically. Design and test an explicit server-enforced session lease/generation mechanism with Supabase Auth and Edge Functions before claiming it works.

## 7. Phase 5 — Backend architecture and Supabase setup

Preferred backend for the production product:
- **Supabase Auth:** accounts and identity.
- **Supabase Postgres:** profiles, subscription entitlements, activation-code hashes, active-session records, app configuration/version metadata as needed.
- **Supabase Edge Functions:** activation, session takeover/validation, protected Omax proxy, and admin-only code management.
- **Supabase Secrets:** provider credentials and server-only secrets.

Required setup/checklist:
- [ ] Verify the existing Supabase project and its owner/access.
- [ ] Record project URL and public/anon key in the appropriate non-secret app configuration (never the service-role key).
- [ ] Add provider key to Supabase Secrets only when Omax is migrated to the Supabase backend.
- [ ] Keep the service-role key exclusively in Edge Function secrets.
- [ ] Design database schema and Row Level Security policies before enabling user data.
- [ ] Create least-privilege policies; users must not read other users' subscription/code/session rows.
- [ ] Create admin authorization based on a server-verified role, not a client-side flag.
- [ ] Test auth, activation, session takeover, and Omax from a real client.
- [ ] Document any recurring costs/quotas and free-tier limits before launch.

Do not migrate Omax from Lovable's server route to Supabase in the middle of the first Omax verification unless the owner explicitly approves that scope. First make the current integration work; then plan a controlled backend migration.

## 8. Phase 6 — Android APK using Capacitor

The owner wants a real installable Android app, not a product that exists only as a website URL.

Current repository facts:
- The app uses TanStack Start / Vite / React / TypeScript.
- The current package manifest does not list Capacitor packages.
- Therefore, Capacitor compatibility and the correct packaging approach must be assessed; do not promise APK export is already available.

Checklist:
- [ ] Inspect app routing, server dependencies, asset loading, and build output to determine whether the current app can be wrapped directly or needs a client/static build arrangement.
- [ ] Verify the server-side Omax route and other backend features remain hosted remotely; the APK must not contain server secrets.
- [ ] Add and configure Capacitor only after the compatibility assessment.
- [ ] Create Android project and confirm app launches on a physical Android device.
- [ ] Preserve the owner's existing logo/brand assets from the repository. Inspect `src/assets/*.asset.json` and existing public assets before choosing app icon/splash assets. Do not invent a new logo or substitute generic branding.
- [ ] Set and then preserve the Android Application ID/package name.
- [ ] Create and securely back up the release signing key. Never commit it or put it in chat.
- [ ] Configure release build and generate a signed APK (and consider AAB only if a distribution channel later requires it).
- [ ] Test clean install, sign-in, activation, Omax, sign-out, and one-device takeover on a real device.

### Safe update requirements
For updates to install over the previous APK without uninstalling:
- Keep the same Android Application ID.
- Sign each release with the same signing key.
- Increment `versionCode` for every release and update the user-facing version name.
- Test an upgrade install from the previous release.
- Keep account and entitlement data on Supabase so they survive app reinstall/device changes. Any local data that must survive upgrades also needs a stable app storage/migration strategy.

## 9. Phase 7 — Public product/download website

Create a separate lightweight public website for discovery and distribution. It is not the Android app itself.

Required sections:
- [ ] Product introduction and key features.
- [ ] Screenshots/preview of the real app.
- [ ] Subscription plans and clear terms.
- [ ] How to obtain an activation code and how to redeem it.
- [ ] FAQ and support/contact information.
- [ ] Latest release version, APK file size, release date, and changelog.
- [ ] Clear APK download link.
- [ ] Update notice/banner when a newer version is available, with a link to the download page/release.
- [ ] Owner-editable release metadata so new APKs can replace the download target without redesigning the site.

Host APK binaries in a suitable release/file hosting location; do not commit large APK binaries into the source repository. Verify the exact download URL and checksum for every release. The site should always identify the latest stable release, not a stale test APK.

## 10. Admin operations

A private admin-only area or secure admin workflow is needed for the owner:
- [ ] Generate activation codes in batches.
- [ ] Choose plan/duration and quantity.
- [ ] Grant/revoke/extend an entitlement for a specific account.
- [ ] View redeemed status and redemption account.
- [ ] Revoke compromised codes.
- [ ] Manage release version, APK URL, size, release notes, and update announcement.
- [ ] Protect all admin actions with server-side authorization and audit logs.

## 11. Credit and execution discipline

- Owner reports only 10 Lovable credits in the current workspace. Treat them as a hard scarce resource.
- First collect all remaining requirements from the owner and inspect the current code before prompting Lovable.
- Batch tightly scoped requests; avoid asking Lovable to re-explain, re-plan, or restyle already-approved UI.
- Prefer direct repo inspection, targeted code changes, tests, and external setup where possible, but respect Lovable-managed files/schema rules in `AGENTS.md`.
- Do not spend credits on Supabase schema, authentication, Capacitor, or marketing site until the owner confirms priorities and the full implementation sequence.
- Never claim completion without evidence. Use statuses: NOT STARTED, IN PROGRESS, IMPLEMENTED—UNVERIFIED, VERIFIED, BLOCKED.

## 12. Current status snapshot (2026-11-17)

| Area | Status | Evidence / next action |
|---|---|---|
| Existing dictionary UI | Existing implementation; owner previously approved the current direction | Preserve it; only make requested functional changes |
| Omax UI and send flow | IMPLEMENTED; PREVIOUS PREVIEW RESPONSE VERIFIED; LATEST PROMPT CHANGE NEEDS PREVIEW RETEST | Real Token Harbor response confirmed in Lovable Preview on 2026-11-17 before the 2026-11-17 prompt-contract update; production and APK remain unverified |
| Token Harbor secret `Omax` in Lovable | Owner reports it exists; preview request succeeded | Never request its value; verify server-only isolation in production and inspect logs safely |
| Omax preview | REAL RESPONSE VERIFIED (2026-11-17) | Preserve evidence; recheck only if implementation changes |
| Omax production deployment | NOT VERIFIED | Confirm current project/workspace, deploy and test a real request |
| Omax tutor personality and teaching behavior | RUNTIME PROMPT INTEGRATED; AUTOMATED REPO CHECK AND PREVIEW RETEST PENDING | `src/lib/omax-prompt.ts` is wired into `/api/omax`; tests are included in CI; latest Vercel build was blocked by account build-rate limit, not verified as a source build result |
| Learner memory and concept progress | STORAGE-NEUTRAL CONTRACTS + BROWSER-LOCAL CONVERSATION HISTORY IMPLEMENTED; UI BUILD NOT VERIFIED; ACCOUNT MEMORY NOT PERSISTED | `/omax` saves, restores, reopens, renames, and deletes chats in this browser only; tested helper module is covered by repository CI configuration; no Supabase sync or cross-device memory |
| Video educator research | BROAD DISCOVERY COMPLETE; 27 DISCOVERY RECORDS IMPORTED | `src/lib/learning-catalog-seed.ts`; all records remain draft and recommendation-ineligible pending lesson review |
| Video recommendations | IMPLEMENTED IN REPOSITORY — UNVERIFIED | `src/lib/recommendations.ts`; strict approved/verified/available gates and explainable ranking; no UI integration yet |
| Video feedback | PURE AGGREGATION AND MODERATION FLAGS IMPLEMENTED — UNVERIFIED; COLLECTION NOT ENABLED | `src/lib/learning-feedback.ts`; ten-account threshold, resource/creator separation, technical-report review flags; no data collection or persistence |
| Omax learning-intelligence specifications | OWNER APPROVED FOR IMPLEMENTATION (2026-11-17) | Product, personality, memory, video research, feedback, catalog, recommendation, curriculum, quality, and roadmap specs are documented.
| Supabase Auth for this project | NOT STARTED / NOT VERIFIED | Inspect existing Supabase setup before creating anything |
| Activation-code database and admin workflow | NOT STARTED | Design schema, RLS, Edge Functions |
| Single active device/session | NOT STARTED | Implement backend-enforced session takeover |
| Capacitor / Android APK | NOT STARTED | Compatibility assessment first |
| Existing brand/logo in APK | NOT VERIFIED | Inspect existing repository assets; preserve owner's supplied logo |
| Public download website | NOT STARTED | Build after app release pipeline is understood |

## 13. How future contributors/agents must work

At the start of every work session:
1. Read this file and `AGENTS.md`.
2. Inspect the actual repository state and recent commits; do not assume this status snapshot is still current.
3. Update the status table and checklist as work progresses.
4. Distinguish implemented code from verified behavior.
5. Preserve the existing approved UI and brand.
6. Ask only for genuinely missing owner decisions; do not ask them to repeat facts already recorded here.
7. Never expose or request secret values.


## 14. Learning-content quality and curriculum expansion (RESEARCH COMPLETE; IMPLEMENTATION APPROVED 2026-11-17)

The owner completed a broad Arabic/English educator and video discovery research pass, documented in `docs/OMAX-VIDEO-INTELLIGENCE.md`. Supporting specifications now define Omax's tutor behavior, memory, recommendation and learner-feedback policies. This closes broad discovery and the specification review. The owner approved implementation of the learning-intelligence systems on 2026-11-17. That approval does not authorize a UI redesign, language expansion, bulk dictionary edits, curated video import without a separately approved cohort, Supabase migrations outside the Lovable-managed workflow, or Lovable credit spend.

### Core product purpose
The dictionary must genuinely teach programming and technical concepts to complete beginners—not merely display terminology, polish Omax, or prioritize visual UI work. Content quality is a first-class product requirement.

### Beginner-first explanation standard
- [ ] Assume the learner may be starting from absolute zero.
- [ ] Explain each English technical term in clear, accessible Arabic before relying on it.
- [ ] Do not assume the learner has strong English skills. Translate/explain unfamiliar words and acronyms in context.
- [ ] Explain what a concept is, why it exists, what problem it solves, where it is used, and how it relates to neighboring concepts.
- [ ] Introduce technical connections and workflows gradually; do not throw terms such as API, hosting, deployment, backend, repository, or framework at the learner without explaining them.
- [ ] Use a simple explanation first, then a deeper explanation, then a practical example. Keep the learning sequence coherent and cumulative.
- [ ] Include realistic examples and beginner-friendly analogies where they clarify the idea, without allowing analogies to replace the technically correct explanation.
- [ ] Avoid unexplained English-heavy paragraphs, shallow one-line definitions, and jargon chains.

### Visual teaching assets
- [ ] Add a meaningful visual explanation/image for each foundational concept or lesson where a visual materially improves understanding.
- [ ] Visuals must teach the concept, not serve as decoration.
- [ ] For HTML, for example, show the structural skeleton of a plain page or building-frame analogy, and a rendered page with structure only—no CSS styling or aesthetic embellishment—so the learner can see what HTML contributes by itself.
- [ ] Use diagrams, labeled screenshots, before/after examples, and simple visual breakdowns where appropriate.
- [ ] Each visual must have an explanatory caption and be connected to the exact concept it teaches.
- [ ] Do not generate or commission a large image set until the owner has researched and approved the content scope and visual direction.

### Programming language coverage
- Current available language sections are Python and JavaScript only.
- The owner wants broader language coverage in the future, but explicitly does NOT want language expansion implemented now.
- [ ] First improve the quality, completeness, and learning order of the existing content.
- [ ] Later, plan additional languages based on an owner-approved list and a consistent curriculum template.
- [ ] Do not add languages simply to increase the language count; each language needs a coherent beginner path and practical examples.

### Future Vibe Coding learning section (deferred)
The owner plans a dedicated learning area about using AI tools effectively to build software ("Vibe Coding"). This is a future initiative, not current scope. Potential curriculum topics to refine with the owner include:
- What Vibe Coding means, what it can and cannot do, and how to use it responsibly.
- What a prompt is and how prompt clarity, context, constraints, examples, and acceptance criteria affect results.
- How to write, improve, test, and iterate on prompts.
- Distinct AI task types and workflows such as Research, Coding, Explain, Debugging, Planning, Review, and Documentation.
- The strengths, limitations, and best-fit tasks of different AI tools and models; avoid treating tools as interchangeable.
- Practical demonstrations and exercises.
- Ready-to-use prompt templates that learners can copy into tools such as Claude, then inspect and evaluate the result.
- How to verify generated code, test it, understand changes, protect secrets, and avoid blindly trusting AI output.
- How to choose the right tool for a task and provide it with the necessary project context.

This topic list is provisional, not a finalized curriculum. The owner will research and provide additional requirements before implementation. Do not inflate scope or promise features/content without an approved plan and realistic budget.

### Execution boundary
- Research and specification documents are now available: `docs/OMAX-VIDEO-INTELLIGENCE.md`, `docs/OMAX-PERSONALITY.md`, `docs/OMAX-MEMORY-SPEC.md`, `docs/video-feedback-spec.md`, `docs/OMAX-PRODUCT-SPEC.md`, and `docs/IMPLEMENTATION-ROADMAP.md`.
- The current authorized scope includes implementation of the specified learning-intelligence systems in dependency order.
- Preserve the approved UI and existing dictionary content unless a separate change is approved.
- Do not import the curated resource cohort until the owner approves its exact membership.
- Do not edit `supabase/migrations/` or create database schema directly; follow the Lovable-managed database workflow in `AGENTS.md` after the data model is ready.
- Do not consume Lovable credits or send a Lovable request without separate explicit approval.


## 15. Omax content intelligence specifications (DOCUMENTED; NOT IMPLEMENTED)

The documentation-only continuation added four focused specifications:
- `docs/OMAX-CONTENT-CATALOG-SPEC.md`: normalized creator/course/resource/concept/lesson/exercise/visual records, provenance, evidence statuses, version freshness, and curated import safeguards.
- `docs/OMAX-RECOMMENDATION-ENGINE-SPEC.md`: eligibility filters, ranking order, learner fit, explainable shortlists, diversity, feedback safeguards, evaluation, and fallbacks.
- `docs/OMAX-CURRICULUM-KNOWLEDGE-MAP.md`: learning domains/tracks, three learner entry journeys, concept relationships, prerequisite graph, mastery evidence, and coverage gaps.
- `docs/OMAX-CONTENT-QUALITY-SPEC.md`: beginner-first explanations, bilingual terminology, technical verification, code examples, exercises, meaningful visuals, sources, publication states, and defect severity.

These documents define policy and logical models only. No dictionary content, lesson catalog, video catalog, recommendation engine, visual assets, UI, application code, database schema, or Supabase migration was changed. No Lovable credits were used. Any import, content authoring, runtime integration, database design, or Lovable work remains subject to the approval gates in `docs/IMPLEMENTATION-ROADMAP.md`.


### Implementation checkpoint — 2026-11-17 (expanded)

- Owner approved implementation of the learning-intelligence systems; Lovable credit use remains separately prohibited without explicit approval.
- Added `src/lib/learning-catalog.ts` with storage-agnostic types for creators, courses, resources, concepts, lessons, exercises, and visual assets; integrity validation; prerequisite-cycle detection; evidence/publication consistency checks; and recommendation eligibility gating.
- Added `src/test/learning-catalog.test.ts` with focused validation and eligibility tests.
- The catalog currently contains no imported research candidates. The first curated cohort still requires owner selection/approval; discovery evidence is not treated as publication approval.
- This code checkpoint is IMPLEMENTED AND CI VERIFIED (2026-11-17; run 44116326503). No UI, dictionary term content, Supabase schema/migrations, or Lovable credits were changed.


#### Expanded implementation batch

- Imported 27 exact candidate resources from the closed research shortlist into `src/lib/learning-catalog-seed.ts`, across Python, JavaScript, HTML/CSS, C#, C++, algorithms/DSA, and computer-science foundations. These are discovery records only: all are draft, not approved, and unavailable status remains unknown until link checks. They cannot be recommended.
- Added `src/lib/recommendations.ts`: explainable, deterministic shortlist ranking with hard gates for approval, verified evidence, availability, subject/topic, language, level, prerequisites, exclusions, creator rejection, and result caps.
- Added `src/lib/learner-memory.ts`: storage-neutral memory/progress contracts, secret/sensitive-category rejection, provenance-aware conflict resolution, and two-distinct-activity mastery evidence. It performs no persistence or network calls.
- Added tests for seed integrity/publication gates, recommendation filters/ranking, and learner-memory privacy/mastery behavior.
- Added CI workflow `.github/workflows/ci.yml` (Bun frozen-lockfile install, lint, unit tests, production build). The repository has a `bun.lock`; the workflow has not yet produced a verifiable run in this session.
- All new code remains IMPLEMENTED AND CI VERIFIED (run 44116326503 at commit `93baa061c65e633d82b73357ac95753cbdc4568f`): targeted ESLint, strict TypeScript check, full unit-test suite, and production build passed. No UI integration, feedback collection, database changes, or Lovable credit use.


- Added `src/lib/learning-feedback.ts` with separate resource/creator feedback records, one-record-per-account aggregation, minimum ten independent accounts before crowd averages appear, and editorial-review flags for technical/outdated/broken-link reports. Added unit tests. Collection and persistence remain disabled.


### Verification record — 2026-11-17

- GitHub Actions run [44116326503](https://github.com/omgh32456u-wq/omar-s-code-compass/actions/runs/44116326503) completed successfully on commit `93baa061c65e633d82b73357ac95753cbdc4568f`.
- Passed: formatting of new modules, ESLint on all new learning-intelligence modules/tests, repository-wide strict TypeScript check, full Vitest suite, and production build.
- Repository-wide `bun run lint` remains outside this CI gate because the pre-existing codebase has a large formatting backlog; new modules are formatted and linted explicitly.
- CI success verifies code quality/build only. It does not mean the feature is deployed, integrated into the chat UI, persisted to a database, or verified on Android.


## Runtime tutor integration update — 2026-11-17

- Added a provider-neutral Omax teaching contract in `src/lib/omax-prompt.ts` and connected it to the server-side `/api/omax` route.
- Added automated tests for teaching structure, honest code execution claims, resource evidence gating, and untrusted dictionary context.
- Added request payload and aggregate conversation-size limits to the Omax endpoint.
- Updated stale UI copy that described AI replies as disconnected; it now accurately says the AI is connected in Preview while production is not verified.
- Because the runtime prompt changed after the earlier successful Preview test, Preview must be retested before claiming the updated tutor behavior is verified.
- The API's current in-memory rate limiter is process-local and is not a sufficient production abuse-control mechanism in a horizontally scaled/serverless deployment. A shared server-side limiter and authenticated entitlements remain release blockers.


## Omax conversation continuity update — 2026-11-17

- Added browser-local conversation history to `/omax`: automatically save the current conversation, restore the most recently active conversation on return, start a new chat, reopen older chats, rename chats, and delete chats.
- Conversation history is stored in this browser on this device under a versioned localStorage key. It is not synced to an account, Supabase, another browser, or another device.
- The sidebar explains the local-only storage boundary. Users can delete individual conversations. No conversation transcript is sent to a new model request except the active conversation's bounded recent message window.
- This is not the full learner-memory system: structured summaries, concept progress persistence, account isolation, cross-device retrieval, and server-side deletion lifecycle remain unimplemented.


## Omax implementation continuation — 2026-11-17

- Integrated the tutor behavior contract into the live server route through `src/lib/omax-prompt.ts`; added tests and bounded request/response sizes.
- Implemented browser-local conversation history in `/omax`: create, automatic save, restore most recently active chat, reopen, rename, and delete; added Arabic/English labels and an explicit local-only storage disclosure.
- Extracted conversation parsing and mutation into `src/lib/omax-conversations.ts` with unit tests for malformed storage, ordering/caps, title preservation, deletion, and character budgets.
- Updated the GitHub Actions workflow to format and lint the new Omax modules/tests and run the existing full typecheck, test suite, and production build.
- **Verification boundary:** a fresh repository CI result has not been returned for the latest commits. The latest Vercel status is **failure due to account build-rate limit** (the status target explicitly reports `build-rate-limit`); this is not evidence that the source build itself failed. The latest tutor prompt and chat UI therefore still require a fresh Preview round-trip.
- No Lovable credits were spent. No Supabase schema/migrations, RLS, production deployment, or Android APK work was performed.

## Owner decision — initial subscription pricing (2026-11-17)

The owner selected the following initial paid plans for the current release:

| Plan | Price (EGP) | Duration |
|---|---:|---:|
| Monthly | 60 | 1 month |
| Two months | 100 | 2 months |
| Annual | 450 | 12 months |

Calculated savings against buying separate monthly plans:
- Two-month plan: EGP 120 reference total → EGP 100, saving 16.7%.
- Annual plan: EGP 720 reference total → EGP 450, saving 37.5%.

Do not advertise a 45% annual saving against the EGP 60 monthly reference; the accurate saving is 37.5%. The effective annual monthly cost is EGP 37.50. These prices are the owner's selected launch pricing, subject to any later explicit revision. Do not add Lifetime, trials, or additional subscription durations to the current launch plans unless the owner explicitly re-approves them. Future content additions and improvements are part of the ongoing product roadmap; do not expand current implementation scope now.

The owner explicitly wants to freeze feature expansion and finish the current release before adding more content, tracks, or teaching depth. Prioritize closing the current Omax implementation/verification checkpoint, then proceed to Supabase-backed accounts, activation, and subscription enforcement. No Guest Mode.

## Omax backend migration authorization and readiness check (2026-11-17)

The owner has now asked to proceed with moving Omax's runtime backend from the current TanStack/Lovable /api/omax route to Supabase Edge Functions. This supersedes the earlier future-migration-only sequencing note, but does not authorize spending Lovable credits. Do not send a Lovable AI build request or use credits without separate explicit approval.

### Verified current implementation
- src/routes/omax.tsx calls same-origin /api/omax.
- src/routes/api.omax.ts calls Token Harbor at https://tokenharbor.ai/v1/chat/completions, model deepseek-v4.1-flash:free, using process.env[Omax].
- Current endpoint has process-local in-memory IP rate limiting; this is not durable/distributed and is not sufficient production abuse protection.
- Omax conversation history is currently browser-local; it is not Supabase-persisted.
- No Supabase URL/project reference, Edge Function deployment, or Supabase secret configuration for this Omax project is present in the inspected repository/context.

### Migration sequence (do not cut over prematurely)
1. Identify the exact existing Supabase project using its project URL/reference; do not create a duplicate project.
2. Confirm Supabase Auth and project API configuration; keep the anon/publishable key client-side only and service-role credentials server-only.
3. Implement the Edge Function proxy for Token Harbor, with server-side TOKEN_HARBOR_API_KEY secret, input validation, bounded request/response sizes, timeouts, safe error mapping, and durable rate limiting.
4. Integrate authenticated user identity and server-side entitlement checks before enabling paid Omax access. The public client must never be trusted to assert subscription status.
5. Keep the existing /api/omax route available during staged testing. Compare real responses, error handling, latency, CORS, auth enforcement, and secret isolation from a real client.
6. Switch the frontend to the Supabase Function only after verification; retain a rollback path until production validation.
7. Remove the old route and Lovable Omax secret only after the Supabase path is confirmed stable and no longer used.

### Blocking prerequisites / policy
- The exact Supabase project URL/reference is not yet recorded; obtain it from the owner before targeting any project. Never ask for secret values.
- AGENTS.md currently says to keep AI model calls on Lovable's gateway and reserves database/schema changes for Lovable-managed workflow. That policy conflicts with the newly requested Supabase Edge Function architecture. Resolve the repository governance instruction through its approved Lovable-managed process before changing protected schema/AI-gateway files; do not silently bypass it.
- Do not claim migration complete until a deployed Edge Function has passed real authenticated client tests, including unauthorized/expired entitlement rejection, provider errors, rate limits, and proof that provider/service-role secrets are absent from browser and APK bundles.
- Current Omax UI and local conversation behavior must be preserved; no redesign or unrelated content expansion is in scope.


## Owner requirements consolidation — 2026-11-19

- Added mandatory owner contract: [`docs/OWNER-PRODUCT-REQUIREMENTS.md`](docs/OWNER-PRODUCT-REQUIREMENTS.md). It consolidates the end-to-end first-run signup → activation → Dashboard journey; returning-user sign-in; route-level access gating; language-shape registration design; password-rule feedback; Omax progressive streaming and truthful animated activity states; teaching/Markdown/visual requirements; educator/video research and recommendation behavior; learner feedback; profile/avatar behavior; stale-copy cleanup; and acceptance tests.
- Updated `AGENTS.md` to require reading the owner contract and this plan before every task, then the relevant detailed specifications. It also explicitly prohibits Lovable credit spend or agent requests without separate, task-specific owner approval.
- Existing research/specification assets were found in the repository and must be preserved: `docs/OMAX-VIDEO-INTELLIGENCE.md`, `src/lib/learning-catalog-seed.ts` (27 draft discovery records), catalog/recommendation/quality/curriculum/memory/personality/feedback specifications, and pure recommendation/feedback logic. Draft discovery records are not yet editorially approved or recommendation-eligible; UI/runtime integration and persistence must be verified separately.
- Owner-tested Preview on 2026-11-19 and reported: the Omax naming preference appears, then Dashboard is shown without the mandatory registration/activation journey; language-shape registration UI is missing; Omax answer text appears only after generation rather than progressively; activity label is static; JavaScript educator recommendation request receives a generic refusal; rendered teaching output is poorly structured; profile/avatar and stale copy issues remain. These are owner-reported defects, not yet independently reproduced in this documentation-only pass.
- Latest known auth implementation commit remains `de8d86c9aaae618b12fb808e6730d296b5c5c9a2`; it added a protected `/api/omax` check but did not prove root-route/Dashboard gating or complete signup/activation.
- Documentation commits on 2026-11-19:
  - `d801bd3153ec0092c3f63cb1be0c97e098396a21` — added owner product requirements contract.
  - `1ab9fc53b46be6a0cf8cd4f85f00af317f301546` — updated `AGENTS.md` with mandatory continuity rules.
- No application code, UI, database schema, Supabase functions/secrets, or Lovable project was changed in this documentation consolidation. No Lovable credits were spent. Preview/production behavior was not retested.

## Owner expansion decisions — 2026-11-19 (DOCUMENTED; NOT IMPLEMENTED)

- Added `docs/OWNER-EXPANSION-ROADMAP-2026-11-19.md` to preserve the owner's new post-activation onboarding, Omax navigation/avatar/visual identity, X/R brand distinction, and future curriculum directions.
- Updated `AGENTS.md` so future contributors must read this expansion roadmap before touching the relevant areas.
- **Post-activation onboarding direction:** after successful registration/sign-in and activation, present separate compact steps for multi-select programming languages (Python, JavaScript, Dart, C++, C#, Java), preferred display name, full date of birth (day/month/year wheels; no 18+ restriction), and a Beginner-to-Professional horizontal skill slider with a smooth red-to-green scale and expressive crossfading icon. Every choice can be edited later in Profile. Include Confirm and localized Not now actions; Arabic formal wording is «ليس الآن». Egyptian/Saudi wording is undecided. The existing Omax preferred-name step must be reviewed to avoid accidental duplication.
- **Omax navigation proposal:** consider a persistent bottom-navigation Omax entry so the assistant can be opened from dictionary pages; potentially move Favorites to Settings/secondary navigation. This is a proposal, not a final navigation decision; inspect usability and preserve discoverability before changing.
- **Omax visual direction:** explore a subtle blue-eyed AI avatar, friendly “Hi there” greeting, occasional gentle idle glance/smile animation around 10-second intervals, restrained blue orbit rings on the nav icon, and low-contrast animated blue/violet/green ambient depth on the Omax page. Animations must be decorative only, never imply camera/gaze tracking, support reduced motion, and preserve contrast/performance in light and dark modes.
- **Brand distinction proposal:** softly radiant blue treatment for Omax's differentiating X and the owner's mark's R, applied consistently to existing approved assets/placements without changing their shapes.
- **Future learning scope:** Vibe Coding; a locked placeholder for the owner's intentionally undisclosed future section; advanced AI tool mastery/integrations (examples: ChatGPT for planning/reasoning, Claude for coding/project implementation, Perplexity for research, Canva for visual production); a potentially premium AI Agent engineering track (design/customization/integrations, free vs paid approaches, Supabase/data persistence/auth/RLS/encryption/secrets); and a comprehensive hosting/cloud/deployment curriculum (including Cloudflare and Vercel).
- Tool roles, capabilities, prices and integrations are illustrative and must be re-verified before lessons are published. Monetization education must not promise income. The surprise section's topic must not be guessed.
- **Launch gate reaffirmed:** the owner does not want to publish until the educational content system is complete and high quality, even if UI/backend are otherwise ready. Build a curriculum coverage matrix, detailed beginner-to-advanced lessons, examples, exercises, visuals, references, and editorial verification before release.
- This is documentation only. No app code, UI, database, Supabase, deployment, or Lovable project was changed. No Lovable credits were used. All implementation remains subject to separate, explicit owner approval and budget-aware batches.

## Omax intelligence completion is the immediate priority — owner reaffirmation 2026-11-19

The owner explicitly prioritizes completing Omax's identity, adaptive teaching, runtime recommendations, resource diversity, feedback and evaluation before new Omax visual polish or the expanded post-activation onboarding. Work should be done directly in the repository where possible; Lovable is not assumed to be required. No Lovable credit or paid-service use without separate explicit approval.

### Repository inspection snapshot (2026-11-19)

Inspected the current main-branch files:
- `src/lib/omax-prompt.ts` is connected to `src/routes/api.omax.ts`. It defines Omax identity, bilingual teaching, beginner-friendly explanation and resource honesty. It currently receives dictionary context only; it does not receive the learner's selected languages, skill level, topic progress, personal resource preferences or persisted feedback.
- `src/routes/omax.tsx` calls `/api/omax`, awaits a complete JSON response, then appends the assistant message. It is **not streaming**.
- `src/routes/api.omax.ts` returns a completed JSON reply from Token Harbor. The current model constant is `deepseek-v4.1-flash:free`; the endpoint does not yet expose incremental chunks.
- `src/lib/recommendations.ts` contains deterministic, explainable pure ranking logic with learner level/language/entry-state and excluded resource/creator IDs. It is not connected to the Omax chat request/UI.
- `src/lib/learning-feedback.ts` contains pure resource/creator aggregation helpers, one record per account and a 10-independent-account crowd-signal threshold. Its file explicitly says collection/persistence/public display are not implemented.
- `src/lib/learning-catalog.ts` defines catalog types, validation and eligibility gating. `src/lib/learning-catalog-seed.ts` contains 27 discovery candidates, all draft and not recommendation-eligible until reviewed.
- `docs/OMAX-PERSONALITY.md`, `docs/OMAX-MEMORY-SPEC.md`, `docs/OMAX-RECOMMENDATION-ENGINE-SPEC.md`, `docs/video-feedback-spec.md`, `docs/OMAX-CONTENT-QUALITY-SPEC.md`, `docs/OMAX-CONTENT-CATALOG-SPEC.md`, and `docs/OMAX-CURRICULUM-KNOWLEDGE-MAP.md` contain substantial design/policy work. They do not prove runtime integration.
- `src/routes/omax.tsx` already shows Omax 1.0 Free and disabled/coming-soon entries for Omax X-plain and Omax Ultra. Do not advertise the latter models as available until real model routing, entitlement and billing are implemented.
- Existing browser-local chat history is not the same as account-scoped learner memory or persistent feedback.

### Immediate implementation order

1. **Runtime learner context:** inspect profile/store/auth data model and pass only relevant, privacy-safe learner context to Omax: selected languages, overall self-assessed level, separate language/topic familiarity where available, explanation language/style preferences, demonstrated concept evidence and personal resource preferences. Do not infer knowledge from age. Keep unknown fields unknown.
2. **Adaptive teaching:** update/test the Omax prompt and runtime context assembly so explanations adapt depth and prerequisites without omitting concepts from the curriculum or blocking advanced content. Avoid repeating demonstrated basics unnecessarily. Support alternative teaching approaches when the learner says one is not working.
3. **Owner identity and model truth:** add the approved concise creator facts for Omar Elhady, with strict boundaries against inventing exact age, experience duration, city or biography. Preserve Omax as the assistant identity. Keep Omax 1.0 Free available; X-plain and Ultra remain unavailable until implemented and secured.
4. **Catalog editorial readiness:** inspect the 27 candidate records, verify current links and content, review specific videos/courses and technical correctness, record evidence and approval states. Do not bulk-mark draft records approved or let draft candidates reach learner-facing recommendations.
5. **Recommendation runtime integration:** connect the recommendation engine to actual user intent and available learner context; produce varied, explainable options with meaningful differences in topic, language, level, format and educator. Do not show the same popular channel/video by default for every learner/request.
6. **Feedback lifecycle:** create recommendation-event and feedback capture flows; distinguish watched/not watched; ask at most once; separate resource and creator feedback; support personal preferences and moderation. Persist only when a secure account/backend design is available. Keep private per-user feedback separate from global crowd signals.
7. **Rating-aware ranking safeguards:** a personal rating changes that learner's future recommendations, not everyone else's. Creator and individual-resource ratings remain separate. Crowd ranking requires at least 10 independent accounts plus abuse/moderation safeguards; low sample, coordinated bursts, duplicate accounts and technical complaints cannot automatically determine global quality. Technical reports require editorial review.
8. **Streaming:** implement genuine server-to-client progressive streaming only if provider/runtime support is confirmed. Preserve partial output, cancellation, retry and conversation behavior. Never fake streaming by replaying an already-complete response.
9. **End-to-end verification:** test multiple learner profiles, multiple topics, repeated questions, distinct educator preferences, negative/positive personal ratings, low-sample/global thresholds, draft-resource exclusion, Arabic/English, streaming behavior, and regression of chat history/access control.

### Immediate scope boundary

- New avatar/eyes/orbit animation, animated Omax background, Omax bottom-navigation placement and X/R logo treatment remain documented future work; they are lower priority than the Omax intelligence completion gate.
- The new post-activation language/name/birthday/skill onboarding remains documented future work. Its selected languages and level will eventually feed the learner-context pipeline, but do not build it before the current runtime context integration is planned against the actual profile schema.
- Future activation website/help link: registration/activation should eventually link to a real official website with written, image and video instructions for account creation, obtaining a valid code, redeeming it and signing in. Keep this configurable; do not ship a dead/placeholder URL.
- Omax X-plain and Omax Ultra are future non-free models and must remain unavailable until provider/model routing, entitlement enforcement, pricing and user-facing terms are genuinely ready.

### Current status

**Omax intelligence phase: IN PROGRESS / NOT COMPLETE.** Existing prompt, pure catalog/recommendation/feedback logic and documentation are valuable foundations, but runtime personalization, recommendation UI integration, feedback collection/persistence, editorially approved resource pool, genuine streaming and end-to-end evaluation remain incomplete. No code was changed in this 2026-11-19 repository inspection/documentation pass; no Lovable credits were used.

### Scoped auth visual fixes — 2026-11-20

- IMPLEMENTED—UNVERIFIED on `feature/android-capacitor-shell`: sign-up alone no longer uses the owner's blue profile banner as the media poster/fallback; the Profile banner and sign-in behavior remain unchanged. JavaScript and TypeScript showcase glyphs are centered with direction-independent SVG anchoring.
- Changed UI files: `src/components/AuthMedia.tsx` and `src/components/LanguageShowcase.tsx`. Per the owner's explicit scope limit, no tests, typecheck, build or browser review were run; Preview and production remain unverified for these changes.
