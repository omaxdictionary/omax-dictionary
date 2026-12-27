# Brand asset manifest

Original images supplied by Omar Elhady, stored unmodified (no cropping, recoloring,
regenerating or substituting). Byte-identical to the uploaded originals.

| File | Size / pixels | Intended usage | Status |
| --- | --- | --- | --- |
| `profile-banner.jpg` | 1,991,849 B / 1920x1079 | Wide blue "DEV CODE" portrait banner — future profile/about panel banner | Staged, not yet wired into a feature |
| `omar-mark-r.jpg` | 75,743 B / 1920x1920 | Circular monogram with a clear **R** at the lower-right — Omar's personal / app / profile mark | Staged |
| `omax-mark-x.jpg` | 113,105 B / 1920x1920 | Circular monogram with a clear **X** — **Omax 1.0** assistant logo | Approved and used in the Omax UI foundation |

## Rules

- `omax-mark-x.jpg` is reserved for the Omax identity (model selector / assistant avatar);
  the Omax UI phase is now approved, so the mark is used only in those Omax locations.
- These are the archival originals. The UI currently loads the same three images through
  the CDN pointers in `src/assets/*.asset.json` (`omar-banner`, `omar-logo`, `omax-logo`);
  that is what the header, favicon and profile panel already reference. Do not add a second
  copy of any of them to a page.
- If a new crop or resized variant is ever needed, create it as a separate new file and
  leave these originals untouched.
