# Omax Product Specification

Status: **PRODUCT DIRECTION DEFINED; PART OF IMPLEMENTATION VERIFIED ON PREVIEW**
Last reviewed: 2026-11-17

## 1. Product purpose

Omax is a bilingual (Arabic/English) programming tutor and learning companion for absolute beginners through developing programmers. It combines:
- a programming dictionary and concept explanations;
- an AI tutor that teaches, explains, guides, and debugs;
- structured learning resources and video recommendations;
- learner progress and controlled memory across conversations.

Omax must teach understanding, not merely return code or definitions. The learner should understand what a concept means, why it exists, how it works, and how to use it.

## 2. Target learners and entry levels

Omax must distinguish:
1. **New to programming:** no assumed coding background.
2. **Knows programming, new to a language:** understands core ideas but is learning syntax and ecosystem.
3. **Knows the language, new to a topic:** needs focused instruction on a specific concept.

Do not use one permanent beginner/intermediate label to decide every response. Track progress by subject and concept.

## 3. Language and accessibility

- Arabic and English learning experiences, with correct RTL/LTR behavior.
- When explaining in Arabic, introduce English technical terminology with a clear Arabic meaning.
- Keep programming syntax, identifiers, and API names exact.
- Support mixed Arabic explanation and English technical vocabulary.
- Use concise explanations first, with optional depth.
- Visual teaching assets should explain concepts, not decorate them; add them only when the content and visual direction are approved.

## 4. Tutor behavior

The authoritative behavior specification is docs/OMAX-PERSONALITY.md. Core requirements:
- cheerful, engaging, patient, honest, and technically exact;
- explain the concept and reason before large code blocks or resource links;
- start simple and deepen progressively;
- use small examples with walkthrough and expected output;
- define unfamiliar terms and acronyms;
- adapt to learner evidence and current request;
- use progressive hints and useful exercises;
- never claim code was executed when it was not.

## 5. Memory and learning adaptation

The authoritative memory specification is docs/OMAX-MEMORY-SPEC.md.

Three layers:
1. active conversation context;
2. compact structured conversation summaries;
3. minimal persistent learner memory and concept progress.

Memory must be relevant, transparent, correctable, and deletable. Explicit user statements outrank inference. Do not retain secrets, credentials, sensitive personal details, or irrelevant chat history. Retrieve only the context relevant to the current task.

## 6. Video and external learning resources

The research inventory and evidence boundaries are maintained in docs/OMAX-VIDEO-INTELLIGENCE.md.

Omax should recommend a resource only when:
- its topic matches the learner's actual goal;
- prerequisites and learner entry level are compatible;
- language and course scope fit;
- evidence status and limitations are visible;
- its technical and pedagogical quality meet the relevant threshold.

The current inventory includes Arabic and English candidates across Python, JavaScript, HTML, CSS, C#, C++, algorithms, and data structures. Discovery does not equal full review. Do not call every listed resource verified.

The recommendation policy is specified in docs/OMAX-RECOMMENDATION-ENGINE-SPEC.md and the catalog/evidence model in docs/OMAX-CONTENT-CATALOG-SPEC.md. The feedback behavior is specified in docs/video-feedback-spec.md. Each explicit recommendation is recorded; a one-time later feedback prompt can be skipped or dismissed; no nagging. Aggregate feedback is separate from editorial quality and creator reputation.

## 7. Dictionary content principles

- Treat the dictionary as a teaching resource, not a glossary of one-line definitions.
- Explain what a concept is, why it exists, where it is used, how it works, examples, common mistakes, and relationships to adjacent concepts.
- Preserve current approved content and structure unless content edits are explicitly approved.
- Do not bulk-edit terms or add new programming languages without an approved scope and quality process.
- Current existing dictionary sections are Python and JavaScript; wider language coverage is a future content decision, not an automatic implementation task.

## 8. Conversation experience

