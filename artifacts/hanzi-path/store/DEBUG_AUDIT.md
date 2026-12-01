# Debugging audit — 1 December 2026

## Scope

Current Expo/React Native app and packaged learning UI: Arabic and Chinese
navigation, game completion, culture content, speech lifecycle, local progress
and transfer safeguards. No production data or service configuration changed.
No new packages, permission requests, billing changes or curriculum replacement.

## Confirmed defects fixed

1. **Hidden-answer Arabic listening could be cancelled by unrelated UI updates.**
   Follow-along previously treated an absence of highlighted word spans as
   navigation. Listening questions intentionally hide those words. Cancellation
   now follows actual scope detachment, with synchronous cancellation on navigation.
2. **Chinese culture audio left “playing” messages after stopping/switching.**
   Playback and cleanup selected different status containers. They now share
   the same host selection, including culture controls outside legacy cards.
3. **First-tap browser audio could report unavailable before voices loaded.**
   Arabic and Mandarin now wait briefly for the browser's installed-voice event.
   The wait is bounded, removes listeners, and cannot restart cancelled speech.
4. **An old Arabic “audio unavailable” warning survived successful retries.**
   Starting a new attempt now removes obsolete warnings.
5. **Native cancellation could reject without handling or acknowledgement.**
   The stop helper contains SDK rejections during teardown. Native `speakStop`
   requests now receive success/failure responses rather than waiting for timeout.
   This is a confirmed JavaScript/SDK containment fix, not proof that the historic
   iPhone crash's underlying native exception has been identified.
6. **Four browser-regression entry points required an uninstalled package.**
   They now reuse the installed browser adapter. The adapter discovers system
   Chromium, while retaining explicit-binary and CI fallback support.

## Regression coverage

- Native speech fixtures: installed Arabic/Mandarin selection, missing voices,
  rejected voice discovery, real boundary offsets, cancellation failure handling
  and stop acknowledgement wiring.
- `check-audio-lifecycle.cjs`: hidden-answer listening, delayed voices in both
  languages, cancellation races, detached UI, status cleanup, retry warnings
  and navigation.
- Six Arabic games: complete question/board-game → results → saved reward flows;
  Arabic/Chinese/English layouts and preservation of Chinese balances.
- Culture: all 531 article/interface combinations; 108 representative layouts;
  bilingual listening, Arabic boundary tracking, quiz rewards and replay guards.
- Chinese lessons: English/Arabic interfaces, wrong-answer retries, text fallback,
  offline reopening, next lessons, intentional replays, improved game records and
  200% reflow.
- Progress transfer: valid/invalid imports, rejected clipboard export, legacy
  progress, reload, delayed/failed native acknowledgements, identical retries
  and confirmed backup deletion, using isolated fixtures.

Checks use isolated browser storage and simulated native services. They do not
access real customer accounts or certify iPhone disk persistence or actual sound.

## Remaining release gaps

- Updated native audio code requires a new signed iPhone build and device tests,
  including startup, real voice timing, backgrounding and force-close recovery.
- Live authentication, account deletion, cloud sync, StoreKit purchases/restores
  and subscriber cutover still require their approved provider/device checks.
- Arabic checkout remains intentionally held; prices and entitlement rules
  were not bypassed.
- Published legal URLs and App Store Connect/signing/review prerequisites still
  need verification before a release can be declared ready.
- Introductory culture coverage is not a complete A2/B1 curriculum. Qualified
  Arabic/Chinese language and cultural review remains necessary.

## Useful commands

```sh
npm run check:store
pnpm --filter @workspace/hanzi-path run typecheck
pnpm --filter @workspace/hanzi-path run check:audio-browser
pnpm --filter @workspace/hanzi-path run check:study-browser
node artifacts/hanzi-path/scripts/check-arabic-games-ui.cjs
node artifacts/hanzi-path/scripts/capture-arabic-expansion.cjs
node artifacts/hanzi-path/scripts/check-transfer-browser.cjs
```

The study suite also accepts `--native-only` and `--layouts-only` to recheck a
specific phase without repeating already-passed lesson journeys.
