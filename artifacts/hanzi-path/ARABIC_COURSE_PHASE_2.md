# Hanzi Path — Arabic core course, Phase 2

**1 December 2026 · Internal review build, not ready for public submission**

Built the core Arabic course first, as requested. Saudi culture expansion,
recorded-audio production and publishing were not started.

اكتملت وظائف دروس العربية الأساسية، مع حفظ تقدّم مستقل وتمارين فعلية.
لا يزال المحتوى بحاجة إلى مراجعة متحدث أصلي بالعربية وآخر بالصينية قبل النشر.
لم يتم نشر التطبيق أو إنتاج تسجيلات صوتية.

## What works

- 28 Arabic letters: four contextual forms, Chinese pronunciation hints,
  normal/slow audio, vowelled examples and actual finger/pointer tracing.
- Tracing passes only at **70% of the rendered glyph outline**. Blank-corner
  strokes do not count. Recognition practice is separate and never awards
  tracing mastery. Only coverage/results are saved, not handwriting images.
- Ten phonics topics cover short vowels, sukun, shadda, tanwin, long vowels,
  sun/moon letters, taa marbuta and hamza.
- **300 A1 words in 30 ten-word units**, with stable IDs, vowelled/bare spelling,
  transliteration toggle, Chinese meaning, part of speech, gender, plural,
  triliteral root where applicable and bilingual example sentences.
- **20 grammar points**, each with three bilingual examples, audio and an
  incorrect/correct contrast.
- Real intro → quiz → retry incorrect answers → saved result → next/replay loop.
  Six types reuse the existing `runQuiz`: Arabic meaning, Chinese→Arabic,
  listening, missing vowel, initial/medial/final form and RTL sentence building.
- Arabic-only SRS records reuse the existing spaced-repetition box algorithm.
  Review dates, best scores, stars, XP and coins survive reload.
- Alphabet, phonics and the first five units are free. Remaining units and
  grammar use the existing **verified native Pro/team access**, never imported
  `pro:true`, saved unit markers or course selection.
- Three-language interface: Simplified Chinese, English and Arabic. Arabic
  teaching text is RTL, Chinese LTR, and numeric fractions remain LTR in Arabic.
- Failed saves show an explicit error, retain the pending result and offer
  idempotent Retry or confirmed discard. Rewards are not presented as confirmed
  until durable storage acknowledges them.

## Architecture and preservation

The stack remains **Expo / React Native with the existing offline HTML engine**.
The owner-approved adaptation extends that architecture instead of inventing
the different `hp/src` / `mobile` tree used in the illustrative brief.

The TSV compiler emits a lazy `d-ar` JSON block. Node packaging checks source
hashes and refuses stale content. Python is not needed on the device or by the
Node packaging step. New UI, quiz adapter, pure progression rules and tracing
are separate modules.

Arabic progress belongs only to `courseProgress.ar`; original Chinese progress
stays at its original root keys. The optional quiz-domain adapter leaves the
original Chinese path as the default. The SRS function accepts an optional owner
without changing old callers.

Preserved and checked:

- Immutable original HTML source and all nine original dataset payload hashes.
- All 4,995 legacy saved Chinese word IDs and original grammar identities.
- Chinese progress, lessons, SRS, coins and existing game/advertising setup.
- Bundle ID `app.replit.hanzipath`, app versions/build settings and Firebase setup.
- Existing monthly/yearly product IDs and SAR **37.45 / 337.05** prices.
- Existing privacy manifests, permissions, account and deletion integration.

## Currency & Progression Structure

- Arabic XP and coins are isolated from the Chinese economy.
- First completed unit/grammar/phonics practice: 20–30 XP by original-attempt
  accuracy, plus 12 coins. Unit stars: 3 at ≥90%, 2 at ≥70%, otherwise 1.
- Replays do not repeat completion rewards. A new higher star tier can award
  5 XP and 2 coins per additional star; best accuracy is retained.
