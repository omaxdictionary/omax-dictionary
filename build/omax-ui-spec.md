# OMAX UI spec, measured from the six renders (Dec 26, 2026)

Renders are 2x: phone images are 780x1688 = 390x844 CSS px. Desktop 1356x847 at 1x.

## Tokens (already in the client)
- light bg #f4f6f6, card #ffffff, border #8a9493 (1px), muted text ~#6b7373
- primary cyan #0892b9 (light), #33b4d2 (dark), text-on-cyan #ffffff
- hero gradient: teal #b9e1df -> peach #f6e5cf, diagonal, inside a white card
- radius: cards 20-24px, pills fully rounded, composer 28px
- fonts: Fraunces (display), IBM Plex Sans / Arabic, JetBrains Mono

## Phone shell (390x844)
- Top bar 64px tall (measured: border rule at y=63-64), bottom 1px border #8a9493, bg #f4f6f6.
  - Dashboard/Dictionary: theme circle (36px) + language pill (36px, "English" + globe) on one side, wordmark + logo mark (44px) on the other.
  - Omax AI: no bar. A centred model pill instead: chevron-down, "X-plain" + small blue mark, second line "5 رسايل بتتجدد يوميًا"; a new-chat arrow sits at the far edge on the same row.
- Bottom nav: one floating pill, inset ~14px from sides and bottom, ~48px tall (measured top edge 781, bottom 830), bg #f5f6f5, 1px #8a9493 border, full radius. Five items: settings gear, compare, OMAX AI, dictionary book, home. Active item = cyan #0892b9 capsule with its label; inactive = grey icon only.

## Dashboard (phone)
1. OMAX banner card: white, 1px border, radius 20, logo 56px, title "تعلّم مع OMAX", 2-line subtitle, cyan arrow at the inline-end edge.
2. Hero card: gradient, radius 24: "أهلاً بعودتك, Omar" muted, headline 2 lines Fraunces 34-36px, two buttons (cyan filled with arrow, outlined), then three stat tiles (count + label).
3. Term of the day card: white, border, sparkles + cyan label, term in Fraunces 40px, 2-line definition.

## Dictionary (phone)
- Title Fraunces 40px, "15 مصطلحًا" muted, end-aligned in RTL.
- Search: white pill, 1px border, radius 28, height 56, magnifier at the inline-end.
- Filter chips: wrapping rows, pill outline, 36px tall, category dot (Fundamentals teal, Web Development orange, JavaScript green, Python purple, Data Structures amber); active chip solid cyan with white text. Level chips on their own row, no dots.
- Term cards: white, 1px border, radius 20, 16px padding: category line with dot, term Fraunces 26px, 2-line definition, level badge + #tags; action circles (bookmark, speaker, Omax mark) on the inline-start edge.

## Omax AI (phone)
- Model pill, orb 140px centred, greeting Fraunces 34px, subtitle 2 lines muted centred.
- Three suggested questions, centred 15px, trailing arrow; tapping sends.
- Composer: white pill, 1px border, radius 28, height ~88: "+" circle inline-start, centred placeholder, send arrow inline-end.
- Nav: OMAX AI capsule active.

## Tablet / desktop
- Desktop: fixed 240px sidebar (logo, 9 items, active row = white pill with border), top bar with language pill + theme circle at the far end, content max-width ~1160 centred.
- Dashboard: OMAX banner full width; below it a two-column grid: hero card (2fr) + right rail (Term of the day, Progress card with % bar and three path rows).
- Dictionary: chips become a left column (~220px) beside search + 3-column card grid.
- Omax AI: "OMAX 1.0" pill with menu icon top-left, orb centred, greeting, composer centred at the bottom of the column, no bottom nav.
- Tablet (768-1023): desktop structure with tighter gutters (single column stack where the renders show it).

## Rules
- Per-device layout, not a scaled phone.
- RTL mirrors: sidebar right, chips column right, arrows flip, Western digits kept.
- Both languages in step; no new copy without asking.
