# OMAX Dictionary — working client

**What this is:** the working built client that every recent OMAX Dictionary build was patched from, kept here on GitHub so the state can never be lost again. It is **not a source tree.**

The client arrived as a compiled build (`omax-build81-cyan-client.zip`, a React/TanStack app already bundled into hashed JS and CSS). Every change since has been made directly on that compiled output, not on sources. Until the React/TypeScript sources are recovered, this repository is the source of record for the app.

## What is in here

| Path | What it is |
| --- | --- |
| `client/` | The exact directory the APK is built from. `build/build84.sh` copies this into `dec81/assets/public` inside the decoded APK and rebuilds. |
| `web-pwa/` | The same client plus the installable-web layer (manifest, service worker, icons, iOS meta, `_redirects`). This is what is deployed to omax.web.app and omax-bfj.pages.dev. |
| `patches/omax-sync.js` | The account-sync module added in build 83. Loaded first in `<head>`. |
| `patches/copy84.py` | The build-84 copy pass: string replacements applied to the compiled bundle. |
| `patches/test.js`, `patches/test2.js` | The account-sync tests that ran against the live Supabase project. |
| `build/build84.sh` | The whole APK pipeline: swap assets, bump versionCode/versionName, apktool b, zipalign, apksigner. |
| `build/verify84.sh` | The checks run on the built APK. |
| `build/firebase.json` | Firebase Hosting config for omax.web.app (site `omax`, SPA rewrite to /index.html). |
| `build/omax-ui-spec.md` | The measured spec written from the Dec 26 design renders, for the screen rework that has not started. |
| `CHANGES-SINCE-CLIENT-ZIP.md` | Every change made since the client zip arrived, in order. Start here. |

## Branches and tags — one per build

Every build gets a branch and a tag, both named `build-NN`, so any build can be returned to later:

```
git checkout build-84        # the archived state of build 84
git diff main..build-84      # what changed after it
```

The convention for every future build:

1. Commit that build's state on `main`.
2. Create the pair: `git branch build-NN` and `git tag -a build-NN -m "Build NN"`, then push both with explicit refspecs, because the branch and the tag share a name: `git push origin refs/heads/build-NN refs/tags/build-NN`.

`main` always holds the newest state; the `build-NN` branch and tag hold the state as it was when that build shipped.

Earlier builds (81 and before) exist only as APKs, not as trees in this repository.

## How a build is made

1. `client/` goes to `dec81/assets/public/` (dec81 is apktool's decode of build 81; the resource table must stay identical so the dex R references stay valid).
2. `apktool.yml`: versionCode and versionName bumped.
3. `apktool b dec81 -o out/...-unsigned.apk`
4. `zipalign -f -p 4`
5. `apksigner sign` with `keys/omax-dictionary-release.jks`, alias `OMAX`.

Package name stays `com.omar.programmingdictionary`. Builds 82, 83 and 84 share one signing certificate (SHA-256 `d55557a1248414193feaa5d45ee5240e64eedb052302f8373220f532f59edb32`), so they install over each other.

## What is NOT here

- The React/TypeScript sources. They are not on the build machine.
- The signing keystore and its passwords (kept in Drive).
- The Supabase project's server-side objects (tables, RLS policies, merge functions). The two functions replaced in build 83 are described in `CHANGES-SINCE-CLIENT-ZIP.md`.

## Provenance

- Archive `omax-dictionary-client-working-tree-2026-12-27.zip`, 4,558,787 bytes, sha256 `f4cbb9dc6f0267cfeab333009b3e72bebc2621d56322ae03af4858ae23948b9d`, committed whole on 2026-12-27.
