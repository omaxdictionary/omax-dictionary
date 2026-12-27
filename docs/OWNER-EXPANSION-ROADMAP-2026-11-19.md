# Owner Expansion Roadmap — Onboarding, Omax Identity & Advanced Learning

Status: **OWNER-APPROVED DIRECTION — DOCUMENTED, NOT IMPLEMENTED**
Recorded: 2026-11-19
Product: Programming Dictionary
Assistant: Omax

> This document preserves the owner's new product decisions and future ideas. It is a roadmap, not authorization to implement everything immediately. Execute in small budget-aware batches, inspect existing code first, and never spend Lovable credits without explicit approval for that specific batch. Preserve the existing visual system and keep all new UI compact, responsive, coherent, and accessible.

## 1. Post-activation first-run personalization

After successful account registration/sign-in and successful activation-code redemption, show a dedicated, lightweight onboarding flow **before entering the Dashboard**. Do not combine all controls into one crowded screen. Use separate, visually consistent steps/screens with compact proportions; avoid oversized cards, wheels, buttons, or typography. This flow is for first entry and its choices must be editable later from the user's Profile.

Every step must explain briefly that the user can change the choice at any time from Profile.

### Step A — Programming languages

- Present exactly these six choices: **Python, JavaScript, Dart, C++, C#, Java**.
- User can select one or more languages (multi-select is intended).
- Provide a primary **Confirm** action and a secondary **Not now** action.
- Arabic button wording: use formal Arabic **«ليس الآن»** for now. Egyptian and Saudi dialect variants are undecided; do not invent or ship dialect-specific wording until the owner decides.
- The selected language(s) should inform learning recommendations and Omax personalization, without permanently restricting access to other topics.
- The user can edit selections later from Profile.

### Step B — Display name

- Ask what name the user prefers to be called.
- Save it to the learner profile and use it in the Dashboard greeting and Omax where appropriate.
- The user can change it later from Profile.
- Keep this distinct from the owner's creator identity/profile.

### Step C — Date of birth

- Collect the full date of birth using three adjacent compact wheels/columns: **day, month, year**.
- Do not impose an 18+ minimum or an adult-only age restriction; users may enter any valid age.
- Validate actual calendar dates (including month lengths and leap years).
- Treat date of birth as personal data: collect only for the stated product purpose, restrict access, avoid displaying it publicly, and provide appropriate privacy controls. Birthday/event use is a future capability, not permission to expose the date.
- The owner is considering birthday-based events and experiences in the future; this is a planned use, not a current implemented feature.
- Allow editing later from Profile. Consider storing only what is necessary for age/birthday experiences and document retention/access rules before production.

### Step D — Programming skill level

- Use one horizontal, graduated slider/range from **Beginner** to **Professional**.
- The track should transition smoothly from red through intermediate hues to green; the selected thumb/marker should move continuously.
- Pair the level with a small expressive icon/emoji that transitions smoothly as the thumb moves. The owner suggested a progression beginning around a neutral beginner expression (for example 😐) and ending with a more confident/playful advanced expression (for example 😈), with at least one meaningful intermediate level and its own icon. Treat the exact emoji sequence as a design detail to refine; do not make it childish or imply that skill is a moral/value judgment.
- Use a soft fade/crossfade for icon, color and any small decorative accents; avoid abrupt swaps, flashing, or excessive motion.
- Define clear named levels and map slider positions deterministically to them. The chosen level personalizes explanations but must not block access to advanced material.
- Editable later from Profile.

### Onboarding flow quality

- Keep each step visually separate and uncluttered, but consistent with the existing core brand, typography, spacing, color tokens, light/dark modes, and motion language.
- Keep controls compact and usable on phones and tablets.
- Support Arabic RTL and English LTR; test both, including mixed technical language labels.
- Persist progress safely so refresh/reopen does not corrupt or silently lose choices.
- Confirm/skip behavior must be explicit. Skipping should not invent profile values; use a sensible neutral/unknown state.
- Do not duplicate the existing Omax preferred-name question unnecessarily. Inspect current flow and decide whether that preference should become the display-name step or remain a separate assistant-specific preference; preserve the distinction if they serve different purposes.

## 2. Omax access and navigation

