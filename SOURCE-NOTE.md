# Source tree — recovered 2026-12-27

This branch holds the real React/TypeScript source of OMAX Dictionary. It came from the private repository `omgh32456u-wq/omar-s-code-compass`, branch `feature/android-capacitor-shell`, as a zip downloaded on 2026-12-27 (files dated 2026-11-20).

- `main` holds the working built client (the compiled bundle) that the recent APKs and the live PWA were produced from.
- This branch holds the sources, untouched apart from the excluded `.env` and this note.
- It has its own root commit, so nothing from the built-client branch is mixed in. Merge it into `main` when the project starts building from source.

## Excluded

`.env` is not in this repository. It held only `SUPABASE_URL`, `SUPABASE_PROJECT_ID` and `SUPABASE_PUBLISHABLE_KEY` (plus their `VITE_` variants). The publishable key is public by design and also ships inside the client. Make your own `.env` from those three values. The service-role key is read from the environment at runtime (`SUPABASE_SERVICE_ROLE_KEY`) and is not stored here.

## What this source does not contain yet

The work of Dec 26-27 was done on the compiled client, not here: the account-sync module (`patches/omax-sync.js`), the build-84 copy changes (`patches/copy84.py`) and the installable-web layer (`web-pwa/`). Those live on `main` as patches. Porting them into these sources is the next step before the app can be built from source alone.