- First recognition: 3 XP / 1 coin; first genuine tracing pass: 8 XP / 3 coins.
- Each 100 XP increases the visible level and awards five extra coins.
- A record's percentage improvement is relative to the previous nonzero
  accuracy, not an incorrectly labelled percentage-point difference.
- No new purchases, premium currency, shops or pay-to-win mechanics were added.

## Daily / Weekly Engagement Loops

- Due vocabulary comes from actual Arabic SRS records, not invented challenges.
- First review each day: 2 + word count XP, capped at 8; coins scale by word
  count, capped at 3. One word gives **3 XP / 1 coin**. Later same-day reviews
  still update learning records but do not repeat the daily reward.
- The retained learning-day count does not reset as punishment for absence.
- No new weekly events, notification permissions or artificial timers were added.

## Achievement & Collection System

The unit path displays genuine saved stars and completion. The alphabet displays
actual tracing mastery, not recognition masquerading as handwriting. Upcoming
units remain visible; Pro locks stay independent of completion markers.
No fake certificates, collectibles or completion claims were created.

## Visual & Animation Guidelines for Reward Moments

Results show original-attempt accuracy, stars, new best, earned XP/coins and a
level bar. Celebrations use the existing sound/haptic system and a short first-
completion three-star particle burst. Reduced motion is respected. Replays can
skip repeated result animations. Next is present immediately but enables only
after the save is acknowledged.

The focused browser fix removed sticky-button/footer overlap, updated live
tracing percentages and isolated RTL numeric counters.

## Example 5-minute Play Session Reward Flow

Illustrative flow, not a measured speed guarantee:

1. Study a letter and complete recognition: +3 XP / +1 coin.
2. Trace its real outline to ≥70%: +8 XP / +3 coins.
3. Learn ten word cards and complete a unit: 20–30 XP / 12 coins and 1–3 stars.
4. Open the next unit or a phonics topic. Progress remains saved if the player
   stops here; replay does not duplicate the first-clear reward.

## Content review is still required

`docs/review/arabic_course.csv` contains **4,338 fields, all PENDING**.
There are no fabricated reviewer names or approvals. The exporter refuses to
overwrite human annotations and writes a new unannotated worksheet atomically.

Machine checks detect structural omissions, unmarked consonants, duplicates,
empty cells and unambiguous Traditional Chinese characters. They **do not prove**
that vowel choices, MSA usage, roots, plurals, translations or explanations are
linguistically correct.

Both Arabic and Chinese native-speaker approval are required before release.
`content/ar/README.md` explains the review/correction workflow. Keep every ID.

## Browser verification

One full pass and a follow-up limited to its four findings:

- Unit 1's ten intros and all six question types; a wrong answer and retry.
- A 90% first clear earned 29 XP / 12 coins; Next worked; reload retained it.
- Replay earned zero duplicate completion rewards.
- Chinese XP, coins, SRS and units remained identical throughout Arabic study.
- Imported `pro:true` did not unlock unit 6 or grammar.
- Unrelated strokes: 0%; actual outline tracing: 70.1%, saved once; a second
  pass did not duplicate its award. Recognition did not set tracing `done`.
- Injected storage quota failure left confirmed totals unchanged; Retry saved
  the result once. Discard required explicit confirmation.
- Due review advanced an Arabic SRS box from 3 to 4 without changing Chinese.
- Missing Arabic voice produced an honest written fallback.
- English/Arabic interface direction and stored light theme worked.
- Focused fixes passed: daily review paid +3/+1 once then +0/+0; trace counter
  changed live to 39% and Clear reset it; Chinese unit layout had no overlap or
  horizontal scroll at 320/390/768; Arabic word counter visually read 1 / 10.

The numeric span is blockified by its flex parent; computed `display:block`
is expected there. Its `direction:ltr` and isolation give the correct ordering.

Evidence, not final store screenshots:

- `../../generated-artifacts/arabic-core/REPORT.md`
- `../../generated-artifacts/arabic-core/FIX_VERIFICATION.md`
- `../../generated-artifacts/arabic-core/unit1-zh-320.png`
- `../../generated-artifacts/arabic-core/unit1-zh-390.png`
- `../../generated-artifacts/arabic-core/unit1-zh-768.png`
- `../../generated-artifacts/arabic-core/word-counter-ar-390.png`