The existing Omax UI foundation is intended to support separate conversations, a new-chat action, conversation navigation, and a message composer. Product behavior requirements:
- a learner can create a new conversation, return to an earlier one, and continue its context;
- the active conversation should be restored when navigating away and back;
- separate chats must not be treated as one undifferentiated transcript;
- conversation history and summaries follow the memory specification;
- image questions and attachments must be accurately labelled according to what is actually supported.

Do not claim persistence or history behavior is implemented unless verified in the running product.

## 9. Model and service behavior

- Current provider configuration documented by the owner: Token Harbor, base URL https://tokenharbor.ai/v1, model deepseek-v4.1-flash:free, runtime secret name Omax.
- The browser must call the application's server endpoint; provider credentials remain server-side.
- Do not expose secrets in client bundles, logs, repository files, or APK assets.
- Do not silently fall back to a paid model or incur provider costs without explicit approval.
- Explain provider rate limits and temporary unavailability honestly.
- Model names shown in UI must reflect real availability, not decorative labels.

## 10. Implementation and verification status

As of 2026-11-17, the project history records a successful real AI response in Lovable Preview using the Token Harbor integration. This verifies a preview round-trip only. It does **not** establish production deployment, Android APK functionality, robust abuse protection, or long-term availability.

| Capability | Status |
|---|---|
| Existing Omax UI foundation | Implemented; preserve approved design |
| Real AI request in Lovable Preview | Verified in preview per 2026-11-17 project record |
| Production deployment and real response | Not verified |
| Android APK and hosted server integration | Not verified |
| Conversation persistence and cross-chat summaries | Not implemented/verified |
| Persistent learner memory and concept progress | Designed; not implemented |
| Video catalog/recommendation engine | Research inventory exists; not implemented |
| Per-recommendation learner feedback | Designed; not implemented |
| Supabase schema, RLS, auth, subscriptions | Not implemented/verified |

## 11. Scope and approval gates

Current pre-backend work is specification and documentation only:
- finalize personality and teaching behavior;
- finalize memory and learner adaptation;
- finalize resource catalog and evidence model;
- finalize recommendation and feedback rules;
- finalize implementation dependencies and acceptance tests.

Do not modify UI, dictionary content, app code, database migrations, or Supabase schema as part of this documentation phase. Do not spend Lovable credits without explicit approval.

## 12. Curriculum and content quality

- The curriculum hierarchy, prerequisite relationships, learner pathways, and mastery evidence are defined in docs/OMAX-CURRICULUM-KNOWLEDGE-MAP.md.
- The editorial, technical, exercise, visual, and publication quality gates are defined in docs/OMAX-CONTENT-QUALITY-SPEC.md.
- The structured resource catalog and review provenance are defined in docs/OMAX-CONTENT-CATALOG-SPEC.md.
- The recommendation eligibility, ranking, explanation, and evaluation policy is defined in docs/OMAX-RECOMMENDATION-ENGINE-SPEC.md.
- These documents are design specifications, not implemented features. Existing dictionary content is not changed by authoring them.

## 13. Source-of-truth documents

- docs/OMAX-PERSONALITY.md
- docs/OMAX-CONTENT-CATALOG-SPEC.md
- docs/OMAX-RECOMMENDATION-ENGINE-SPEC.md
- docs/OMAX-CURRICULUM-KNOWLEDGE-MAP.md
- docs/OMAX-CONTENT-QUALITY-SPEC.md
- docs/OMAX-MEMORY-SPEC.md
- docs/OMAX-VIDEO-INTELLIGENCE.md
- docs/video-feedback-spec.md
- docs/IMPLEMENTATION-ROADMAP.md
- PROJECT_PLAN.md


## Conversation continuity implementation note — 2026-11-17

Omax now has browser-local conversation history with create, reopen, rename, delete, and most-recent-chat restoration. The UI discloses that history stays in the current browser/device. This is a local continuity feature only; account synchronization, cross-device retrieval, structured learner memory, and Supabase persistence remain out of scope until the backend phase is authorized and implemented.
