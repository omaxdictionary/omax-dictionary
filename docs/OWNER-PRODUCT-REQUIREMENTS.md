# Owner Product Requirements & Non-Regression Contract

Status: **OWNER REQUIREMENTS CONSOLIDATED — IMPLEMENTATION AND UI VERIFICATION PENDING**
Last reviewed: 2026-11-19
Owner: Omar
Product: **Programming Dictionary** (subtitle: **For Developers**); assistant: **Omax**

> This is the mandatory owner-facing product contract. Read it before every Omax, authentication, dashboard, profile, chat, learning-resource, or visual-design task. If an implementation conflicts with this document, stop and resolve the conflict before changing code. Do not silently omit a requirement because it is not in the current component or prompt.

## 0. Mandatory workflow for every future task

1. Read this file in full.
2. Read `AGENTS.md` and `PROJECT_PLAN.md`.
3. Read the relevant detailed specifications linked below (personality, catalog, video intelligence, recommendations, feedback, memory, curriculum, content quality).
4. Inspect the current repository and the actual route/component before proposing or changing behavior. Do not assume a feature is absent because it is not visible in one screen; check its code, tests, data and status.
5. Before implementation, make a short checklist mapping every requested change to the exact file/component, dependencies, and acceptance test. Identify conflicts and unknowns explicitly.
6. Preserve existing working features and approved design. No unrelated redesign, deletion, schema change, provider change, or feature expansion.
7. Never spend Lovable credits, send a Lovable agent request, or trigger a paid service without Omar's explicit approval for that specific execution. GitHub repository operations do not authorize Lovable credit use.
8. Work in small, reviewable commits. After each change, update this document and `PROJECT_PLAN.md` with the exact status and evidence.
9. Separate **implemented**, **automated-test passed**, **preview verified**, **production verified**, and **APK verified**. Never promote one status into another.
10. At handoff, report: files changed, commit SHA, tests actually run and results, what was not tested, deployment/preview status, and remaining blockers. Never claim a successful live flow without a real target-environment test.

## 1. Product identity and navigation labels

- Product title in the app header: **Programming Dictionary**.
- Subtitle directly below/in the intended smaller muted style: **For Developers**.
- Do not use the old header label "قاموس عمر" as the product name.
- Preserve the existing approved visual identity and owner assets; do not replace them with generic branding.
- The assistant is named **Omax**. The initial name-preference question (what Omax should call the learner) is an intentional existing personalization step. Preserve it, but it must not bypass the mandatory account/activation entry flow described below.

## 2. Mandatory first-run account and activation journey

### 2.1 Non-negotiable access rule

There is **no Guest Mode**. A new, signed-out, unactivated, expired, or otherwise unauthorized visitor must not enter the application dashboard or protected Omax experience.

Required first-run sequence:

1. Open app.
2. If there is no valid authenticated account, show the registration/sign-in entry experience. Do not render the normal Dashboard behind it or briefly expose it during hydration.
3. New user chooses **Create account** and registers using the approved account method (email + password; Google may appear only if actually configured and supported).
4. After successful account creation, show the **activation-code** step.
5. Validate and redeem the code server-side.
6. Only after the account is authenticated **and** has a valid active entitlement **and** owns the active device session, allow entry to the Dashboard and Omax.
7. Returning users with a valid account and active entitlement sign in and proceed without entering a new activation code every time.
8. If the entitlement is missing, expired, revoked, or invalid, route the user to the correct activation/renewal state; never silently grant access.
9. If auth/session/subscription validation fails due to a network/server error, show a recoverable error and retry action. Do not mislabel a technical failure as "needs activation" and do not fail open into the Dashboard.
10. Sign-out returns to the authentication entry screen and clears protected UI state.

The route-level/root application gate must enforce this sequence. Hiding only the Omax tab/page is insufficient. Protect dashboard routes and all protected data/API calls as well as navigation. During initial auth hydration, show a deliberate loading/splash state rather than the Dashboard.

### 2.2 Account, activation and device rules

