# Arabic course foundation — Phase 1 report

Date: 1 December 2026 (Asia/Riyadh)

## Scope and release status

Adapted the existing Expo / React Native application and its packaged offline
HTML build, as approved. Did not replace it with the different `hp/src` / `mobile`
repository layout named in the uploaded brief. A Git checkpoint was created
before implementation.

**This is an internal Phase-1 foundation, not a complete Arabic course or an
App Store submission candidate. Stop here until the owner approves Phase 2.**
New users choosing 中文 now enter the clearly labelled Arabic foundation, which
does not yet contain lessons. Do not publish that onboarding as a finished course.

## Delivered

- `S.course` defaults to `zh` for all legacy saves, including existing `lang: zh`
  saves. Existing Chinese XP, coins, stable IDs, SRS, units and other fields remain
  at their original locations.
- Arabic learning progress is isolated in `courseProgress.ar`. Interface language
  remains independent of course selection. Native/cloud/code-transfer boundaries
  validate and preserve the new state; Arabic state cannot contain account or
  paid-entitlement fields.
- New 中文 onboarding selects `lang: zh, course: ar`. Apple/guest account entry,
  navigation, home, Me, review empty state, settings, help, certificates empty
  state and notifications empty state have EN/AR/Simplified-Chinese text.
- Settings offers 学中文 / 学阿拉伯语 and العربية / English / 简体中文 separately.
  Course, interface, new appearance and new sound controls wait for storage
  acknowledgement before reporting success.
- Added `isZh()` and three-language `tx(ar,en,zh)`. The imported culture tab's
  original two-argument `tx(object,field)` contract is preserved through a
  compatibility delegate; its educational content was not rewritten.
- Bundled official Noto Naskh Arabic and its unmodified SIL OFL 1.1 license.
  The font loads from a data URI, with scoped 1.3em Arabic teaching typography
  and line-height 1.9. Chinese foundation pages use PingFang SC / Noto Sans SC /
  sans-serif. The full original font license is viewable offline.
- Chinese-interface native account entry hides the Google sign-in button while
  retaining Apple, guest access, existing sessions and account deletion.
- App-controlled Firestore/team HTTP and Apple-token-revocation HTTP have an
  8,000ms deadline with abort handling. A stalled token refresh cannot send a
  late HTTP request after that deadline.
- Existing Pro products, approved monthly/yearly prices, verified entitlement
  handling, native startup repairs, bundle ID, app versions and source datasets
  were retained. The Arabic Pro entry warns that lessons are unavailable rather
  than selling nonexistent content. There is no new SKU or client-side Pro grant.
- No new permissions, analytics, tracking or generative feature was added.

## Important timeout limitation

**The absolute “every network call finishes within eight seconds” requirement is
not fully established for SDK-owned operations.** Firebase authentication,
Expo AuthSession token exchange and native RevenueCat / StoreKit operations
retain SDK-managed transports. This work does not use private APIs, monkey-patch
their internals, or pretend that a timed-out purchase/deletion was cancelled.
Human Apple/Google/StoreKit prompts must not be cancelled after eight seconds.
Guest navigation and loaded/offline Chinese content do not depend on those
optional online services.

Supported SDK-level controls and restricted-network behavior still require
native verification before making a universal eight-second claim.

## Created files

All paths below are relative to `artifacts/hanzi-path/`:

- `scripts/course-state.js` and `scripts/course-state.d.ts`
- `scripts/course-choice.js`
- `scripts/course-views.js`
- `scripts/course-choice.css`
- `scripts/check-course-foundation.cjs`
- `native/network.ts`
- `assets/fonts/NotoNaskhArabic.ttf`
- `assets/fonts/NotoNaskhArabic-OFL.txt`
- `assets/fonts/README.md`
- `ARABIC_COURSE_PHASE_1.md`

## Changed files

- `scripts/prepare-hanzi.cjs`: integrates adapters, font, license and scoped CSS.
- `scripts/course-compatibility.js`: preserves old curriculum migration while
  adding course-state validation.
- `scripts/release-runtime.js`: Chinese browser account entry identifies Apple
  without presenting Google as a Chinese-interface sign-in option.
- `native/policy.ts`: validates course state at the cloud privacy boundary.
- `native/cloud.ts`: bounded app-owned cloud/team HTTP requests.
- `auth/firebase.ios.ts`: bounded app-owned Apple-token-revocation request.
- `components/AccountSheet.ios.tsx`: Chinese-interface Google-button visibility.
- `scripts/check-store.cjs`: includes the new regression checks.
- `scripts/check-auth.cjs` and `scripts/check-native-integrations.cjs`: explicit
  offline fixture wiring for the new pure helpers, without live providers.
