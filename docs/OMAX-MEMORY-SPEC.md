# Omax Memory & Learner Adaptation Specification

Status: **DESIGNED; BROWSER-LOCAL CONVERSATION HISTORY IMPLEMENTED; ACCOUNT-SCOPED LEARNER MEMORY NOT IMPLEMENTED**
Last reviewed: 2026-11-17

## 1. Purpose

Omax should preserve useful learning continuity without treating every conversation as one giant permanent transcript. Memory exists to reduce repetition, adapt teaching, and help the learner continue projects or study paths across chats.

Memory must be transparent, scoped, correctable, and privacy-conscious. It must not become an excuse to infer sensitive traits or retain irrelevant personal details.

## 2. Three memory layers

### Layer A — Active conversation context
- Holds the current chat's messages and working state.
- Used for immediate references, code snippets, unresolved questions, and current task context.
- This is the most detailed and short-lived layer.
- When the user starts a new chat, do not silently pretend the entire previous transcript is active context.

### Layer B — Conversation summary
Create/update a compact structured summary when a conversation becomes long, is closed, or reaches a meaningful milestone.

Suggested fields:
- conversation_id and summary_version;
- title/topic;
- learner goal and task;
- concepts explained;
- concepts the learner demonstrated or struggled with;
- decisions and preferences relevant to the task;
- code/project state and important file references;
- unresolved questions and next action;
- summary timestamp and confidence/source.

Summaries should preserve decisions and open loops, not reproduce the whole conversation. Separate what the learner said from what Omax inferred.

### Layer C — Persistent learner memory
A small cross-chat profile containing only information that is useful for future learning.

Candidate fields:
- preferred explanation language;
- preferred level of detail, if consistently expressed;
- current learning goals and active study paths;
- programming languages/tools the learner is studying;
- demonstrated concepts and recurring misconceptions;
- accessibility or learning-format preferences explicitly requested;
- active project context when the learner asks Omax to continue it.

Do not automatically store every question, every code sample, personal secrets, passwords, API keys, precise location, sensitive health or identity data, or unrelated personal-life details.

## 3. Memory confidence and provenance

Every persistent memory item should have:
- value;
- category;
- source type (explicit_user_statement / repeated_observation / system_summary);
- source conversation/message reference where available;
- created_at and updated_at;
- confidence (high / medium / low);
- optional expires_at or review_after;
- status (active / superseded / disputed).

Rules:
- Explicit user statements outrank inferred patterns.
- One isolated behavior is not a stable preference.
- Do not convert a temporary goal into a permanent identity.
- When facts conflict, prefer the most recent explicit correction and mark the old value superseded.
- If a remembered fact materially changes an answer, surface it briefly when useful; do not dump the memory profile.

## 4. Retrieval policy

At the start of a new chat:
1. Identify the current learning task.
2. Retrieve only memory categories relevant to that task.
3. Prefer a project summary when the user asks to continue a project.
4. Do not inject unrelated history.
5. If memory is missing or ambiguous and materially affects correctness, ask one concise question.
6. Never fabricate continuity or claim that a task was completed based only on an old plan.

Within a chat, active context takes precedence over stored summaries. A current correction immediately overrides conflicting older context for the current task.

## 5. Learner model is not a permanent label

Track progress by concept, not one global "skill score".

Suggested concept state:
- unseen;
- introduced;
- practicing;
- demonstrated_with_help;
- demonstrated_independently;
- needs_review.

Each state should carry evidence:
- what question/exercise was used;
- whether the learner solved independently or with hints;
- date;
- confidence;
- next recommended review.

Do not mark mastery from a single correct multiple-choice answer or from "I understand" alone. Use multiple signals and allow the learner to correct the record.

## 6. User controls and transparency

The product should eventually provide:
- a way to inspect the learner memory summary;
- a way to correct inaccurate items;
- a way to ask Omax not to use a topic;
- a way to delete individual or all learner-memory data, subject to clearly explained retention/legal constraints;
- a way to clear a conversation and its summary;
- clear distinction between deleting a chat and deleting cross-chat memory derived from it.

