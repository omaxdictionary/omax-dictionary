# Omax Content Catalog and Evidence Registry

Status: **DESIGNED — NOT IMPLEMENTED; NO CONTENT IMPORT AUTHORIZED**
Last reviewed: 2026-11-17

## 1. Purpose

Define a trustworthy, maintainable catalog for programming concepts, lessons, courses, playlists, individual videos, exercises, and visual teaching assets. The catalog is a structured source of truth; it is not the recommendation engine and it does not imply that every discovered resource should be imported.

## 2. Catalog principles

- Keep concepts, lessons, creators, courses/playlists, individual videos, exercises, and visual assets as distinct record types.
- Prefer one record per independently recommendable video or coherent course module.
- Preserve canonical source URLs and provenance.
- Separate factual metadata, editorial judgments, learner feedback, and model-generated suggestions.
- Never infer that a creator's entire channel is suitable because one video is good.
- Never mark a resource verified merely because it was discovered, popular, or recommended by a model.
- Support Arabic and English independently; expose coverage gaps by subject and level.
- Do not bulk-import the discovery inventory. Begin with a small curated cohort only after owner approval.

## 3. Logical record types

### 3.1 Creator

Fields:
- creator_id: stable internal identifier;
- canonical_name and aliases;
- primary_channel_url and platform;
- languages_used (observed, not assumed from location);
- subjects and technologies covered;
- official_links;
- creator_review_status;
- notes and last_checked_at.

Creator reputation is not the same as the quality of a particular video. A creator record must not automatically certify every resource.

### 3.2 Course or playlist

Fields:
- course_id;
- creator_id;
- title and canonical_url;
- platform;
- language;
- subject and intended learning outcomes;
- ordered module/video references when order is meaningful;
- stated level and prerequisites;
- publication/update range;
- course_review_status;
- last_checked_at.

A playlist can be incomplete, reordered, or contain unrelated videos. Record observed structure rather than assuming a complete curriculum.

### 3.3 Individual resource

A resource can be a video, article, official documentation page, interactive tutorial, or other approved learning item.

Required logical fields:
- resource_id and resource_type;
- title and canonical_url;
- creator_id/publisher;
- language of instruction;
- subject, topic, and specific learning objective;
- target entry level;
- prerequisites and prerequisite confidence;
- scope: overview, fundamentals, focused concept, guided project, reference, algorithms, or practice;
- estimated duration when known;
- publication date and last updated date when available;
- language/runtime/framework/toolchain and relevant version;
- practice support: none, examples, exercises, project, quiz, or repository;
- captions/transcript availability where known;
- accessibility notes;
- evidence_status;
- editorial review record;
- last_link_check_at and availability_status.

Optional fields must remain absent or explicitly unknown when evidence is unavailable. Do not invent duration, level, dates, or prerequisites.

### 3.4 Concept and lesson

A concept record represents a teachable programming idea; a lesson record is a planned instructional unit.

Concept fields:
- concept_id, canonical_name, aliases;
- domain and language/framework applicability;
- concise definition;
- learning objectives;
- prerequisite concept IDs;
- related and contrasting concept IDs;
- common misconceptions;
- mastery criteria;
- localization status for Arabic and English.

Lesson fields:
- lesson_id, title, language;
- concept IDs covered;
- learning objectives;
- prerequisite lesson/concept IDs;
- explanation outline;
- examples and expected outputs;
- exercise references;
- resource references;
- estimated study time;
- review status.

Do not treat a dictionary term and a complete lesson as interchangeable.

### 3.5 Exercise and visual asset

Exercise fields: objective, prompt, starter code when applicable, expected result, difficulty, hints, solution/explanation, language, and validation status.

Visual asset fields: asset_id, concept/lesson relation, asset type, source or generation provenance, explanatory purpose, caption/alt text, language, review status, and rights/permission status. A visual must teach a specific point; decoration alone is not a reason to add it.

## 4. Evidence and review statuses

