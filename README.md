# OMAX Dictionary

Programming dictionary and learning app for beginners, built by OMAX.

## Where things live

| Branch | What it holds |
| --- | --- |
| **`source`** | The real React/TypeScript source tree of the app, recovered 2026-12-27 from the project's repository. Read or change the app here. |
| `main` (this branch) | The working built client for build 84: the compiled bundle the current APK and the live PWA were produced from, plus the patches applied on top of it (`patches/`, `web-pwa/`, `build/`). |
| `build-84` | That same build-84 state, frozen as a branch and a tag, so the build can be returned to later. |

Every future build gets its own `build-NN` branch and tag.

## Not yet moved across

The Dec 26-27 work was done on the compiled client: the account-sync module (`patches/omax-sync.js`), the build-84 copy changes (`patches/copy84.py`) and the installable-web layer (`web-pwa/`). It is recorded here and still has to be ported into the `source` branch.

`CHANGES-SINCE-CLIENT-ZIP.md` lists every change made since the client zip arrived, in order.