- The owner is considering replacing/removing the small external Dashboard Omax rectangle as the primary access point and placing Omax directly in the persistent bottom navigation.
- The proposed trade-off is to move **Favorites** out of the primary bottom navigation (for example, into Settings or another secondary location) to make room for Omax. This is a proposal to evaluate, not a finalized navigation change.
- Goal: allow users to open Omax from anywhere in the dictionary without returning to Dashboard.
- Proposed Omax navigation icon: the user's Omax avatar/face, surrounded by a restrained set of softly glowing blue orbit/ring accents. It should be attractive and recognizable, not distracting or visually noisy.
- Evaluate navigation hierarchy, accessibility, small-screen fit, active/inactive states, and whether Favorites remains discoverable before committing to the change.

## 3. Omax visual identity and avatar animation

### Avatar / face

- Explore a distinctive Omax AI face/avatar with simple, subtle, technology-inspired blue eyes.
- On the Omax page, show the face with a friendly greeting such as **“Hi there”** beneath it.
- Proposed idle behavior: at intervals of roughly 10 seconds, the eyes briefly look toward the user and the face gives a subtle friendly smile, then returns to its resting state.
- Keep the animation calm, lightweight, and non-intrusive; respect reduced-motion settings and do not make the face appear to be tracking or recording the user. It is decorative animation only and must never imply camera access or gaze detection.
- Keep the Omax avatar distinct from the Programming Dictionary product logo and the owner's personal/creator identity.

### Omax page background

- Replace the currently plain Omax-page background over time with subtle ambient depth: soft waves, rays, gradients or light fields in blue, violet and green.
- Motion should be slow, layered and low contrast, with no distracting high-frequency movement or excessive glow.
- Adapt the palette to both light and dark themes; preserve text contrast and readability.
- Use reduced-motion/static fallbacks and test on lower-powered mobile devices.

## 4. Brand distinction: Omax X and owner/product R

- The owner says the Omax mark and the owner's own brand mark are currently too similar to distinguish quickly.
- Proposed distinction: color the differentiating **X** in the Omax mark and the differentiating **R** in the owner's mark with a calm, softly radiant blue treatment that may shift subtly over time.
- Apply consistently wherever the respective marks appear: inside Omax, outside Omax, headers, navigation, profile/creator surfaces and other brand placements.
- Preserve each mark's shape and existing approved assets; do not redraw or substitute logos casually.
- The blue treatment must remain subtle, accessible, legible in light/dark modes, and static/reduced-motion compatible. Do not apply it to unrelated text or every occurrence of the letters X/R.

## 5. Future learning domains and premium tracks

The owner has decided the educational content system must be comprehensive before public launch. The product must **not be published/launched merely because UI, backend or visual changes are finished**; launch remains blocked until the approved teaching plan, learning paths, content coverage, examples, sources and quality review are complete.

### 5.1 Vibe Coding

- Add a dedicated future learning domain for Vibe Coding and practical AI-assisted software creation.
- Cover the fundamentals, prompting, project context, planning, coding, debugging, iteration, testing, reviewing, security and realistic limitations.
- Teach how to choose the right tool for the right task, not just list product names.
- Keep the curriculum beginner-friendly, practical and evidence-checked.

### 5.2 Locked surprise section

- Reserve a future section/track for a project the owner intends to build personally.
- Its title and content are intentionally undecided and should remain a clearly locked/coming-soon placeholder until the owner supplies the name and content.
- Do not guess, reveal, or invent the surprise topic.

### 5.3 Advanced AI tools mastery and integrations

Plan a substantial section about getting the most out of AI tools and connected apps, including plugins/connectors and workflows. Canva is one example: explain how to connect/use it to create advanced designs, mockups, covers, images and other assets, and how to evaluate possible monetization opportunities responsibly.

The owner gave these as illustrative task-to-tool roles, not permanent claims or endorsements:
- ChatGPT: thinking, planning, structuring and reviewing.
- Claude: coding, turning well-specified prompts/context into code, files and project implementations.
- Perplexity: explanations and deeper research.
- Canva: visual creation and design workflows.

For every tool:
- Explain what it does, what it does not do, strengths, limitations, best-fit tasks, pricing/free-tier constraints, privacy/data handling, and how to verify outputs.
- Demonstrate realistic end-to-end workflows and integrations where supported.
- Re-check current capabilities, names, pricing and integrations before publishing lessons; do not present today's product behavior as timeless.
- Teach users how to combine tools in a workflow while retaining human review and ownership of final work.
- Explain realistic ways people may earn from these skills without promising income or presenting exceptional outcomes as guaranteed.