Use controlled statuses:
- DISCOVERED: found during research; not yet inspected.
- METADATA_REVIEWED: basic source metadata checked.
- TRANSCRIPT_REVIEWED: transcript or substantial text inspected.
- PARTIALLY_REVIEWED: only a clearly documented portion inspected.
- TECHNICAL_CHECKED: examples or claims checked against authoritative references or execution where safe and practical.
- FULLY_REVIEWED: the complete resource was reviewed by a human reviewer against the rubric.
- VERIFIED: meets the required technical, pedagogical, accessibility, and source checks for the specific intended use.
- NEEDS_REVIEW: evidence is insufficient, conflicting, or outdated.
- STALE: content may be obsolete due to version or ecosystem changes.
- UNAVAILABLE: removed, private, blocked, or broken.
- REJECTED: reviewed and unsuitable, with a reason.

Status is per resource, not per creator. Record reviewer, date, evidence examined, scope reviewed, findings, and limitations.

## 5. Provenance and change history

For each review event store:
- reviewer identity or approved reviewer role;
- timestamp;
- evidence type (metadata, transcript, source code, execution, official docs, full viewing);
- exact portion or timestamp range reviewed where relevant;
- claims checked;
- issues found;
- decision and reason;
- next review trigger/date.

Never overwrite a prior review without history. If a resource changes materially, downgrade or re-open its status until rechecked.

## 6. Version-sensitive guidance

For programming content, record relevant language/runtime/framework versions. Mark guidance stale when:
- syntax or APIs have changed;
- installation instructions no longer work;
- dependencies are unsupported;
- security advice is obsolete;
- the video teaches a deprecated workflow without warning.

A dated video can remain useful for fundamentals, but version-sensitive claims must be clearly qualified.

## 7. Inclusion and exclusion policy

Include a resource only when:
- its canonical source and publisher are identifiable;
- the topic and learning objective are clear;
- language and intended level are known or explicitly uncertain;
- its evidence status is honest;
- it contributes something not already adequately covered.

Exclude or quarantine:
- broken, pirated, copied, or suspicious sources;
- misleading titles or materially incorrect instruction;
- unsafe code or credential-handling practices without adequate warning;
- content that depends on undisclosed prerequisites;
- low-quality AI-generated material without accountable review;
- duplicate uploads unless there is a clear accessibility or language reason.

## 8. First import cohort

The first cohort should be deliberately small and balanced:
- cover the current supported subjects rather than overfilling one language;
- include both Arabic and English where a suitable reviewed source exists;
- prioritize foundational concepts and high-value gaps;
- include official documentation where it complements video instruction;
- retain unreviewed candidates in the research inventory, not the verified catalog.

The owner must approve the cohort before import. Research discovery alone is not import approval.

## 9. Search, deduplication, and maintenance

- Normalize URLs while preserving the canonical destination and platform-specific identifiers.
- Detect duplicate videos, re-uploads, translated versions, and playlist membership.
- Keep alternate-language editions linked but distinct.
- Recheck links periodically and when a learner reports an unavailable resource.
- Re-review version-sensitive resources after major ecosystem releases.
- Keep a visible last-checked date and do not silently replace a resource with a different one.

## 10. Privacy and data separation

The catalog must not contain learner chat contents, private feedback comments, personal identifiers, or provider secrets. Learner feedback belongs to the feedback subsystem and should be linked by opaque IDs with appropriate access controls.

## 11. Acceptance criteria

- Every recommendable resource has a unique ID, canonical URL, publisher, language, topic, level, and evidence status.
- Unknown metadata is represented as unknown, not fabricated.
- Creator, course, resource, concept, lesson, exercise, and visual asset records are distinguishable.
- Review history and stale/unavailable states are representable.
- Arabic and English coverage can be measured per subject and level.
- Unreviewed resources cannot appear as verified recommendations.
- Duplicate and version-sensitive resources can be identified.
- No import occurs without owner approval.

## 12. Implementation boundary

This document defines a logical catalog only. It does not prescribe final database tables, authorize Supabase schema changes, import content, alter dictionary data, or authorize application code/UI changes. Those require separate approval and implementation planning.


CI verification: GitHub Actions run [44116326503](https://github.com/omgh32456u-wq/omar-s-code-compass/actions/runs/44116326503) passed formatting/lint for the new modules, strict TypeScript, the full unit-test suite, and production build on 2026-11-17. This does not verify deployment, UI integration, persistence, or Android behavior.
