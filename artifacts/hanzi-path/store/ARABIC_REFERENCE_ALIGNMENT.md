# Arabic interface alignment

The owner's uploaded `design/arabic-course-preview.html` is the visual reference.
The prior account/billing checkpoint did not implement that design. This change
applies its presentation to the existing working Arabic screens.

## Implemented in the running renderer

- Compact Arabic seal, actual learning-day and XP chips, verified-access badge.
- Reference ink/red/gold dark palette, red hero and three in-hero statistics.
- Real date, lesson quotation, course-level label and accessible player-XP bar.
- Compact shortcut doors using four PNG icons from the supplied archive.
- Real next-lesson card and playable daily example from accessible lessons.
- Rectangular lesson path cards, actual completion/stars and existing Pro locks.
- Parchment alphabet tiles, letter forms, tracing surface and vocabulary cards.
- Coordinated grammar, example, review and quiz surfaces.
- English, Arabic RTL and Simplified Chinese, light/dark, reduced motion and
  narrow-screen layouts. No Chinese course redesign.

Icons are embedded in the generated offline HTML. No remote assets were added
to production. No purchase, identity, learning-content IDs or reward economics
were changed.

## Explicit differences still pending in the wider expansion

The reference is a demonstration of a larger product. It includes placement
tests, dialogues, pronunciation assessment, dictionary/culture/game destinations,
A2/B1 content and a two-font Naskh/Ruqʿah comparison. These are not implemented by
this interface correction. Existing working navigation remains; no fake tabs,
dead buttons or hard-coded demonstration progress were added.

The real daily lesson sentence replaces the demonstration's culture/proverb
cards until that content is implemented and reviewed. The existing tracing
engine remains unchanged. This is not evidence of signed-iPhone verification,
linguistic approval or completion of the full Arabic expansion.

## Verification

- `npm run check:store`
- `CHROMIUM_PATH="$(command -v chromium)" node artifacts/hanzi-path/scripts/capture-arabic-reference.cjs`
- Isolated real-renderer visual fixtures cover home, alphabet, letter, word,
  unit, grammar and review; EN/AR/ZH; dark/light; 320/390/768/1024px; image
  resolution, actual navigation/audio bindings and horizontal overflow.
- Before/after extractions are read-only, with no user identity, game engine or
  earned progression. Screenshots and logs live in ignored generated output.
- The visual fixture alone loads a Chinese review font because Linux Chromium
  lacks iOS system fonts. Production's offline fonts and CSP remain unchanged.

See `ARABIC_EXPANSION_PHASES.md` for the larger course scope and release gates.