- Supabase Auth account identity is the basis of access.
- Activation code is single-use and atomically binds to the first account that redeems it.
- The code grants an account entitlement; it is not a recurring login password.
- Subscription duration and expiry are enforced server-side.
- Existing valid subscribers log in normally; they do not re-enter a consumed code on every login.
- One account has one active device/session at a time. A new explicit login/takeover invalidates the previous active session; the old device must lose protected access and receive a clear message.
- Do not claim any of these flows are complete until tested with real accounts, a real activation code and two devices.
- Never request or expose passwords, raw activation codes, Supabase service-role keys, or provider API secrets in logs, source, screenshots, or chat.

### 2.3 Registration screen and password feedback

- Preserve the agreed programming-language identity/video concept on the registration screen. The video is a replaceable standalone asset, not hard-coded into a component. The earlier proposed location is `public/media/auth/registration-intro.mp4` with a poster/fallback; verify the actual current asset before claiming it exists.
- The language-shape motion should use the agreed programming-language forms (Python, JavaScript, Dart, C++, C#, Java) and remain visually smooth and lightweight.
- 2026-11-20 scoped update, IMPLEMENTED—UNVERIFIED: sign-up no longer uses the owner's blue profile banner as its media poster/fallback; the in-app Profile banner is unchanged. The JavaScript and TypeScript glyphs now use centered, direction-independent SVG anchoring. No tests, build or browser review were run in this pass at the owner's instruction.
- Provide the agreed compact language controls and language-shape visual treatment; do not substitute large generic language cards without approval.
- On password entry, show a live, visible checklist underneath the field for the agreed password rules (including the 8-character minimum and the approved uppercase/lowercase/number/symbol checks). Each requirement changes state clearly as it is met, using restrained red/green status styling consistent with the previously approved Mizano pattern. Do not invent weaker rules or claim validation is secure based only on client UI; server/auth provider remains authoritative.
- Error, success, focus, loading and disabled states must be visually distinguishable and localized.

### 2.4 Language choice

- Arabic and English must both be supported throughout registration, activation, app shell, Dashboard, Omax, settings and profile.
- Correct RTL/LTR layout, alignment, punctuation, mixed Arabic/English technical terms and code direction are required.
- Use the previously agreed language-selection shapes/controls from the approved design. The current observed absence of those shapes is a defect to investigate, not permission to remove the feature.
- Language switching must not lose entered form data or abruptly break layout.

## 3. Omax chat: response delivery and activity states

### 3.1 Actual streaming, not delayed full-message reveal

- Omax responses should appear progressively as the model generates them (streaming/token or chunk rendering), not remain invisible until the entire answer is complete and then appear all at once.
- The composer should become usable/disabled according to the actual request lifecycle; prevent accidental duplicate sends while a request is pending.
- Preserve partial text if a stream fails, and show a clear retry/continue state where technically possible.
- Distinguish time to first token from total response time in diagnostics. Do not hide latency by displaying fake text.
- If the provider/runtime does not support streaming in the current route, report that limitation and design a verified alternative; do not claim streaming is implemented until a long multi-paragraph response has been observed arriving progressively in Preview and production.

### 3.2 Dynamic Omax activity indicator

- Replace the static "Omax is Thinking" label with a polished, subtle animated state: a moving shimmer/glow or equivalent continuous motion that feels alive without distracting from reading.
- Activity labels may include **Analyzing**, **Remembering**, **Searching**, **Preparing explanation**, and **Writing response** only when the corresponding action is actually happening or supported by reliable request-stage signals.
- Do not fabricate tool use, memory retrieval, web search, code execution, or background reasoning. If exact internal stages are not observable, use honest generic states such as "Preparing your answer" / "Writing response" with animation.
- Localize all activity labels in Arabic and English.
- Respect reduced-motion preferences and avoid excessive animation.

## 4. Omax teaching quality and response presentation

Omax is a programming teacher for absolute beginners through developing programmers, not a bare chatbot. Apply `docs/OMAX-PERSONALITY.md` and the following owner-specific presentation requirements.

### 4.1 Teach clearly and in a learner-friendly way

- Answer the actual question directly; do not refuse a reasonable learning-resource question by saying Omax cannot recommend educators when the research catalog exists.
- Adapt to the learner's current foundation, language familiarity, topic progress, and requested depth.
- When asked "I'm weak in JavaScript; who explains it simply?", identify the learner's level and language preference from available context, then search/filter the curated catalog and recommend suitable educators/videos with reasons. If catalog coverage is insufficient, say so honestly and perform discovery only if the product has an approved search capability; do not invent creators or links.
- Teach the learner itself when requested, but do not use "I can teach you" as a substitute for answering a request for external educators.
- Keep explanations logically sequenced, with meaningful section hierarchy, concise paragraphs, examples, line-by-line walkthroughs when useful, expected output, practical use and common mistakes.
- Avoid repetitive Markdown decoration. Do not use `#`, `*`, repeated separators, bolding, or emoji as visual filler. Use semantic headings, short lists, code blocks, tables only when useful, and whitespace deliberately.
- Important terms and key ideas may receive restrained emphasis. Color is reserved for meaningful semantic roles (for example: keyword, warning, output, success, important term), with a small accessible palette and sufficient contrast in light/dark themes. Never flood the answer with colored words or badges.
- Use emoji selectively where they improve motivation, navigation or friendly tone; never add them to every heading or sentence. Keep the experience engaging without childishness.
- Avoid huge undifferentiated walls of text. For long lessons, use a clear title, short introduction, ordered sections, examples and a compact recap.
- Preserve technical accuracy. Define new English technical terms in Arabic when the explanation is Arabic, and keep code identifiers/syntax exact.

### 4.2 Code and interactive teaching

- Code examples must be readable, syntax-highlighted where supported, and separated from prose.
- Explain important lines and expected output; do not dump large code blocks without context.
- Provide exercises, hints and small knowledge checks when pedagogically useful; do not force an exercise into every short answer.
- Distinguish syntax, runtime, logic and design errors.
- Never say code was executed unless it actually was.
- Support contextual images/diagrams when a visual materially clarifies a concept (for example DOM tree, memory model, layout, algorithm flow). Prefer genuine relevant educational/reference imagery or project-approved assets, not AI-generated pictures presented as factual screenshots or source material.
- Images must be relevant, accurate, accessible, responsive and accompanied by useful alt text/captions. If no trustworthy image is available, explain with a simple diagram or text rather than inserting a misleading picture.
- The assistant should decide when an image genuinely improves the lesson; do not add images decoratively or to every answer.

### 4.3 Rendering and typography

- Render Markdown semantically and consistently. Headings must have a clear hierarchy and spacing; lists must be lists; code must be code; inline emphasis must not appear as literal formatting clutter.
- Do not display raw Markdown markers as repeated decorative characters. Verify actual rendered output, not just prompt wording.
- Use comfortable line length, line spacing, paragraph spacing, and RTL/LTR-aware code blocks.
- Keep visual design calm, accessible, and consistent with the rest of the product. Use a restrained semantic color system and avoid excessive color.
- Test a short answer, a long structured lesson, a multi-line code sample, Arabic mixed with English terms, and a response containing a real image/diagram.

## 5. Learning resources, educators, videos and research

This is a core product capability and must not be dropped from the implementation plan.

### 5.1 Existing research is in the repository

The prior research work is not supposed to be recreated from memory. Inspect and preserve these files/data first:
- `docs/OMAX-VIDEO-INTELLIGENCE.md` — research dossier and source inventory.
- `src/lib/learning-catalog-seed.ts` — 27 draft discovery records (not yet editorially approved or recommendation-eligible).
- `docs/OMAX-CONTENT-CATALOG-SPEC.md` — catalog model and evidence lifecycle.
- `docs/OMAX-RECOMMENDATION-ENGINE-SPEC.md` — matching, filtering, ranking and explanations.
- `docs/OMAX-CONTENT-QUALITY-SPEC.md` — editorial and technical review standards.
- `docs/video-feedback-spec.md` — learner reviews and aggregate feedback.
- `docs/OMAX-CURRICULUM-KNOWLEDGE-MAP.md` — learning tracks, prerequisites and mastery.
- `src/lib/recommendations.ts` and `src/lib/learning-feedback.ts` — pure logic currently in repository; inspect current status/tests before assuming UI integration.

Research scope includes Arabic and international/English educators and resources across programming languages and topics, with learner levels, teaching clarity, quality, technical correctness, course scope, prerequisites, and evidence. The inventory includes candidates across Python, JavaScript, HTML, CSS, C#, C++, algorithms and data structures. The 27 seed records are **discovery drafts**, not a final approved recommendation list.

### 5.2 Recommendation behavior

- For a learner request, match exact topic, language, level, prerequisites, scope and available time.
- Include both Arabic and English candidates where relevant, but do not force both when one language is clearly preferred.
- Recommend specific videos or coherent course modules, not only a channel name, whenever the data supports it.
- Explain why each option fits, its level, prerequisites, length/scope and evidence/review status.
- Distinguish creator/channel reputation from an individual video's quality.
- Do not rank by views/subscribers/popularity alone.
- Never describe a draft/unreviewed item as vetted or verified.
- If no suitable catalog item is approved, explain the gap; do not return a generic refusal or fabricated recommendations.
- The recommendation engine exists as pure repository logic, but user-facing chat/catalog integration and persistent data must be separately verified.

### 5.3 Reviews and learner feedback

- Keep editorial review separate from learner ratings.
- Keep individual video feedback separate from creator/channel feedback.
- Record explicit recommendation events and ask for feedback at most once later; allow skip/dismiss and never nag.
- A learner who did not watch must not be asked to rate teaching quality.
- Do not expose private identities or comments in public aggregates.
- Existing specification uses a minimum of 10 independent accounts before crowd averages affect public ranking; display sample count and distribution, not just a mean.
- Technical errors, outdated lessons and broken links require editorial review even if ratings are high.
- Feedback logic in the repository is not proof that feedback UI, storage or aggregation is live.

## 6. User profile and avatar

- Remove the duplicate static Omar brand/avatar icon from the user-facing app header. The product brand/logo and the signed-in user's avatar are distinct entities.
- Show one user avatar/profile control in the appropriate header location.
- Avatar source priority: authenticated provider/account photo when available; otherwise the user's chosen app avatar; otherwise a neutral default.
- Offer a small set of original app avatars with a developer/programming identity (code, terminal, brackets, abstract dev symbols). Do not use copyrighted characters or generic duplicated Omar logos.
- Tapping the avatar opens the user's profile panel/page, not a buried Settings-only flow.
- The profile lets the user edit display name and avatar/photo. Persist changes to the authenticated profile and reflect them everywhere the user's name/avatar appears.
- Keep the owner's separate brand/creator profile (banner, owner message, WhatsApp/contact details) distinct from ordinary user profile data. Never replace or merge it with a learner's avatar.
- Dashboard greeting must use the current saved display name dynamically (with a safe fallback), not hard-coded "Omar".
- Verify profile changes persist after reload and appear consistently in header, Dashboard and relevant account surfaces.

## 7. Dashboard and stale copy cleanup

- Preserve the approved Dashboard layout; remove obsolete placeholder or prototype copy that falsely describes the current connection state.
- Remove stale card text such as "AI connected in preview / production not verified" from the learner-facing Dashboard if it is merely development metadata. Keep verification truth in developer documentation/status, not as user-facing product copy.
- Remove stale chat-composer disclosure saying images stay on this device and are not uploaded if it no longer describes the actual supported image flow. Replace with accurate concise privacy copy only if needed and verified.
- Remove obsolete sidebar text claiming conversations are saved only in this browser/device if account-backed persistence has since been implemented. Until that is implemented, do not falsely imply cloud/account sync: either retain a concise truthful disclosure in an appropriate location or omit redundant copy only when the UI no longer makes a misleading persistence claim.
- Remove duplicate or obsolete status labels from Dashboard cards, chat, and menus. Audit all visible copy in Arabic and English; do not blindly delete disclosures that are still materially true.
- The Omax personalization name question may remain as a first-time assistant preference, but it must not be the only onboarding step or let a new user reach Dashboard without registration and activation.

## 8. Conversation history and memory

- Preserve separate conversations: new chat, list/reopen, rename, delete, and restore last active chat on return.
- Current browser-local history must not be represented as account-synced. Check `docs/OMAX-MEMORY-SPEC.md` before implementing account memory.
- Long-term memory must be minimal, relevant, transparent, correctable and deletable. Never retain secrets or sensitive personal details.
- Keep current conversation context distinct from structured summaries and persistent learner progress.
- Any move to Supabase/account storage requires explicit privacy, RLS, retention and deletion design and approval.

## 9. Acceptance checklist before declaring this product checkpoint complete

### Access and onboarding
- [ ] Fresh signed-out visitor never sees Dashboard; root gate shows registration/sign-in.
- [ ] New registration cannot reach Dashboard until a valid activation code is redeemed.
- [ ] Returning valid subscriber signs in without re-entering a consumed activation code.
- [ ] Expired/missing entitlement blocks protected routes and APIs.
- [ ] Auth hydration never flashes the Dashboard.
- [ ] Password checklist updates live and follows the approved rules.
- [ ] Arabic/English controls and RTL/LTR are present and functional.
- [ ] Existing name-preference step is preserved in the correct position and cannot bypass auth.

### Omax interaction and teaching
- [ ] Long response streams progressively; it does not appear only after full completion.
- [ ] Activity indicator is animated, accessible and truthful about stages.
- [ ] Arabic and English activity states work.
- [ ] Markdown headings/lists/code render cleanly without visible marker clutter.
- [ ] Short, long, code-heavy and Arabic/English mixed lessons are readable.
- [ ] Contextual educational visuals appear only when useful and are sourced accurately.
- [ ] JavaScript educator request returns appropriate catalog recommendations or an honest catalog-coverage explanation, not a generic refusal.

### Resources and feedback
- [ ] Research dossier and all 27 draft records are preserved.
- [ ] Draft records are not falsely labelled approved/verified.
- [ ] Recommendation UI is actually connected to catalog and ranking logic.
- [ ] Feedback prompt is once-only, skippable and non-nagging.
- [ ] Creator ratings and video ratings remain separate and privacy-safe.

### Profile and product UI
- [ ] One learner avatar control is shown; duplicate Omar brand avatar removed from user slot.
- [ ] User can edit display name and avatar from profile.
- [ ] Profile persists after reload and updates Dashboard greeting.
- [ ] Dashboard header reads "Programming Dictionary" and "For Developers".
- [ ] Stale preview/development notices are removed from learner-facing surfaces where appropriate and verified privacy disclosures remain accurate.

### Release evidence
- [ ] Relevant automated tests pass.
- [ ] Fresh Preview test covers all above flows.
- [ ] Production is separately tested before being called verified.
- [ ] Android is separately tested before being called verified.
- [ ] `PROJECT_PLAN.md` and this document record exact commit, test run, target environment and remaining limitations.

## 10. Current known implementation boundary (2026-11-19)

This section is a checkpoint, not a claim that the above requirements are complete.

- The repository already contains detailed Omax specifications for personality, memory, video research, content catalog, recommendation ranking, feedback, curriculum and content quality. Do not recreate or discard them.
- The repository records 27 draft research entries in `src/lib/learning-catalog-seed.ts`; draft status means they cannot automatically be recommended as vetted resources.
- Pure recommendation and feedback logic exists, but chat integration, UI, persistence and live learner-facing feedback remain separate work.
- The recent auth commit `de8d86c9aaae618b12fb808e6730d296b5c5c9a2` added server-side access checks to `/api/omax`; it did not prove the root app route is gated before Dashboard rendering, nor did it verify full registration/activation.
- The owner observed that the latest Preview opened the Omax naming question and then the Dashboard without first presenting registration/activation; this is a reported product defect that must be reproduced and fixed.
- The owner also observed missing agreed language-shape UI, static/delayed Omax response behavior, static thinking label, generic refusal to recommend JavaScript educators, raw/poorly structured Markdown presentation, stale Dashboard/chat disclosures, hard-coded greeting, duplicate Omar logo/avatar controls, and profile editing buried in Settings. Treat these as open issues until tested and resolved.
- The current Lovable project was reported `out_of_credits`. Do not send Lovable agent requests or spend credits unless the owner explicitly approves after seeing a consolidated scope and cost risk.
- Commit `de8d86c9aaae618b12fb808e6730d296b5c5c9a2` is the latest known auth/security implementation checkpoint; preview deployment of that exact commit was not confirmed.

## 11. Detailed specifications (must remain consistent)

- `docs/OMAX-PRODUCT-SPEC.md`
- `docs/OMAX-PERSONALITY.md`
- `docs/OMAX-MEMORY-SPEC.md`
- `docs/OMAX-VIDEO-INTELLIGENCE.md`
- `docs/OMAX-CONTENT-CATALOG-SPEC.md`
- `docs/OMAX-RECOMMENDATION-ENGINE-SPEC.md`
- `docs/OMAX-CURRICULUM-KNOWLEDGE-MAP.md`
- `docs/OMAX-CONTENT-QUALITY-SPEC.md`
- `docs/video-feedback-spec.md`
- `docs/IMPLEMENTATION-ROADMAP.md`
- `PROJECT_PLAN.md`

When a detailed spec and this owner contract appear to conflict, preserve explicit owner decisions in this file and update the detailed spec in the same scoped documentation change. Never silently choose one.

## 11. Omax completion gate — runtime intelligence, teaching, recommendations and feedback (owner reaffirmation 2026-11-19)

The owner explicitly prioritizes completing Omax's behavior and learning intelligence before new Omax visual polish, expanded onboarding, or unrelated feature work. This is the immediate product priority. Work should proceed directly in the repository where possible, with tests and evidence; do not assume Lovable is required. **No Lovable credits or paid services may be used without separate explicit approval for that execution.**

### 11.1 Omax identity and model family

- The assistant's identity is **Omax**. It is not a generic assistant and must not present itself as a different product or assistant.
- The currently available free model is **Omax 1.0 Free**.
- Two future, stronger, non-free models are planned: **Omax X-plain** and **Omax Ultra**. They are currently unavailable/locked and must not be represented as usable, purchasable, or already deployed.
- Model labels, capabilities, availability and entitlement checks must reflect actual server configuration. A UI lock is not sufficient security for paid model access.
- Preserve the existing model selector concept and clearly distinguish available vs coming-soon models without misleading capability claims.

### 11.2 Owner / creator identity facts and disclosure

When asked who created or developed Omax, or who is behind the Programming Dictionary, answer using only these owner-approved facts:
- The creator/developer is **Omar Elhady** (keep this exact English spelling/name even in Arabic responses).
- Omar is an Egyptian young developer and the creator of Omax.
- He has current and in-progress projects and experience across Web Developing, App Developing, and AI-related work.
- Do not claim that every project is full-stack or that Omar is a full-stack developer.
- Match the specific skill area to the question: discuss web development when asked about web work, app development when asked about apps, and AI when asked about AI. Do not dump every skill into unrelated answers.
- Do not disclose or invent an exact age, birth date, years of experience, city, town, family details, school, contact details, or any additional origin detail. If asked about age, say only that he is a young developer; no exact age is provided. If asked about origin, say Egyptian only; do not infer a city or more precise location.
- Do not fabricate biography, credentials, awards, employment, income, project status, or claims of expertise beyond these approved facts.
- This owner/creator identity is separate from the learner's profile, display name, and Omax's avatar/personality.

### 11.3 Adaptive teaching: a complete tutor, not a one-template answer generator

Omax must teach all learners the same underlying concepts accurately, while adapting the route, depth, vocabulary and examples to their current knowledge. Personalization is a **presentation and sequencing system**, not a reason to omit important material or deny access.

Use available evidence from:
- The learner's selected programming languages.
- Their chosen overall skill level (Beginner → Professional), if supplied.
- Separate familiarity with programming foundations, the specific language, and the current topic.
- Demonstrated concept knowledge and misconceptions, with confidence/provenance.
- Their requested explanation language and preferred teaching format.
- Their own feedback about which explanation styles, educators or resources help them.
- Current task intent (quick answer, deep lesson, debugging, project, practice, resource discovery).

Rules:
- If the learner is a beginner, build the explanation from first principles, define unfamiliar terminology, use small examples and explain each important step.
- If the learner is intermediate or advanced, avoid repeatedly explaining elementary concepts they have reliably demonstrated; connect to their known foundation and move into the requested depth.
- Never assume that a global skill slider means equal knowledge across all languages/topics. A learner may be advanced in JavaScript but new to Python, or know programming but be new to APIs.
- Never skip a concept the learner needs. If prior knowledge is uncertain, briefly check or explain the minimum prerequisite rather than silently assuming mastery.
- The full concept remains available to everyone. Adapt explanation length, order, examples, scaffolding and optional depth; do not remove curriculum coverage based on a profile label.
- Avoid repetitive long answers. Use progressive disclosure: direct answer first, then the necessary explanation, with deeper details/examples available when needed. Do not repeat known material unless it is relevant or the learner asks.
- If the learner says an explanation style does not work for them, try another teaching approach rather than merely paraphrasing the same answer.
- Keep Omax interactive: use short comprehension checks, hints, practical exercises and follow-up prompts when they genuinely help, without turning every response into a quiz or making the learner feel interrogated.
- Support different learning preferences (for example, concise text, detailed step-by-step text, code-first examples, analogy-first explanation, video-led learning) only where the preference is explicitly expressed or reliably learned. Do not stereotype learners or claim one style is scientifically best for a person.
- Explain in an engaging, organized, non-boring way while preserving technical accuracy and appropriate depth.

### 11.4 Recommendation diversity and learner-specific resource matching

The goal is not to return the same popular channel/video for every question. Build a recommendation system that offers different high-quality resources when they better match the learner and the exact request.

For each recommendation, consider:
- Exact topic/subtopic and learning objective.
- Programming language/framework/version where relevant.
- Learner's foundation, language-specific level and topic prerequisites.
- Explanation language (Arabic/English) and requested format.
- Video length/time budget and course-vs-focused-lesson intent.
- Teaching approach and clarity, examples, exercises, pace and depth.
- The learner's own previous feedback about this resource and creator.
- Resource evidence/review status, freshness, availability, captions/transcript and known limitations.
- Diversity: avoid repeating the same channel or near-identical video when another verified, suitable resource offers a meaningful alternative.

Personal fit and editorial quality are separate:
- A learner may personally prefer one educator's voice, pace or examples. Use that learner-specific preference to personalize their results.
- Another learner may prefer a different educator for the same topic. Do not turn one user's preference into a universal quality judgment.
- A low personal rating should normally reduce or suppress that resource for that learner, not automatically damage the creator's global reputation or hide it for everyone.
- A positive personal rating should improve fit for that learner, not automatically promote the resource globally.
- Creator-level feedback and resource/video-level feedback must remain separate. One weak video must not condemn every video from its creator; one excellent video must not certify the entire channel.
- Crowd aggregates may influence broad ranking only after the documented minimum independent sample, abuse checks and moderation rules are met. The existing baseline is at least 10 independent accounts; do not present aggregate scores before that threshold.
- A single rating, small sample, coordinated rating burst, duplicate account, or unreviewed technical complaint must not determine global ranking.
- Technical correctness, broken links, outdated content, unsafe advice and misleading instruction require editorial verification. User feedback is a signal/report, not proof by itself.
- Preserve individual feedback privately and use only appropriately aggregated, privacy-safe signals across learners.
- Explain why a recommendation is shown and offer a meaningful alternative where possible.
- If the catalog has no suitable verified resource, say so honestly and continue teaching directly. Never fabricate a video, creator, URL, review or availability.

### 11.5 Feedback lifecycle and recommendation filtering

Implement the full lifecycle, not only pure aggregation helpers:
1. Record when a resource is actually recommended to a learner, including the learning context and recommendation reason.
2. Ask for feedback at an appropriate later point, at most once per recommendation; allow skip/dismiss and do not nag.
3. Distinguish “not watched” from “watched but not helpful”; do not ask for a teaching-quality rating when the learner did not watch.
4. Collect separate feedback for the specific resource and, when justified, the creator/channel.
5. Capture useful dimensions such as usefulness, clarity, level fit, pace/complexity, practice helpfulness, and technical issue reports.
6. Allow the learner to revise/correct their own feedback where appropriate; prevent duplicate accounts/records from inflating aggregates.
7. Persist feedback to the authenticated account/backend when that infrastructure is ready; do not claim persistence while it exists only in memory/local state.
8. Apply personal preferences to that learner's future recommendations.
9. Apply crowd signals only when independent sample thresholds, moderation and abuse controls are satisfied.
10. Route technical/outdated/broken-link reports for editorial review; a report must not instantly mark a resource false or globally remove a creator.
11. Track catalog evidence/review status independently from popularity and feedback.
12. Test that a learner's feedback changes their own future shortlist while leaving other learners' results and global editorial status unaffected unless a separately justified, reviewed aggregate action occurs.

### 11.6 Streaming and honest interaction

- Implement true progressive response streaming end-to-end if the selected provider/runtime supports it: server response stream, client incremental parsing/rendering, cancellation/error handling, partial response preservation and conversation persistence.
- Current repository inspection found the client awaiting a complete JSON response and the API returning a completed JSON reply; this is not streaming.
- Do not simulate streaming by revealing a completed answer character-by-character.
- Activity indicators must reflect observable request stages only; never fabricate Searching/Remembering/Analyzing actions.
- Preserve Omax's existing chat history, language switching, dictionary context handoff and access gate.

### 11.7 Definition of “Omax complete” before moving priority

Do not declare the Omax intelligence phase complete until all applicable items below are implemented and verified:
- [ ] Owner identity and model-family behavior are accurate and tested with direct questions.
- [ ] The live runtime prompt receives actual learner profile/context (where available) and applies topic/language-specific adaptation.
- [ ] Omax teaches beginners from zero and avoids unnecessary repetition for demonstrated knowledge; advanced access remains available.
- [ ] Interactive teaching behavior is useful, optional and non-repetitive.
- [ ] Actual streaming is verified with a long response arriving progressively, or the provider limitation and an explicitly approved alternative are documented.
- [ ] Catalog records have completed editorial review and verified availability before recommendation use.
- [ ] Runtime recommendations are integrated into Omax and vary appropriately by topic, learner level, language, format and personal preference.
- [ ] Resource-level and creator-level feedback are distinct, collected once, persisted appropriately, and moderated.
- [ ] Personal feedback changes only that learner's future results; aggregate feedback obeys the independent-sample threshold and abuse protections.
- [ ] Repeated-question tests show that Omax does not blindly repeat the same resource when other verified matches exist.
- [ ] UI supports recommendation explanations, useful alternatives, feedback and review-state transparency.
- [ ] Automated tests, Preview tests and (before launch) production tests cover the end-to-end flow.
- [ ] Existing memory, conversation history, access controls, bilingual behavior and current Omax 1.0 Free flow do not regress.

Only after this phase is genuinely complete should the project prioritize the new Omax avatar/background polish and other deferred visual expansion. This ordering does not cancel already-recorded visual requirements; it sequences them after the intelligence work.

## 12. Future public help website and activation guidance

- A future public product website is planned. It should include clear written instructions, annotated images/screenshots and short videos showing how to register, obtain an activation code, redeem it, sign in again and resolve common access issues.
- Registration and activation screens should eventually include a compact, clearly visible website address/link and a help message for users who are unsure what to do or where to obtain a code.
- The site should explain the steps in order and clearly identify the official route for obtaining a valid code. Do not imply codes are freely available or invent a purchase/distribution process before the owner finalizes it.
- Until the website and help pages actually exist, do not show a dead link or pretend the instructions are available. Keep the help slot configurable so the verified website URL can be added later.
- The website is a future release task; it does not block the current Omax code work unless the owner changes priority.

