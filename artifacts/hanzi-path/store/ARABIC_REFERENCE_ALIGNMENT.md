# Arabic interface alignment

The owner's uploaded `design/arabic-course-preview.html` is the visual reference.
The prior account/billing checkpoint did not implement that design. This change
applies its presentation to the existing working Arabic screens.

## Implemented in the running renderer

- Compact Arabic seal, actual learning-day and XP chips, verified-access badge.
- Reference ink/red/gold dark palette, red hero and three in-hero statistics.
- Real date, lesson quotation, course-level label and accessible player-XP bar.
- Six reference doors: letters, vowel marks, grammar, dialogues, speaking and
  placement. Eight supplied vowel marks, two Pro dialogue scenes, unscored
  listen-and-repeat and the supplied six-question placement practice.
- Actual daily culture card and date-selected proverb, with existing speech.
- Five working tabs: Learn, Dictionary, Culture, Games, Me; gold-only selection,
  Arabic glyphs and correct selected states on child screens.
- Searchable A1/culture dictionary, with diacritic-insensitive search,
  pronunciation, word details and protected vocabulary.
- The upload's actual seven culture cards, eight chapters, six proverbs, recipe
  with persistent/cancellable timers, historical timeline and calendar occasions.
- Six playable offline games: simplified Mancala and Siga, riddles, proverb
  completion, word roots and a vocabulary camel race. First two are free;
  the other four require verified Arabic Pro.
- Acknowledged completion/best-score saves and replay-safe XP/coins using the
  existing course-isolated Arabic reward rules.
- Rectangular lesson path cards, actual completion/stars and existing Pro locks.
- Parchment alphabet tiles, letter forms, tracing surface and vocabulary cards.
- Coordinated grammar, example, review and quiz surfaces.
- English, Arabic RTL and Simplified Chinese, light/dark, reduced motion and
  narrow-screen layouts. No Chinese course redesign.

Icons are embedded in the generated offline HTML. No remote assets were added
to production. No purchase, identity, existing learning-content IDs or reward
economics were changed. New optional activities have isolated quest records.

## Explicit differences still pending in the wider expansion

The reference is a demonstration, not a full content library. This integration
does not claim 90 culture articles or import fake XP, streaks, accounts, access
flags or demonstration checkout. Full A2/B1 curriculum, expansion beyond these
source samples, recorded dialogue audio, automatic pronunciation assessment and
Naskh/Ruqʿah comparison remain separate expansion work. Speaking explicitly
states that it does not record or automatically score the user's voice.

The existing tracing engine remains unchanged. Completed activities are saved;
unfinished game boards restart on exit. This is not evidence of signed-iPhone verification,
linguistic approval or completion of the full Arabic expansion.

## Verification

- `npm run check:store`
- Pure game/rules checks and real reward/save bindings cover failed saves, retry,
  replay protection and preservation of Chinese balances.
- `CHROMIUM_PATH="$(command -v chromium)" node artifacts/hanzi-path/scripts/capture-arabic-reference.cjs`
- Isolated real-renderer visual fixtures cover home, alphabet, letter, word,
  unit, grammar and review; EN/AR/ZH; dark/light; 320/390/768/1024px; image
  resolution, actual navigation/audio bindings and horizontal overflow.
- Before/after extractions are read-only, with no user identity, game engine or
  earned progression. Screenshots and logs live in ignored generated output.
- The visual fixture alone loads a Chinese review font because Linux Chromium
  lacks iOS system fonts. Production's offline fonts and CSP remain unchanged.

See `ARABIC_EXPANSION_PHASES.md` for the larger course scope and release gates.

## Game debugging and compact layout follow-up

- Empty Mancala pits and invalid Siga cells are disabled. Siga has numbered
  player/computer stones, selection instructions and legal-destination hints.
- Camel counts, progress semantics and positions update immediately after an
  answer, with RTL-safe positioning inside the track.
- Placement returns to Learn. Saved game results offer Play again; rejected
  storage promises expose Retry, and unavailable effects cannot block navigation.
- Pro games are labelled Unlocked for verified subscribers, not Free.
- The Arabic-only compact stylesheet reduces card/list padding, image sizes
  and spacing while keeping all five tabs, content, the red/gold identity,
  readable teaching text and at least 44px game controls. Rules use a disclosure.
- Completed all six games through their real offline controls to an acknowledged
  result in an isolated browser fixture; covered replay, loss, restart, placement
  back navigation, 320/390/768/1024px, AR/EN/ZH and both themes.
- Command: `CHROMIUM_PATH="$(command -v chromium)" node artifacts/hanzi-path/scripts/check-arabic-games-ui.cjs`.
  Its access/save substitutes are fixture-only, not live IAP or native storage proof.