- Root `APP_STORE_SUBMISSION.md`: unreleased-foundation warning.
- Project memory: records the owner's approved adaptation boundary.
- `public/hanzi-path.html` is regenerated by the build, not hand-edited.

The immutable `source/hanzi-path.html`, its nine datasets and all 4,995 legacy
word identities were not edited. No package version, native build number,
bundle identifier, product identifier or subscription price was changed.

## Verification

### Type check — verbatim

```text
> @workspace/hanzi-path@0.0.0 typecheck /home/runner/workspace/artifacts/hanzi-path
> tsc -p tsconfig.json --noEmit
```

Exit code: 0. Native TypeScript was unchanged by the subsequent HTML-only UI fixes.

### Final store / regression check — verbatim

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

Exit code: 0.

### Native JavaScript export

`pnpm exec expo export --platform ios --output-dir ../../generated-artifacts/arabic-course-foundation/ios-export`

Exit code: 0. This compiled 1,602 native modules, including the new shared state
and network helpers. It is a JavaScript/Hermes export, **not** a signed iOS build,
an IPA, a TestFlight upload or evidence that the historical device crash is fixed.
Subsequent changes were only to HTML UI, whose final syntax/regressions passed
above; the export directory is diagnostic output, not a release handoff.

Full unabridged command logs:

- `generated-artifacts/arabic-course-foundation/checks.txt`
- `generated-artifacts/arabic-course-foundation/checks-final.txt`
- `generated-artifacts/arabic-course-foundation/ios-export.txt`

### Browser journey

Verified the legacy Chinese-save and fresh-Chinese-onboarding variants at
390×844: course/default migration, original XP/coins/SRS preservation, reloads,
independent EN/AR/zh selection, RTL, guest/native-only account feedback, local
legal/font-license sheets, truthful review/certificate/notification states and
the unreleased-Arabic Pro warning. The Arabic font loaded from a data URI and
vowel marks were not clipped. Desktop 1280px and 200% text emulation showed no
horizontal overflow. Loaded-engine navigation and saving worked with networking
disabled. No page errors were captured.

The pass found inherited pointer blocking on the new tabbar, a self-routing
Profile row, a short font-license target and a default-theme label mismatch.
These were corrected and covered by regression assertions. A focused follow-up
on the same browser then passed actual Settings / Review / Me tab clicks and
Profile open/close. It confirmed computed pointer-events `auto`, a 182×46px
font-license target and the correct default “Dark” appearance label. Persistence
and language flows were not redundantly rerun.

An offline **HTTP document reload** is not a native offline-asset test: the
development server document is uncached and cannot be fetched without network.

## Deferred / skipped and why

- Arabic lessons, alphabet/vocabulary/grammar datasets, quiz engines and
  content-review exports: Phase 2, not authorized by the Phase-1 stop boundary.
- Arabic voice recording/playback additions: later phase and owner recording /
  language-review work; no fabricated recordings or audio claims.
- Store-listing claims, Arabic-course promotional screenshots and final rollout:
  Phase 4, after real course content exists and native testing is complete.
- Original brief commands for the absent `hp/src`, `mobile`, `build_hp.py` and
  related repository layout: replaced by this app's actual prepare/type/store
  checks; no artificial duplicate source tree was created.
- Native Apple sign-in, StoreKit purchase/deletion behavior, restricted-network
  SDK timing, cold-start font rendering and signed-build crash behavior: require
  a signed iPhone build and were not claimed as browser-verified.
- No provider deployment, subscription-provider edit, native signing, Expo
  Launch publish or App Store submission was performed.

## Developer / owner steps

1. Review Phase 1 and its explicit SDK-timeout limitation before approving
   Phase 2. Do not publish this incomplete Arabic-course onboarding.
2. Before any release, authorize a separate signed-device build and verify
   offline cold start, new-user Chinese onboarding, old Chinese saves, course
   switching, Apple/Google visibility, account deletion, Arabic vowel marks,
   VoiceOver and larger text.
3. Keep the existing Pro setup: monthly SAR 37.45 and yearly SAR 337.05, the same
   verified entitlement, no new Arabic SKU.
4. Complete the previously documented hosted-legal and native purchase/account
   checks before submission. Current configured public URLs remain:
   - Privacy: https://kinzhal.space/hanzi-path/privacy/
   - Terms: https://kinzhal.space/hanzi-path/terms/
   - Support: https://kinzhal.space/hanzi-path/support/
   - Marketing: https://kinzhal.space/hanzi-path/
   - Publisher apps: https://kinzhal.space/apps/
   - Publisher / copyright: Kinzhal LTD Co.; applicable Saudi Arabian law.
   These URLs were not republished or live-validated in this phase.