## Test output, verbatim

### Content builder and harakat checker

```text
errors 0
Arabic teaching fields checked (letter shapes and roots excluded).
errors 0
review export: docs/review/arabic_course.csv (human review PENDING)
```

### Negative content and reviewer-preservation fixtures

The refusal below is the expected annotated-review protection fixture.

```text
PASS: rejected missing harakat
PASS: rejected Traditional Chinese
PASS: rejected duplicate ID
PASS: rejected empty Chinese
PASS: production curriculum errors 0
review export: docs/review/arabic_course.csv (human review PENDING)
Refusing to overwrite annotated review. Preserve it and move it aside before exporting a new worksheet.
PASS: reviewer annotations are not overwritten
```

### TypeScript

```text
> @workspace/hanzi-path@0.0.0 typecheck /home/runner/workspace/artifacts/hanzi-path
> tsc -p tsconfig.json --noEmit
```

### `npm run check:store`

```text
> workspace@0.0.0 check:store
> node artifacts/hanzi-path/scripts/check-store.cjs

PASS: bundled Firebase identity, real Expo public config, invalid legacy environment, preserved links/metadata, auth switch, schema and bundle/project/scheme rejection.
PASS: build flag/Expo Go gates, both providers, cancellation, Apple/Google state rejection, OAuth configuration feedback, bilingual safe errors, deletion order and failed revocation (fixtures).
PASS: deferred native SDK import, awaited setup, contained import/logging/native/listener failures, account gate and single initialization.
PASS: imported source hash, 9 intact datasets, all 4,995 saved word IDs, old/new lesson paths, transfer validation, atomic persistence/rejection, backup erasure, bundle identity.
PASS course state: legacy Chinese IDs and progress preserved; independent Arabic progress; portable round-trip; unsafe state rejected.
PASS course persistence: pending and failed writes do not change active course; acknowledged writes preserve Chinese progress.
PASS course views: all 8 views render in AR/EN/zh-Hans; RTL and lexical globals work; Chinese settings work with legacy progress.
PASS navigation regression: course tabbar overrides inherited pointer blocking; profile opens the real account entry; font-license target is 44px.
PASS network deadline: 8000ms budget; abort on timeout; no late request after a stalled token; timers cleaned up.
PASS: 28 letters, 300 stable word IDs, 30 ten-word units, 20 grammar points.
PASS: six exercise types, unique choices, RTL sentence reconstruction, 70% outline coverage.
PASS: free/verified-Pro rules, replay economy, retained learning days, XP level rewards.
PASS: existing SRS reused; default Chinese owner and separate Arabic owner preserved.
PASS: generated HTML syntax and lazy JSON; invalid Arabic review/mistake imports rejected.
PASS: all letter/grammar/phonics practice questions and 13 learning views in AR/EN/zh-Hans (render fixtures).
PASS: native Arabic installed-voice selection, Saudi preference, MSA fallback, slow rate, unavailable/error/cancel handling (SDK fixtures).
PASS: existing Mandarin voice selection and missing-Mandarin handling preserved (SDK fixtures).
PASS: 40 source/bundle files have no removed AI features; educational content is retained.
PASS: cloud privacy filters, UTF-8 bounds, legacy reads, owner-only paths, version conflicts and acknowledged account cleanup.
PASS: reminders default off, explicit permission, validated scheduling and owned-only cancellation.
PASS: monthly/yearly product routing, independent availability, exact Saudi totals/periods, no trials, cancellation/failure, verified entitlements, restore and account isolation.
PASS: cold-start billing waits for account resolution, masks stale guest access and refreshes on foreground.
PASS: staged organisation API rejects invalid tokens/unverified admins, derives the real UID, counts seats idempotently and checks deletion before joining.
PASS: en all 91 culture cards, tone-marked pinyin, matching dates, Mandarin payload, sound-off and unavailable-voice handling (fixtures).
PASS: ar all 91 culture cards, tone-marked pinyin, matching dates, Mandarin payload, sound-off and unavailable-voice handling (fixtures).
PASS: metadata limits, bundle ID, icon, privacy configuration, legal pages, and offline HTML syntax.
Not verified by this check: live legal URLs, native signing, TestFlight, device behavior, or Apple review.
```

