# Every change since the client zip arrived

Baseline: `omax-build81-cyan-client.zip` (Drive, Dec 26 2026 13:06 EET, 2,073,639 bytes) — the
compiled React/TanStack client that shipped inside build 81. Everything below is a change made
on top of that, in order. Nothing else in the bundle was touched.

---

## 1. Build 82 — version bump only (no client change)

The cyan tokens and the three Arabic bidi fixes were already inside the 81 client zip, so the
client directory is byte-identical to the zip for this build. Only `apktool.yml` changed
(versionCode 81 -> 82, versionName "82"), then rebuild, zipalign, sign with the new key.

- New signing key generated because the build-81 certificate could not be recovered.
  Keystore `omax-dictionary-release.jks`, alias `OMAX`, cert SHA-256
  `d55557a1248414193feaa5d45ee5240e64eedb052302f8373220f532f59edb32`.
- Delivered APK: `omax-dictionary-build82-release.apk`, sha256 `9cc9a4d5…`.
- This is the one build that required an uninstall of build 81 on his phone.

## 2. Build 83 — account sync (`patches/omax-sync.js`)

New file `assets/omax-sync.js` (18,219 bytes) plus one line in `index.html`: a
`<script src="/assets/omax-sync.js">` as the **first** element inside `<head>`, so the module is
in place before the app bundle boots.

What the module does:
- Local-first. The app keeps writing to `localStorage` exactly as before; nothing in the app's
  own code path changed, so an offline or signed-out run behaves as it always did.
- Pull and merge on boot and again on sign-in; push on every change.
- Owner tag on each record, so one account's data is quarantined from another's on a shared
  device.
- A pull sequence guard so a stale pull from a previous account cannot overwrite newer data.
- Conversation deletion propagates to the account instead of only hiding the thread locally.
- Storage keys it reads/writes: `omar-dev-dict-v1` (saved words, favourites, progress),
  `omax:conversations:v1` (Omax chat), `omax:device-id`, and the Supabase auth key
  `sb-biwcwwxsauineaowreot-auth-token`.

Server side (Supabase project `biwcwwxsauineaowreot`, not part of this archive):
- The existing six tables, their per-user RLS policies and the merge functions were used as-is.
- Two functions were replaced: `omax_merge_saved_words` and `omax_merge_progress`, both now
  newer-event-wins, so re-saving or re-learning after an unsave wins, while a stale device still
  cannot resurrect deleted data.

Verified with `patches/test.js` (26 checks) and `patches/test2.js` (6 isolation checks) against
the live project with seeded users; test users were deleted afterwards.

Delivered APK: `omax-dictionary-build83-release.apk`, sha256 `3e89dcb2…`.

## 3. Build 84 — the account copy pass, and the delete-conversation fix (`patches/copy84.py`)

String replacements on the compiled bundle only: 36 new strings replacing 23 old ones, applied
by `copy84.py`. No markup, no layout, no logic beyond the one deletion fix below.

Surfaces changed (English and Arabic kept in step):
- **Chat drawer note** — chat history is saved to the account and comes back on sign-in
  (was: saved only on this device).
- **Delete-conversation confirmation** — deleting removes the conversation from the account on
  every device (was: removed from this device).
- **Sign-in prompt** — saved words, progress and chats are kept on the account.
- **Sign-out sheet** — what stays and what leaves.
- **Terms of Service** — the stopping/termination section reworded for an account-based app, and
  the "Last updated" date changed.
- **Privacy Policy** — what is kept, what the account holds, what leaves the device, and the
  retention/erasure section, plus the "Last updated" date.

Behaviour fix in the same build: conversation delete was only half-done in 83 — it removed the
thread locally but did not propagate. In 84 the deletion is written through to the account and
the merge functions refuse to resurrect it.

Delivered APK: `omax-dictionary-build84-release.apk`, 5,877,441 bytes, versionCode 84,
versionName "84", sha256
`129e5842f2570dfc74018966b26642cd3b848c07d8c26bce490e5234a209e2c9`.

## 4. Installable-web layer (Dec 26 evening) — in `web-pwa/` only, not yet in an APK

Added on top of the same client, deployed to omax.web.app and omax-bfj.pages.dev:
- `manifest.webmanifest`: name "OMAX Dictionary", short_name "OMAX", start_url `/`, scope `/`,
  display standalone, orientation any, theme_color `#0892b9`, background_color `#f4f6f6`,
  icons 192, 512, maskable 512 and apple-touch 180.
- `icons/`: the four PNGs above, generated from the real mark `assets/brand/omax-logo.png`
  (maskable is the mark at 78% on its own #0b0b0b field so a circle crop cannot clip it).
- `sw.js`: app-shell service worker, cache `omax-shell-v2`. Precaches `/`, `/index.html`, the
  manifest and the icons; network-first for navigations with the cached shell as the offline
  fallback; cache-then-refresh for same-origin assets; ignores cross-origin requests entirely
  (Supabase and Google Fonts are untouched).
- `index.html`: manifest link, `theme-color` #0892b9, `apple-touch-icon`,
  `apple-mobile-web-app-capable` / `-status-bar-style` / `-title`, `mobile-web-app-capable`, and
  the service-worker registration before `</body>`.
- `favicon.png` replaced: the old file was not a valid PNG (browsers ignored it), so the tab icon
  was blank. It is now a real 64px PNG from the logo.
- `_redirects` (`/*  /index.html  200`) kept for the Cloudflare Pages copy.

Verified live: manifest served as `application/manifest+json`, `sw.js` as `text/javascript`,
all four icons 200 `image/png`, worker reaches `activated` at scope `/` and controls the page,
`/dictionary` still renders the full dictionary with the worker in control.

## 5. Hosting (context, no client change)

- omax.web.app — Firebase Hosting, Google Cloud project `omax-dictionary`, hosting site `omax`.
  Config in `build/firebase.json` (SPA rewrite to /index.html).
- omax-bfj.pages.dev — Cloudflare Pages project `omax`, same `web-pwa/` directory.

## Known gaps, stated plainly

- There is no React/TypeScript source tree on the build machine. These changes are patches to
  compiled output; the sources in the private repo are the real home for them.
- The APK's `assets/public` is `client/` verbatim; `web-pwa/` differs from it only by the PWA
  files listed above.
- Nothing in this archive has been tested on a real Android device; verification is static
  (APK contents, signature, version) plus browser checks of the web build.