### 5.4 Dedicated Agent creation and engineering track

- Plan a distinct, especially valuable track that may be offered as a paid/premium course; pricing and packaging are not decided.
- Teach how to design, build, customize, evaluate and operate an AI Agent.
- Cover training vs prompting vs retrieval/knowledge sources vs fine-tuning, and explain the differences accurately.
- Teach connecting an agent to an app, website or software project through APIs/tools.
- Compare free and paid approaches, with realistic limits and cost implications.
- Include data persistence, databases, Supabase, authentication, access control, RLS, encryption, secrets management, backups, privacy, logging and safe deployment.
- Include practical projects and verification exercises; never suggest exposing service-role/API secrets in client applications.
- Explain what can be achieved without paid services and where ongoing costs or operational responsibilities begin.

### 5.5 Hosting, deployment, cloud and infrastructure

- Expand hosting/deployment education into a complete, beginner-to-advanced learning path, rather than shallow definitions.
- Include Cloudflare and Vercel as examples, alongside relevant alternatives where justified.
- Explain what each platform is, how it works, what problems it solves, when to use it, limitations, pricing/free-tier limits, domains, DNS, CDN, edge/serverless functions, storage, databases, build/deploy workflows, environment variables, secrets, logs, monitoring, scaling, security and rollback.
- Teach the complete journey from local project to public deployment and ongoing maintenance.
- Explain how hosting relates to frontend, backend, APIs, databases, domains and CI/CD.
- Keep platform-specific lessons current and distinguish provider-specific features from general web concepts.

## 6. Curriculum completeness and launch gate

- Expand the current curriculum map to include these future domains and their dependencies, while retaining current beginner-first sequencing.
- Build a coverage matrix: concepts, prerequisites, beginner/intermediate/advanced outcomes, examples, exercises, visuals, references, update cadence and review status.
- Ensure the learning system anticipates common learner questions and practical failure cases, without claiming literally infinite or exhaustive coverage.
- Keep research evidence, editorial approval, learner feedback and recommendation ranking as distinct states.
- Do not promote draft sources to verified recommendations without review.
- Do not launch until the owner-approved educational system is complete to the agreed release standard. The owner explicitly prefers delaying publication over launching a shallow or incomplete paid learning product.
- Budget-aware sequencing is mandatory: document the complete direction now, then implement in small approved batches. Do not attempt all of this in one Lovable request or one credit allocation.

## 7. Suggested phased delivery (planning only)

1. **Post-activation onboarding specification and UX:** language multi-select, display name, full birthday, skill slider, skip/edit/persistence rules.
2. **Omax entry/navigation decision:** prototype bottom-nav placement and Favorites relocation; validate navigation and compact-screen usability.
3. **Omax identity and motion:** face/eyes, greeting, restrained orbit rings, subtle ambient background, reduced-motion and theme support.
4. **Brand distinction:** Omax X and owner R blue radiant accents across all relevant assets/placements.
5. **Curriculum architecture:** add Vibe Coding, locked surprise placeholder, AI tool mastery/integrations, Agent engineering, hosting/infrastructure.
6. **Content research and authoring:** detailed lessons, practical projects, examples, visuals, sources, review and freshness process.
7. **Release gate:** verify completeness, accessibility, bilingual quality, technical accuracy, persistence, security, performance and all product flows before launch.

This sequence is a proposal for planning; dependencies, implementation order and credit cost must be checked against the actual repository before each batch.

## 8. Non-regression and execution rules

- This roadmap records decisions and ideas; it does not authorize Lovable credit use, paid API usage, production deployment, schema changes or external purchases.
- Inspect existing implementations before adding or replacing components.
- Preserve existing Omax teaching, chat, catalog, memory, recommendation, feedback, profile and account work.
- Do not use mock activity indicators or pretend AI/tool integrations are active.
- Do not imply the Omax avatar sees, recognizes, watches or tracks a user.
- Protect date of birth and other profile data with data minimization and explicit privacy design.
- Keep every experience coherent with the existing core identity, light/dark themes, Arabic RTL and English LTR.
- Update this document, `docs/OWNER-PRODUCT-REQUIREMENTS.md` and `PROJECT_PLAN.md` as implementation decisions/status change.
