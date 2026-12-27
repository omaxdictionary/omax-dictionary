<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Read-aloud uses only the browser SpeechSynthesis API through one global controller in `src/lib/speech.ts` (one section at a time); pure, testable logic lives in `src/lib/speech-core.ts`. Why: no paid services and SSR safety.
- Content is local data: categories with `parent` are subcategories; `Term.category` is always a top-level domain id and `Term.subcategory` must belong to it. Scoping, ordering, the relationship map and `validateData()` live in pure `src/lib/domain.ts` (tested). Why: keeps domains from leaking into each other and keeps old slugs/storage working.
- Term `importance`/`popularity` are curated editorial ranks (1–3), never measured or external data; new optional term sections render only when present. Why: honest labels and no empty placeholders.
- Domain accents are CSS variables `--dom-<token>` in `src/styles.css`, applied via `accentStyle()` and used only for small markers (dots, borders, map nodes), never body text. Why: consistent theming with readable contrast in both modes.
- Owner images live as CDN pointers in `src/assets/*.asset.json` (pre-cropped/resized before upload); only the favicon is a real file in `public/`. Why: keeps binaries out of the repo and pages light.
- Omax lives at `/omax`; chat requests go through the same-origin `/api/omax` server route. The Token Harbor key is read only on the server from the `Omax` runtime secret; never expose it to client code. Dictionary handoff uses validated term/section search state. Why: keeps provider credentials private and keeps the assistant grounded in the dictionary when context is supplied.

## Mandatory product continuity — read before every task

- **Always read `docs/OWNER-PRODUCT-REQUIREMENTS.md` in full before any product task.** It is the binding owner-approved non-regression contract for the end-to-end signup/activation gate, Omax behavior and streaming, teaching presentation, learning resources/research, feedback, profile/avatar, Dashboard copy, and acceptance tests.
- **Always read `docs/OWNER-EXPANSION-ROADMAP-2026-11-19.md` as well** when planning onboarding, Omax navigation/identity/motion, brand distinction, future learning domains, AI tools/agents, hosting curriculum, or launch-readiness work. It preserves the owner's 2026-11-19 expansion decisions and proposals; distinguish approved direction from undecided proposals and do not treat the roadmap as implementation authorization.\n- **Always read `PROJECT_PLAN.md` as well.** It is the living delivery/security/architecture/status record for Omax integration, account and subscription model, activation codes, one-active-device policy, Supabase backend, Android APK, public download website, verification and credit constraints.
- Read the relevant detailed specifications linked from the owner requirements before touching their feature areas. Do not recreate or discard existing research/specification work.
- If a request appears to conflict with an existing decision or implementation, stop and report the conflict before editing. Never silently omit, weaken, replace, or reinterpret an owner requirement.
- Inspect the actual repository, routes, components, tests and data before making assumptions. A backend API gate alone does not prove the root app/Dashboard route is gated.
- After every implementation, test, deployment, blocker or decision change, update both `docs/OWNER-PRODUCT-REQUIREMENTS.md` (if the requirement/status changed) and `PROJECT_PLAN.md` (delivery status/evidence). Never mark work verified without target-environment testing.
- Preserve the owner's approved UI and existing logo/brand assets. No unrelated redesign or destructive cleanup.
- Lovable credits are a hard constraint. **Do not spend any Lovable credits or send a Lovable agent request without the owner's explicit approval for that specific execution.** First inspect and consolidate scope. Never assume a credit balance from an old note.
- Keep commits small and reviewable; never rewrite published history. At handoff, state exact files, commit SHA, tests and results, untested areas, and deployment status.