Do not claim deletion until the backend confirms it. Deletion should cascade to derived summaries and cached embeddings/indexes where applicable, subject to documented backup-retention limits.

## 7. Privacy and security principles

- Collect the minimum data required for educational continuity.
- Do not store credentials, secrets, payment details, or authentication tokens in memory.
- Avoid sensitive personal profiling.
- Keep learner memories private to the authenticated account.
- Enforce access controls server-side; never trust a client-supplied user_id.
- Encrypt data in transit and use the platform's appropriate at-rest protections.
- Use retention and deletion policies for conversation content, summaries, and memory separately.
- Do not use private learner conversations as public training/recommendation examples without a separate lawful basis and explicit consent.
- Aggregate analytics must not expose raw conversation content or identify learners.
- If the product is used by minors, apply age-appropriate privacy defaults and obtain any legally required guardian consent before collecting data that requires it.

## 8. Suggested logical data model (backend-neutral)

- LearnerProfile: account_id, preferred_language, explanation_style, active_goals, created_at, updated_at.
- Conversation: id, account_id, title, created_at, updated_at, archived_at.
- ConversationMessage: id, conversation_id, role, content, attachment_refs, created_at.
- ConversationSummary: id, conversation_id, version, summary_json, created_at, updated_at.
- LearnerMemoryItem: id, account_id, category, value_json, provenance, confidence, status, created_at, updated_at, expires_at.
- ConceptProgress: id, account_id, subject, concept_id, state, evidence_json, last_practiced_at, next_review_at.
- MemoryAuditEvent: id, account_id, action, target_type, target_id, created_at.

These are logical entities only. Do not create database migrations or tables until the backend phase is explicitly approved and RLS policies are designed.

## 9. Memory lifecycle

- Create/update summaries at meaningful milestones, not after every message.
- Merge duplicate memories rather than accumulating copies.
- Expire temporary context when it is no longer useful.
- Reconfirm stale goals before using them to shape a long-term plan.
- When a user asks to forget or correct something, stop using the disputed item immediately and follow the product's deletion/correction workflow.
- Keep an audit trail for memory changes without retaining the sensitive content being deleted.

## 10. Acceptance tests

1. A learner opens a new chat about a topic from a previous session; Omax retrieves only the relevant summary.
2. An unrelated new question does not receive irrelevant project or personal history.
3. A current correction overrides a stale memory.
4. A temporary preference is not stored as permanent after one occurrence.
5. A learner can inspect and correct a memory item.
6. Deleting a conversation handles its summary and derived memory according to the documented choice.
7. A memory item with low confidence is not stated as fact.
8. A learner can ask Omax not to use a remembered topic.
9. No secret or sensitive credential is stored.
10. Two accounts cannot access each other's conversations, summaries, or memory.

No database schema, migration, or runtime memory feature is created by this specification.


CI verification: GitHub Actions run [44116326503](https://github.com/omgh32456u-wq/omar-s-code-compass/actions/runs/44116326503) passed formatting/lint for the new modules, strict TypeScript, the full unit-test suite, and production build on 2026-11-17. This does not verify deployment, UI integration, persistence, or Android behavior.


## Implementation checkpoint — browser-local conversation history (2026-11-17)

The Omax page now implements a limited first layer of conversation continuity:

- Conversation messages are stored in browser localStorage on the current device.
- The user can create a new chat, reopen an earlier chat, rename it, and delete it.
- The most recently active conversation is restored when Omax is reopened.
- The interface explicitly states that this history is local to the current browser/device.

This does **not** implement account-scoped persistent learner memory, structured summaries, concept progress, cross-device sync, server-side access controls, or backend deletion. Do not describe it as full memory. Browser-local chat history may contain user-entered text; users should not enter passwords, API keys, or other secrets into Omax.