### Local iOS JavaScript/Hermes export, final output excerpt

Command: `cd artifacts/hanzi-path && pnpm exec expo export --platform ios --output-dir ../../generated-artifacts/arabic-core-ios`

```text
public/hanzi-path.html (9.9MB)

› ios bundles (1):
_expo/static/js/ios/entry-d4a6983ee351f0e18ceded80b2cce0aa.hbc (5.8MB)

› Files (1):
metadata.json (4KB)

Exported: ../../generated-artifacts/arabic-core-ios
```

Full command logs remain under `../../generated-artifacts/arabic-core/` and
`../../generated-artifacts/arabic-core-ios-export.log`. These outputs are ignored
by Git/deployment, not mixed into source history.

## Files created

Within `artifacts/hanzi-path/`:

- `content/ar/{letters,words_a1,grammar_a1,phonics,units}.tsv`
- `content/ar/README.md`
- `content/ar/validation/{README.md,TSCharacters.txt,OpenCC-LICENSE.txt}`
- `content/{ar_ids.json,ar.generated.json,ar.generated.sources.json}`
- `docs/review/arabic_course.csv`
- `scripts/{ar_build,ar_harakat_check,ar_review_export}.py`
- `scripts/arabic-{model,quiz,runtime,tracing,views}.js`
- `scripts/arabic.css`, `scripts/install-arabic.cjs`
- `scripts/check-arabic.cjs`, `scripts/check-arabic-speech.cjs`,
  `scripts/check-arabic-content.py`
- This report.

## Files changed

- `components/LessonView.tsx`: Arabic system-voice selection; Mandarin path kept.
- `scripts/prepare-hanzi.cjs`: content block, styles, modules and quiz adapter.
- `scripts/course-state.js`: Arabic mistake collection and safe SRS validation.
- `scripts/course-choice.js`: new routes, truthful Pro explanation and quiz frame.
- `scripts/course-views.js`: current help/settings copy instead of obsolete
  “no Arabic lessons installed” claims.
- `scripts/native-integrations.js`: safe redraw of gated Arabic catalogue pages
  when native entitlement status changes, not a mid-lesson reset.
- `scripts/check-{store,release-merge,course-foundation}.cjs`: new checks while
  retaining original dataset hashes and real SRS record contracts.
- Workspace `APP_STORE_SUBMISSION.md`: updated release hold and EN/AR scope note.
- Existing Arabic-course memory topic: owner-approved core-before-culture boundary.

## Skipped and owner steps

1. **Human language approval:** still required; review the CSV with one native
   Arabic speaker and one native Chinese speaker, apply TSV corrections without
   changing IDs, then rebuild.
2. **Actual installed Arabic device voice:** unavailable in the browser. Native
   selection/slow/error contracts passed fixtures, not an audible iPhone test.
3. **Recorded voice / Chirp / Cloud Shell / voice packs:** not created or run.
   They belong to the separately approved recording phase.
4. **Signed iOS archive, TestFlight, real purchases/restore and device account
   behavior:** not run. A JavaScript export is not a signed app or proof that
   the earlier unidentified native startup abort has been fixed.
5. **Live legal URLs, final store metadata/screenshots and publishing:** not
   performed. Resolve existing release holds before public submission.
6. **Saudi culture expansion:** deferred at the owner's explicit choice.
7. **Brief's illustrative `hp/src`, `mobile` and Python regression paths:** not
   recreated. The approved existing-app adaptation uses the real pipeline,
   store checks and browser verification above. Stop after this phase.

To inspect the app, new users can choose 简体中文 → guest. Existing users keep
their Chinese course and can use course settings to select Learn Arabic and,
independently, the Simplified Chinese interface.
