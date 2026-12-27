# Brand asset manifest

Original images supplied by Omar Elhady. Nothing here is recoloured, regenerated or
substituted, and nothing here is fetched from an origin: every file is bundled into the
APK.

| File | Size / pixels | Intended usage | Status |
| --- | --- | --- | --- |
| `profile-banner.jpg` | 187 KB / 1280x720 | App copy of the DEV CODE banner, resized from the original for the About sheet | Wired into the About sheet |
| `profile-banner-original.jpg` | 427 KB / 1920x1079 | His untouched banner upload, kept as the archival original | Archival, not loaded by the app |
| `omar-mark.png` | 45 KB / 1024x1024 | His personal mark: white monogram on black, no ring | Wired into the brand block and the profile avatar |
| `omax-logo.png` | 163 KB / 512x512 | The OMAX identity mark: the monogram inside a white ring with a cyan circuit X | Wired everywhere OMAX is represented, and used as the launcher icon source |
| `omar-mark-r.jpg` | 126 KB / 1920x1920 | Earlier personal mark (R at the lower right), superseded by `omar-mark.png` | Superseded, kept for provenance |
| `omax-mark-x.jpg` | 201 KB / 1920x1920 | Earlier OMAX mark, superseded by `omax-logo.png` | Superseded, kept for provenance |

## Rules

- The owner settled the split on 2026-12-21: the ring belongs to OMAX, the plain monogram is
  his personal mark. Do not add a ring to the personal mark, and do not use the plain monogram
  for the assistant.
- Keep every original he sends as its own file. A new size or crop is a new file, never a
  destructive edit of an original.
- Never reference these files by an absolute URL or a CDN pointer. They are served from
  `/assets/brand/...` out of the app bundle.
- The launcher icon is generated from `omax-logo.png` into `android-icon/res/` and copied in by
  the Android workflow. Replace the source file, not the generated mipmaps.
