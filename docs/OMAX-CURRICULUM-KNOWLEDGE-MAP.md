# Omax Curriculum and Concept Knowledge Map

Status: **CURRICULUM FRAMEWORK DESIGNED — DETAILED CONTENT AUTHORING NOT AUTHORIZED**
Last reviewed: 2026-11-17

## 1. Purpose

Define how programming topics, concepts, lessons, prerequisites, exercises, and learning resources connect. The goal is a coherent learning path rather than a flat list of terms or an arbitrary collection of videos.

## 2. Three distinct learning journeys

Omax must distinguish:

### A. New to programming
Start with the purpose of programming, instructions, algorithms, basic problem-solving, values, variables, input/output, conditions, loops, functions, data structures, debugging, and small projects.

### B. Knows programming, new to a language
Briefly assess transferable knowledge, then teach the new language's syntax, runtime, conventions, standard library, tooling, and language-specific differences. Do not force the learner through concepts they already understand.

### C. Knows the language, new to a topic
Start from the requested topic's prerequisites and teach only the missing foundations before moving into the target concept.

A learner may occupy different states in different subjects. Do not assign one permanent global level.

## 3. Curriculum hierarchy

Use this conceptual hierarchy:

- Domain: broad area such as programming fundamentals, web development, databases, or algorithms.
- Track: a coherent learning route within a domain.
- Module: a group of related outcomes.
- Lesson: a teachable unit with a defined objective.
- Concept: a reusable idea that may appear in multiple lessons.
- Exercise/project: evidence that the learner can apply the concept.
- Resource: an external or internal support item linked to a specific objective.

A concept may belong to several tracks. Avoid duplicating the same concept under multiple names; use aliases and cross-links.

## 4. Initial domain map

This is a planning taxonomy, not a promise that all listed content exists today.

### Programming foundations
- What programming is and how programs execute;
- algorithms and step-by-step problem solving;
- values, data types, variables, and constants;
- expressions and operators;
- input and output;
- conditions and Boolean logic;
- loops and iteration;
- functions, parameters, return values, and scope;
- collections and basic data structures;
- errors, debugging, and testing;
- files and basic persistence;
- modularity and code organization;
- object-oriented and functional concepts where appropriate;
- basic software design and projects.

### Web foundations
- how the web works at a beginner level;
- client, server, request, and response;
- HTML document structure and semantic markup;
- CSS selectors, cascade, box model, layout, and responsive design;
- JavaScript in the browser and DOM;
- events, forms, and validation;
- HTTP, APIs, JSON, and asynchronous requests;
- browser storage and security fundamentals;
- accessibility and web performance.

### Development workflow and tools
- terminal and command-line foundations;
- editor/IDE concepts;
- Git, commits, branches, and collaboration;
- GitHub repositories, issues, and pull requests;
- package managers and dependencies;
- environment variables and secret handling;
- build, test, deploy, hosting, and domains;
- debugging logs and version control recovery.

### Backend and data
- backend responsibilities and server processes;
- databases, tables, records, relationships, and queries;
- SQL foundations;
- authentication versus authorization;
- APIs and server-side validation;
- data modeling and migrations;
- access control and Row Level Security;
- backups, privacy, and secure secret management.

### Algorithms and data structures
- complexity intuition before formal notation;
- searching and sorting;
- arrays/lists, stacks, queues, hash maps, and sets;
- recursion;
- trees and graphs;
- traversal and common algorithmic patterns;
- problem decomposition and test cases.

### AI-assisted software development (future track)
- what AI coding tools can and cannot do;
- prompt structure and project context;
- research, planning, implementation, debugging, review, and documentation workflows;
- verifying generated code and testing;
- privacy, secrets, licensing, and safe tool use.

This AI-assisted development track remains provisional and deferred until the owner supplies and approves its curriculum requirements.

## 5. Language tracks

Python and JavaScript are the currently supported dictionary sections according to the product specification. The knowledge map may describe future tracks for HTML, CSS, C#, C++, and other subjects, but listing a track here does not authorize adding its content or exposing it in the product.

Each language track should map:
- language-specific syntax to shared programming concepts;
- runtime and execution model;
- tooling and package ecosystem;
- idiomatic patterns;
- debugging and testing practices;
- practical projects;
- version-sensitive differences.

Do not duplicate general concepts unnecessarily. Link shared concepts to language-specific implementations.

## 6. Prerequisite graph

Represent prerequisites as directed relationships:
- A prerequisite edge means concept A is needed before concept B for the intended learning outcome.
- Related-to edges indicate association but do not imply ordering.
- Alternative-path edges allow different ways to acquire the same foundation.
- Implements-in edges connect a general concept to language-specific syntax or APIs.
- Contrasts-with edges clarify commonly confused concepts.

Avoid cycles in hard prerequisite relationships. A soft recommendation may point backward for review without creating a prerequisite cycle.

Every hard prerequisite should include a reason and confidence. Do not block a learner based on a weakly inferred gap.

## 7. Mastery model

Track progress per concept, not as a single overall score. Suggested states:
- NOT_SEEN;
- INTRODUCED;
- PRACTICING;
- DEVELOPING;
- DEMONSTRATED;
- NEEDS_REVIEW.

A concept is not DEMONSTRATED merely because the learner opened a lesson or watched a video. Evidence can include:
- correct explanation in the learner's own words;
- solving a new, comparable problem;
- debugging or modifying an example;
- completing an exercise without excessive hints;
- successful application in a small project.

Store evidence and confidence separately from the state. Allow a learner to correct or reset progress. Avoid punitive streaks or claims of permanent mastery.

## 8. Lesson contract

Every foundational lesson should define:
1. learning objective;
2. prerequisites;
3. why the concept matters;
4. simple explanation;
5. technically accurate mental model;
6. small example;
7. line-by-line or step-by-step walkthrough;
8. expected output or observable result;
9. common mistakes;
10. guided practice;
11. independent check;
12. next concepts and relevant resources.

Not every lesson needs all elements in equal depth; choose the structure that serves the objective and explain omissions when important.

## 9. Adaptive path behavior

- Diagnose only what is needed for the current learning goal.
- If a prerequisite is missing, explain the gap and offer a short bridge lesson.
- If the learner demonstrates knowledge, allow them to skip repetitive material.
- If the learner struggles, change the explanation or example before merely repeating the same wording.
- Interleave review of older concepts when relevant.
- Distinguish forgetting from never having learned a concept.
- Do not infer mastery from time spent, clicks, or passive video completion alone.

## 10. Coverage and gap analysis

Track coverage by:
- domain and track;
- concept and learning objective;
- learner level;
- Arabic and English availability;
- lesson completeness;
- exercise availability;
- reviewed resources;
- visual explanation availability;
- freshness/version status.

A dashboard or report should show gaps honestly. Do not summarize coverage as a single percentage if it hides missing languages or foundational topics.

## 11. Acceptance criteria

- The same concept can be reused across tracks without duplicate canonical records.
- Hard prerequisites are acyclic and have documented rationale.
- Related concepts are not mistaken for prerequisites.
- Learner paths distinguish new-to-programming from new-to-language and new-to-topic.
- Mastery requires evidence beyond opening or watching content.
- A learner can skip demonstrated concepts and receive bridge lessons for genuine gaps.
- Arabic and English coverage gaps are visible by domain and level.
- Future tracks do not appear as implemented content merely because they are in this map.

## 12. Implementation boundary

This document defines a curriculum and relationship framework only. It does not add dictionary terms, author lessons, create progress tracking, modify UI, or authorize database work.
