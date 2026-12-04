> **Canonical links updated (5 December 2026).**
> Publisher apps: https://kinzhal.space/apps/
> Website / marketing: https://kinzhal.space/hanzi-path/
> Privacy: https://kinzhal.space/hanzi-path/privacy/
> Terms: https://kinzhal.space/hanzi-path/terms/
> Support: https://kinzhal.space/hanzi-path/support/
> All five returned HTTP 200. The app, native exact-link allowlist, listing drafts,
> device probe and generated website handoff use these addresses. Email and
> WhatsApp remain separate optional contacts. Both existing Apple subscription
> products read back the new privacy URL and remain `READY_TO_SUBMIT`; prices
> and unrelated metadata were preserved. Actual App Store listing support and
> marketing fields must be set to the values below in App Store Connect.
> The strict live-copy checker still flags differences between the public
> homepage/policies and the bundled generated EN/AR/ZH copies. Reachability
> is verified, not policy-text equivalence. No website deployment occurred.
>
> **TestFlight pricing and Mandarin audio investigation (4–5 December 2026).**
> **Current result after both price approvals:** Chinese
> `space.kinzhal.hanzipath.pro.monthly.v2` is **SAR 37.49 monthly**, and
> `space.kinzhal.hanzipath.pro.yearly.v2` is **SAR 339.00 yearly**, billed in full.
> Both exact prices, periods and Saudi availability were read back from Apple.
> Apple's equalization filled missing price-schedule metadata without enabling
> any additional storefront. English, Arabic and Simplified Chinese product
> localizations, the canonical privacy URL and reviewer notes are set.
>
> Both replacement products are linked to the existing `pro` entitlement and
> `$rc_monthly` / `$rc_annual` in the clean current offering
> `hanzi_path_chinese_v2`. All original product/entitlement links remain.
> The old offering was retained rather than rewriting its stale app associations.
> Native checkout now whitelists the two `.v2` identifiers and approved totals.
> Store-returned prices remain mandatory; browser references never enable checkout.
> EN/AR/ZH bundled terms and website source distinguish the new Chinese prices
> from unchanged Arabic SAR 37.45 / SAR 337.05. Arabic rollout remains disabled.
>
> **Apple metadata hold cleared (5 December 2026):** fresh store readback now
> reports raw status `READY_TO_SUBMIT` for BOTH replacement products. The approved
> Saudi prices remain exact. The publisher added group display names in Arabic,
> Simplified Chinese and English (UK), retaining the existing app name, and
> placed both equal-benefit plans together at level 1. `Hanzi Path Pro` is group
> `22663637`; the separate empty `Hanzi Pro` group (22663723) was not changed.
> App Information confirms bundle `app.replit.hanzipath` and Apple app ID
> `6839345746`. No additional group or product screenshots are needed to establish
> the reported metadata readiness.
>
> The provider's generic `needs_action` wrapper remains, but raw
> `READY_TO_SUBMIT` is no longer `MISSING_METADATA`. It means ready to submit,
> NOT Apple approval, successful StoreKit loading or a verified native receipt.
> Earlier product screenshots showed `Prepare for Submission`; their wording
> alone did not identify the missing group localization.
>
> **Remaining release checks:** the new canonical links return HTTP 200, but the
> live homepage/policies do not match the bundled copies in the strict check. Native purchase,
> restore, Mandarin speech and startup fixes require the next signed TestFlight
> build. The installed old build cannot adopt new hardcoded checkout identifiers.
> No purchase, app build, deployment or Apple submission was performed.
> For the current catalogue, use `scripts/src/syncHanziChineseApple.ts` or
> `scripts/src/activateHanziChineseV2.ts` in their default read-only mode.
> Earlier isolated-export seed/check scripts and their six-package catalogue
> describe historical setup, not this offering; do not rerun that legacy seed.
>
> **Earlier diagnosis before approved replacements (historical):** Apple's creation
> operation rejected the existing monthly identifier as already in use, while
> RevenueCat continued returning `not_found` for that same identifier. Thus the
> lookup result below is NOT proof that the Apple product is absent. The setup
> attempt failed before confirmed pricing or availability changes; yearly
> creation was not attempted. Do not repeat creation or replace identifiers.
> Inspect the existing subscriptions and their group in App Store Connect and
> reconcile the provider mapping first.
>
> Read-only inspection also found package associations to a RevenueCat app
> record that now returns 404, alongside associations to the active app with
> bundle ID `app.replit.hanzipath`. This is a configuration inconsistency, not
> proof of which association caused the unavailable prices. No app, package,
> entitlement, old product or subscriber was deleted or detached.
>
> Read-only RevenueCat inspection found the correct Chinese monthly/yearly
> identifiers in the current offering and the matching iOS bundle ID.
> RevenueCat's live App Store lookup returned `store_status.status: not_found`
> for both subscriptions, with empty prices, localizations and territories.
> RevenueCat configuration alone does not establish usable Apple products.
> After reconciling the existing products/group, verify their prices,
> subscription periods, metadata, availability and any required Apple
> agreements. Do not invent native prices or enable checkout without an actual
> Apple product. Preserve the approved SAR 37.45 monthly / SAR 337.05 yearly
> totals; obtain approval before using any different Apple price.
>
> No Arabic products or named Arabic offering were present in the provider
> catalogue. Keep the Arabic rollout hold until separate products, content
> review and the verified existing-subscriber cutover are approved; do not
> substitute the Chinese offering or revoke existing access.
>
> Native speech now recognizes Premium voices by their Apple identifiers as
> well as the quality label (Expo maps Premium quality to Default), retries an
> initially empty device voice list once, and asks the speech synthesizer to
> manage its own audio session. The app selects the highest-ranked available
> matching voice; Apple's Spoken Content preferred-voice setting is not exposed
> by expo-speech. Verify audible Mandarin and installed Han Premium selection
> on an iPhone in TestFlight; a JavaScript export cannot prove native audio.
>
> **Arabic subscription and uploaded-content audit (1 December 2026).**
> The Arabic sheet now uses compact red/gold plan cards, actual-catalogue or
> explicitly labelled browser-reference prices, a data-derived Free/Pro table,
> both-course status, restore/manage controls and unchanged renewal/legal terms.
> Approved totals remain SAR 37.45 monthly / SAR 337.05 fully billed yearly.
> Supplementary source lessons, all 30 supplied sample words and examples,
> three grammar lessons (including the verb-form table), the five-question
> alphabet checkpoint and all 28 supplied letter notes are connected.
> Practice outcomes use separate acknowledged Arabic quest records and cannot
> overwrite Chinese progress or grant entitlement. See
> `artifacts/hanzi-path/store/ARABIC_CONTENT_COVERAGE.md`.
> **The archive supplies seven finished culture articles, not all the articles
> named in its planned outline. Full A2/B1 courses, native-speaker review and
> studio recordings are not complete. No provider deployment or release occurred.**
>
> **Unreleased Arabic core course — release hold (1 December 2026).**
> Phase 2 adds real Modern Standard Arabic learning for Chinese speakers:
> 28 letters, ten phonics topics, 300 vowelled words in 30 units, and 20 grammar
> points. Existing saves still default to Chinese study; Arabic progress is
> separate. A new user choosing 中文 can now study the core Arabic lessons.
> **Do not submit this course before Arabic and Chinese native-speaker review
> and signed-iPhone verification.** Machine validation is not language review.
> The reviewer CSV is `artifacts/hanzi-path/docs/review/arabic_course.csv`;
> every approval starts PENDING. Existing Chinese-course metadata below has not
> been replaced with unreviewed Arabic marketing claims.
> No new products, prices, final screenshots, recorded voices, native archives
> or publishing operations were created. Device TTS needs an installed Arabic
> voice; unavailable voices show a written alternative instead of fake playback.
> See `artifacts/hanzi-path/ARABIC_COURSE_PHASE_2.md` and the earlier Phase-1
> report for checks, remaining SDK-timeout limitations and release boundaries.

## Chinese-path visual coordination

- Chinese Home now prioritizes the next lesson over seasonal discovery,
  while keeping account and Pro controls visible. Actual controls are moved,
  not cloned, so their existing handlers remain intact.
- Coordinated card borders, corners, surfaces and subtle interaction feedback
  retain the Chinese gold/jade/ink identity. Vocabulary uses readable cards;
  wider screens gain vocabulary and level-path grids. Profile and supporting
  learning cards share the same treatment. Arabic-course red styling is separate.
- Actual-renderer browser checks covered 320/390px phones, 768px tablets and
  1024px desktop widths, dark/light themes, English/Arabic/Chinese menus, RTL,
  200% Home text and account discoverability. Source checks verify course
  scoping, existing renderers/handlers and unmodified progress/entitlements.
  Canvas comparisons are static DOM/style snapshots, not a second app.
- Scoped heuristic audit (1–5, not a user study): clarity 5, efficiency 4,
  state coverage 4, feedback 4, recovery 4, consistency 5, accessibility 4,
  RTL/localization 4, content 4 and reward presentation 4. Native Dynamic Type,
  device performance and the existing release holds still require verification.

## Shared optional account entry

- Chinese onboarding now offers the existing native account service before the
  first lesson, placement test or Home exploration, matching the Arabic path's
  optional account entry. Learners can continue offline without signing in.
  Account management, Apple/Google availability and deletion remain handled by
  the existing native service; no demo accounts or new identity store were added.
- Continuing preserves the selected destination, both courses' progress and
  existing subscription entitlements. Privacy and terms remain available from
  the account step. English, Arabic and Simplified Chinese labels are included.
- Browser preview explains that provider authentication needs a signed,
  enabled iOS build; it never claims a successful preview login or automatic
  cloud synchronization. Browser interaction checks passed for English first
  lesson entry, Arabic-interface placement entry, account-dialog dismissal,
  bundled legal pages, existing profile access and reload without a repeated
  account gate. Signed-device sign-in verification remains required.

## Arabic-path icon and promotion maintenance

- The Arabic path shares the app's compact spacing, button/card/hero geometry
  and standard outline-icon sizing/weight. At the owner's request, Arabic-only
  actions, current navigation, progress and icon accents now use the app's
  red-and-gold palette in both themes. This red treatment is Arabic-only. Green
  remains reserved for correct/completed learning states; gold rewards and
  readable teaching text remain intact. Gold-on-red primary labels meet
  4.5:1 contrast, with a regression check. Error colours derive from the existing app
  palette, including light mode; no separate hard-coded Arabic palette remains.
  Arabic teaching fonts, vowel-mark line spacing, lesson layout and Pro access
  are deliberately unchanged. Keyboard focus stays inside rounded list edges.
  Visual/source review covered phone (390px), tablet (768px) and desktop
  (1024px) renderer fixtures in dark/light themes and EN/AR/zh-Hans.
  Scoped heuristic scores (1–5, not user-study results): clarity 4,
  efficiency 4, state coverage 4, feedback 4, error prevention 4,
  consistency 5, accessibility 4, RTL/localization 4, interface wording 4,
  reward presentation 4. Native accessibility and curriculum language approval
  remain separate release checks, not claims made by this styling pass.
- Removed the obsolete Kinzhal Pass cross-app promotion and its legacy purchase
  handlers from the generated app. Normal monthly/yearly Pro subscriptions,
  verified access, prices and existing progress are unchanged; Arabic learning
  has **not** become completely free.
- Added original, offline SVG icons for Arabic-course navigation, alphabet,
  phonics, units, grammar, audio speed, completion, locks and rewards. These are
  not Canva assets: the Canva connection was declined.
- Kept English, Arabic and Simplified Chinese labels, Arabic shaping, selective
  RTL arrow mirroring and reduced-motion support. No new permissions, SDKs,
  products, data collection or tracking were introduced.
- `npm run check:store` includes promotion-removal and icon/access regressions.
  Actual-renderer visual fixtures were inspected at 390, 768 and 1024 pixels
  across both themes and three interface languages. This is browser evidence,
  not native VoiceOver or signed-device verification; the release hold above
  remains in force.

## Arabic core course — internal review only

- Alphabet, phonics and A1 units 1–5 are free. Units 6–30 and grammar reuse the
  existing verified Pro/team entitlement. Imported `pro` flags, paid-unit
  completion markers and course selection never grant access.
- The monthly/yearly SKUs, SAR 37.45 / SAR 337.05 prices, bundle identifier,
  version/build settings, privacy permissions and Chinese source stay unchanged.
- No handwriting images, pointer coordinates or voice recordings are retained.
  Only learning results and outline coverage enter the normal saved-progress
  path. No microphone, tracking permission, AI service or new purchase was added.
- Complete/trace rewards use acknowledged storage; a failed save does not award
  progress. Retry is idempotent; leaving an unsaved result requires confirmation.
- Core English/Arabic feature summary for a **future reviewed listing**, not live
  metadata: “Trace Arabic letters, study vowelled vocabulary and practise with
  separate saved progress.” / “تتبّع الحروف العربية، وادرس مفردات مشكولة،
  وتدرّب مع حفظ تقدّم مستقل.”
- Stop here before recorded-audio production, Saudi culture expansion or final
  App Store rollout. The previously reported iPhone startup crash still needs
  validation against a signed candidate; a local JavaScript export is not proof.

# Hanzi Path / مسار هانزي — App Store submission

## Native billing startup containment — 29 November 2026

Deep review of the early TestFlight abort identified two reproducible controller
failure paths, not a confirmed attribution of the uploaded native crash:

- `react-native-purchases` was imported while the game module graph loaded,
  before `startPurchases()` could catch import/initialization failures.
- `setLogLevel()` returns a Promise, but the controller did not await it.
  Asynchronous setup rejection could escape its synchronous try/catch.

The native SDK now loads inside the guarded, signed-iOS/valid-key startup path.
Its logging setup is awaited, and native `isConfigured()` must acknowledge
initialization before the controller is marked configured. Import/setup/native
acknowledgement/listener failures explicitly leave billing unavailable without
granting Pro or throwing through game initialization. SDK, provider configuration,
bundle identity, approved prices/products and saved-study formats are unchanged.

Added failure-injection regression checks to `npm run check:store`. The SDK-import
failure case failed against the original controller and passed after repair.
TypeScript, the full store checks and iOS/Android JavaScript exports passed.
Existing fixtures still verify account-first entitlement reads, restore,
monthly/yearly routing, pending/cancelled payments, and all 4,995 saved word IDs.
No SDK/dependency upgrade, provider operation or native build was performed.

**Evidence boundary:** the uploaded build-4 report records a startup SIGABRT in
React Native's void native-module invocation wrapper, but omits the exception
reason/module and JavaScript stack. Local tests establish these controller fixes,
not that they eliminate that exact device crash. An Objective-C exception thrown
asynchronously on a native queue cannot be caught by JavaScript try/catch.
The signed candidate must still be checked on iPhone before release.

## Unified Firebase build/runtime configuration — 29 November 2026

The next captured iOS failure again reported an invalid Google client environment
value in prebuild, although the current settings matched the validated client
file. The retained logs do not expose the remote value or archive, so an exact
snapshot/serialization cause cannot be established.

The matching public Firebase iOS plist now ships as a project configuration
asset. The config plugin validates it, registers its Google redirect and exposes
only the required public fields through Expo metadata. The runtime reads that
same identity instead of independent client environment values. Private provider
credentials are not bundled; auth's enable switch, guest/Expo Go restrictions,
account storage, account deletion and both paid Pro terms are unchanged.

Added the verified official MIT-licensed `@expo/plist 0.10.2` build parser,
matching the version already used by Expo. Clean frozen install, TypeScript,
configuration/auth/store tests and iOS/Android JavaScript exports passed,
including deliberately invalid legacy client environment values. Dependency
audits still show zero high/critical findings and one pre-existing moderate
Expo fingerprint tooling advisory. No unrelated Expo upgrade was performed.

This is a source/configuration repair, not native-build evidence. Republish the
updated project so Expo Launch receives the new source asset and plugin, then
start a fresh iOS run. Old published checkpoints/sessions still contain the old
environment-based plugin. Signed-device login, purchases, archive privacy and
the existing submission gates remain unverified.

## Expo Launch iOS dependency repair — 29 November 2026

The latest captured native attempt passed prebuild but failed during CocoaPods
installation: RevenueCat React Native SDK 12 required
`PurchasesHybridCommon (= 21.0.0)`, which is not published as a CocoaPod.
RevenueCat's [official migration guide](https://www.revenuecat.com/docs/sdk-guides/react-native-cocoapods-to-spm-migration#expo-apps)
recommends keeping Expo apps on CocoaPods; its SPM integration remains preview.

Pinned the official `react-native-purchases` package to **11.1.0**, with its
matching **20.15.0** dependencies, and updated the lockfile. Its native podspec
uses published `PurchasesHybridCommon 20.15.0` → `RevenueCat 5.103.2` specs.
The store check now rejects accidental reintroduction of the unsupported SDK
12/CocoaPods combination. No purchase logic, product IDs, prices, entitlements,
account settings, saved progress or app bundle ID changed.

Local verification passed: clean frozen installation, TypeScript, `check:store`
(including both plans, restore and account-isolation fixtures), and iOS/Android
JavaScript exports. Both dependency audits found **zero high/critical** and one
unchanged moderate advisory in Expo fingerprint tooling (`minimatch`).
Expo Doctor passed 19/20 checks; its remaining check recommends newer SDK 58
minor/patch versions. Those unrelated updates were not applied or hidden.

**Firebase client alignment verified from the uploaded configuration.** Its
bundle is `app.replit.hanzipath`, it belongs to the existing Firebase project,
and its Google client, project number and reverse URL scheme agree. The three
public client settings were applied directly, read back successfully and
confirmed in the workspace process without printing their values. The actual
Google Info.plist plugin passes and generates the matching redirect scheme.

**Not a signed native build or approval claim.** Refresh the published source
checkpoint before a fresh Expo Launch iOS run. Compilation, signing, native
purchase receipts, provider sign-in and existing legal/privacy release gates
still need their own evidence. Existing TestFlight binaries do not receive
these build-time configuration changes automatically.

## Example audio and store-price visibility

Vocabulary introductions, dictionary examples and sentence feedback now have
visible normal/slow Mandarin playback controls. They use device text-to-speech,
require no microphone permission, respect the sound preference, support stopping
and navigation cancellation, and explain missing voices or playback failures in
English, Arabic and Simplified Chinese. No remote generation service was added.

Subscription amounts use the actual Apple/RevenueCat product price. If the SDK
supplies only a numeric amount and currency, the interface formats those actual
values for display. Correctly-perioded store prices remain visible when a price
safeguard blocks checkout; this does not enable a purchase or change entitlement
verification. Loading/unavailable prices now have explicit labels instead of
unexplained dashes. Browser preview cannot fetch native Apple catalogue prices;
store/device verification and all previous release gates remain required.

## Simplified Chinese interface

Added **简体中文** as a third interface choice in onboarding and Settings,
alongside English and Arabic. Chinese uses left-to-right layout. The selected
language is preserved with saved progress, portable/cloud restore, native account
and progress dialogs, and widget summaries. No progress or billing terms change.
The core interface includes 517 translated keys plus Chinese learning controls,
reward messages, Pro billing disclosures, help and bundled legal explanations.

This is **interface localization**, not a replacement of the curriculum:
existing English/Arabic word meanings, explanations, quizzes and other study
content retain their original data. Chinese passages and pinyin remain available
on the culture cards. No live translation service or generative feature was added.

The iOS localization declaration includes `zh-Hans`. A new signed build is
required for existing TestFlight users; native-device localization and widget
rendering still require verification. Bundled Chinese legal explanations do not
publish or verify the external privacy/terms URLs. Existing release gates remain.

## Browser reference prices — display only

The publisher approved displaying the Chinese SAR 37.49/month and SAR 339.00/year in the
browser with explicit preview labels and a purchases-unavailable notice in
English, Arabic and Simplified Chinese. These references do not populate billing
state, enable checkout or grant Pro. Signed iOS still uses actual Apple prices;
an unavailable native catalogue never falls back to these references.

## Monthly and yearly Pro selection

Approved new Chinese totals: **SAR 37.49/month** or **SAR 339.00/year**, with the annual
amount charged once in full. Both unlock the same HSK 2–6 and advanced grammar;
HSK 1, core games and saved progress remain unchanged. The compact EN/AR plan
cards show live localized Apple prices, explicit billing periods and the
annual saving only when both current-offering prices support that calculation.
The default remains monthly; choosing annual sends the annual SKU to the native
checkout. Restore and cancellation handling cover either term.

Native safeguards independently validate product identity, P1M/P1Y duration,
absence of unapproved introductory offers and the exact approved Saudi totals.
An unavailable/misconfigured yearly product does not disable valid monthly sales.
Neither browser previews nor fixture receipts grant production access.

RevenueCat readback confirmed both replacement bindings in the clean current
offering `hanzi_path_chinese_v2`; original products retain their entitlement links.
Apple readback confirmed SAR 37.49 / SAR 339.00, correct billing periods and Saudi
availability. After group localization, Apple reports `READY_TO_SUBMIT` for both
products. This is not Apple approval. Publish the legal pages and verify sandbox purchase/restore in the
next signed build before submission. No build, purchase, deployment or store
submission was performed; other release gates remain.

## Chinese culture reading

All 91 culture cards, including the expanded science, symbolism and legends
chapters, now show an authored Chinese passage and tone-marked pinyin below the
existing English/Arabic translation. The headphones button requests Mandarin
(`zh-CN`) for that passage; the title speaker remains separate. Press again to
stop; changing cards, leaving the reader or starting its quiz also stops speech.
Sound preferences remain respected, and unavailable voices produce an
English/Arabic message rather than substituting an English narration.

The passages are bundled offline content, not generated translations or a new
service. No permissions, tracking, purchases, progress identifiers or quiz
rewards were added or changed. EN/AR source and browser checks cover every card,
Mandarin request payloads, playback controls, narrow layouts and enlarged text.
These checks use speech fixtures: they do not prove audible pronunciation on
iPhone. Confirm playback with an available Mandarin device voice in the next
signed candidate. This change was not built, published or submitted to Apple;
all existing release gates remain.

## Compact interface refresh

Shared compact spacing now covers onboarding, Home, learning/library views,
games, Profile/settings, lessons/results and Pro/connected-learning dialogs.
Native account, progress and loading views also use tighter spacing. Content,
purchase disclosures, RTL support and safe-area padding remain intact.
Layout checks covered 13 main destinations at 320/390/768/1280px in EN/AR,
including 200% text sizing; account/Pro discoverability and lesson/reward
regressions passed. These are browser/source checks, not native-device evidence.
Recapture store screenshots from the next signed compact candidate. Existing
TestFlight installations require a new native build for the native style changes.
All previously documented server, legal-hosting and signed-device gates remain.

## Native integration update — 29 November 2026

See [native feature status and activation steps](artifacts/hanzi-path/store/NATIVE_INTEGRATION.md).
Monthly Pro purchase/restore, explicit local reminders, the real iOS widget and
protected manual cloud/team clients are implemented. Cloud/team services remain
disabled until their staged Firebase rules/function are deployed and verified.
No signed build, provider deployment or store submission was performed.
The EN/AR listing and legal copies now describe this integrated release; they
must not be submitted while the advertised cloud/team services remain disabled.
The sections below retain earlier evidence; this update supersedes their
historical statements that paid plans/cloud/widget integrations are not written.

**Status: blocked — do not submit.** The publisher selected `kinzhal.space/hanzipath` for the website and legal pages. On 1 December 2026 the public check returned HTTP 404 for `/hanzipath/`, `/hanzipath/privacy.html` and `/hanzipath/terms.html`; the WhatsApp support link resolved and `kinbss.org` publishes mail server records. The complete policies are also built into the app, so reviewers can read them offline. The publisher confirmed the existing Firebase project, Apple/Google providers, and the App Store Connect bundle `app.replit.hanzipath`, and reported using TestFlight. The source identity is aligned, but remote OAuth bindings, signed sign-in/deletion, purchase continuity, and device behavior still need verification. No signed build or Apple record was independently inspected. Nothing was submitted, published, or changed in an Apple or Firebase account.

Start with the [legal hosting handoff](artifacts/hanzi-path/store/legal-host/README.md) and the [signed release evidence checklist](artifacts/hanzi-path/store/RELEASE_EVIDENCE.md). `npm run check:store` is the local package check. `npm run check:store:live` checks the homepage and both policies byte-for-byte against the generated files, the public support page and apps directory, and support email MX records. It reports public App Store listing status separately. Reachability is not a policy-consistency pass.

The [approved ZIP merge report](artifacts/hanzi-path/store/RELEASE_MERGE.md)
records the imported updates, preservation checks and remaining release limits.

## In-app Legal & support center and device check — 1 December 2026

- **Where:** Chinese course Me → Legal & support / Device check; Arabic course حسابي → الدعم والقانونية. Settings and Help also link to both.
- **Policies inside the app:** the complete Privacy Policy (11 sections) and Terms of Use (10 sections) are bundled in English, Arabic (RTL) and Simplified Chinese with the same section structure. The reader has a numbered contents list, section links, a language switch, email and web-version buttons, and opens as a sheet so paywall and sign-in contexts stay open. Publisher, governing law (Kingdom of Saudi Arabia), effective date, version, languages and copyright are shown in an About panel.
- **Contact:** it@kinbss.org (optional prefilled subject/body for the device report only), optional WhatsApp +966 54 724 5934, website `https://kinzhal.space/hanzi-path/`, support `https://kinzhal.space/hanzi-path/support/` and apps directory `https://kinzhal.space/apps/`. Native links are exact-allowlisted.
- **Device check:** user-started; checks saved-progress storage (write/read/delete), free space, installed Arabic and Mandarin voices (including Saudi and enhanced voices), Arabic word-timing highlighting (live test), Arabic letter joining/RTL with the bundled Naskh font, Chinese font availability, app sound, connection and website reachability (one anonymous HEAD request), offline policies, screen/text size and version. Each problem shows the exact iOS settings path to fix it. The optional report contains no personal data or study progress and is only sent if the person chooses email or share.
- **Website handoff:** `artifacts/hanzi-path/store/legal-host/hanzi-path/` holds `index.html`, `privacy/index.html` and `terms/index.html`, generated from the same text as the app. Compare with the existing site before any approved upload; preserve the publisher's apps and support pages. See the legal-host README.
- **Also added:** Arabic dictionary sort (lesson order, Arabic A–Z, Chinese pinyin) with exact matches ranked first; culture chapter filter (All / To read / Completed); icons on every Settings, Me and Help row.
- **Checks:** `pnpm --filter @workspace/hanzi-path run check:legal-center` (browser: both courses × EN/AR/ZH, RTL, 44 pt controls, no horizontal overflow, full reader, links, device check, sorting and filters); native fixtures in `check:store` cover the link allowlist and device check failure paths.
- **Not verified here:** signed-iPhone behaviour (voices, free space, native share/email), TestFlight, and the public website (still HTTP 404).

## App Store Connect record

| Field | Value |
|---|---|
| Seller / copyright owner | Kinzhal LTD Co. |
| Copyright | 2026 Kinzhal LTD Co. |
| iOS bundle ID | `app.replit.hanzipath` — confirmed by the publisher from App Store Connect; source and listing aligned during the approved ZIP merge. Existing `space.kinzhal.hanzipath.*` product identifiers are intentionally unchanged. |
| Source version / build | `1.0.0` / `1`; not a signed-build evidence record. Select a build number above the highest actual App Store Connect build before signing. |
| Categories | Education; Games (secondary if available with this record configuration) |
| Localizations | Store drafts: English (U.S.) and Arabic. App interfaces: English, Arabic RTL and Simplified Chinese. |
| Pricing for integrated release | HSK 1/core games free; optional monthly SAR 37.45 or yearly SAR 337.05 Pro for the same HSK 2–6/advanced grammar benefits. Actual localized Apple total and period are shown before checkout. Annual is charged in full each year, not monthly installments. No trial, paid coins or external checkout. Existing rewarded-only QA setup unchanged. |
| Publisher apps | https://kinzhal.space/apps/ |
| Support URL | https://kinzhal.space/hanzi-path/support/ |
| Marketing URL | https://kinzhal.space/hanzi-path/ |
| Support email | it@kinbss.org |
| Privacy Policy URL | https://kinzhal.space/hanzi-path/privacy/ |
| Terms of Use URL | https://kinzhal.space/hanzi-path/terms/ |
| iOS license | Apple standard EULA; the separate use terms specify the laws of the Kingdom of Saudi Arabia subject to mandatory rights |

Copy the names, subtitles, promotional text, descriptions, and keywords from [`store/listing.json`](artifacts/hanzi-path/store/listing.json). `npm run check:store` validates the field limits, including the 100-byte keyword limit in both languages.

## What is in the candidate

- Original attachments and imported source remain unchanged. Build adapters remove the old generated tutor/chat, answer-explanation and mock-interview functionality, including hidden routes, native request calls, entry points and unused styles. These features are removed, not simply hidden. The Expo app still packages guided vocabulary, grammar, character tracing, study tools, culture, mini-games, XP, streaks and earned rewards.
- `npm run check:store` now also enforces the no-AI feature guard. Normal vocabulary about artificial intelligence, game tutorials, computer opponents, pronunciation playback and scripted conversations are not generative features and remain intact. English/Arabic release notes were updated.
- The required HTML source is packaged under `artifacts/hanzi-path/source/`. The remote iOS export no longer depends on chat attachments. `pnpm --filter @workspace/hanzi-path run check:portable-source` checks generation without an `attached_assets` directory.
- The playable edition opens without registration. Home offers direct access to the next lesson, due vocabulary review, and handwriting practice, with real daily XP progress. The native layer provides device speech playback, haptics, a localized study-progress sheet and local persistence; the profile includes a confirmation to delete local data.
- Lesson completion and earned rewards are saved before the results appear. Results show first-try accuracy, stars, coins, XP, and the next lesson. Listening exercises offer a written alternative. Lantern Riddles shows a real personal best and an achievable replay target.
- The configured iOS build offers **Me → Account** for Sign in with Apple, Google sign-in, sign-out, and account deletion. These actions run outside the lesson experience. They do not upload or delete local lesson progress. See the [publisher sign-in setup](artifacts/hanzi-path/AUTH_SETUP.md).
- The managed candidate serves no ads. A separately built signed iOS QA adapter can test optional rewarded ads after mini-game wins using only the Google test unit. Do not advertise or enable live ads without the [AdMob consent, disclosure, and device checks](artifacts/hanzi-path/ADMOB_SETUP.md).
- The app shows the complete Privacy Policy and Terms in English, Arabic and Simplified Chinese without a network request (Me → Legal & support). `npm run check:store` generates matching standalone pages at `artifacts/hanzi-path/public/legal/` and `artifacts/hanzi-path/store/legal-host/hanzi-path/`. The publisher approved the new `/hanzi-path/` directory URLs. Compare public policies with these offline copies before any approved text replacement; preserve the existing apps directory and support page.
- The attachment's demo auth/billing handlers are not used. The wrapper uses the official RevenueCat SDK for StoreKit purchases, restoration and verified access. Cloud/team integration is staged and disabled pending separate provider deployment approval; local reminders are opt-in. Microphone recording, generative features, live ads and remote push are not enabled. **Do not replace a live edition** until accounts, stored progress, entitlements and service continuity are confirmed.

### Uploaded release boundary / حدود الإصدار المرفوع

The publisher subsequently approved **“Merge and preserve current settings.”**
The latest ZIP's course/UI asset is now the running app's build input: 5,196
vocabulary entries (201 added), with search, bookmarks, exercise options,
answer review and progress-code transfer. No generative implementations were
introduced. The original archives and all embedded course datasets remain intact.
`source/release-manifest.json` records the imported asset's provenance.

The existing Expo Router/native wrapper was retained, not replaced by the ZIP's
older auth, deletion, analytics and advertising handlers. The compact Profile menu,
current Apple/Google account sheet, privacy/legal handling, optional rewarded-only
QA adapter, and free offline HSK 1/core-game access are preserved. Browser and native
save keys are unchanged. Returning learners keep the exact original word IDs in
each completed lesson, despite 511 HSK reclassifications. A pre-merge progress
backup is retained; confirmed full local-data deletion clears it as well.
Progress-code import and full/partial resets wait for storage acknowledgement
before reporting success. If Clipboard API access is denied, export shows a
selectable code instead of a disappearing toast. Help and FAQ describe free HSK 1,
monthly/yearly Pro and manual progress transfer. Fake restore success and automatic
cloud-sync claims are not exposed.

The existing RevenueCat project `projed43ef3e` and Apple app were reused rather
than duplicated. A read-only audit on 29 November confirmed bundle
`app.replit.hanzipath`, current offering `hanzi_path_release`, `$rc_monthly` and
`$rc_annual` bound to their approved products, and the `pro` entitlement. The owner
subsequently authorized yearly SAR 337.05 alongside monthly SAR 37.45; that later
approval supersedes the original monthly-only task scope. Historical sale/coin
records were not deleted, but are never sold by this checkout.

Home has compact Account and Pro cards in the first viewport. All upgrade prompts
open the same plan sheet. Checkout uses only the current offering's whitelisted
products and real Apple prices; mismatched Saudi totals/periods or unapproved
introductory offers block that plan. No account is required to purchase or restore.
Loading or an unavailable catalogue does not grant paid content. Active access is
derived from RevenueCat CustomerInfo (including its supported native cache) or a
server-verified organisation seat, never a local saved Pro flag. Transient failures
do not revoke already-verified access; SDK-confirmed inactivity does.
Pending approval grants nothing and prevents another purchase from that open
sheet. SDK approval updates access; cancellation and failure do not award access.
Restore, Apple subscription management and bilingual renewal disclosures remain
available. Deleting an app account does not cancel Apple subscriptions; the native
Account sheet includes a separate Apple subscription-management link.

No cloud function, provider credential, production service, native build or
published application was changed. Verify Firebase/Google's remote iOS bindings
against `app.replit.hanzipath` before the next signed build.

دُمجت تحديثات محتوى وواجهة ZIP في التطبيق الحالي بعد موافقة الناشر، مع إضافة
201 مدخل مفردات والحفاظ على مسار الدروس والتقدم المحفوظ والقائمة المدمجة.
حُوفظ على تسجيل Apple وGoogle وإعدادات RevenueCat وخيار الإعلانات الاختيارية
بمكافأة فقط. أُضيفت الخطة السنوية بسعر 337.05 ر.س بعد موافقة الناشر، إلى جانب
الشهرية 37.45 ر.س، بالمزايا نفسها. لا إعلانات بينية أو ميزات توليدية. لا تُفتح
الدروس المدفوعة بسبب تعذّر المتجر أو انتظار الموافقة. لم تُنشر نسخة جديدة؛
لا يزال فحص المشتريات الفعلية والنسخة الموقّعة مطلوبًا.

## Compliance and review checks

| Guideline / topic | Preparation and remaining verification |
|---|---|
| 2.1 App Completeness | No demo logins or fake purchase/ads. An enabled sign-in build needs live Apple and Google providers and completed account and deletion tests. TestFlight must also confirm clean install, restart, airplane mode, the learning and game loops, EN/AR, playback, reset, and legal/support links. |
| 2.3 Accurate Metadata | Listings describe only features available in the offline candidate. Use no claim of HSK accreditation or guaranteed learning outcomes. |
| 2.5.2 Executable code | The imported programming lessons include an educational JavaScript editor. It runs local editable exercises in a worker, with a time limit, no network and no native bridge. Explain this to App Review and validate it on iOS. If it cannot meet Apple’s education exception, gate it off before submission. |
| 3.1.1 / 3.1.2 In-App Purchase | Official RevenueCat/StoreKit monthly and yearly Pro; localized total/period, explicit plan choice, renewal/cancellation terms, restore/manage, privacy/terms links and verified access. Saudi price mismatches block checkout. Browser/Expo Go cannot purchase or simulate an entitlement. Real sandbox receipts, both Saudi prices, renewal, pending approval, refund/expiry and offline/account continuity remain signed-device gates. |
| 4.2 Minimum Functionality | Offline practice, native progress and system speech, haptics, and sharing provide app-specific functionality. The curriculum still renders in a WKWebView; the final decision is Apple's. Reviewers should be able to try the app offline and see native features in the review notes. |
| 4.8 Login Services / 5.1.1(v) | The enabled iOS flow offers Apple alongside Google, with in-app account deletion, fresh authentication and Apple token revocation. Verify the existing Firebase project also clears any data it associates with deleted users. Local data deletion remains a separate choice. |
| 5.1 Privacy / ATT | No live advertising or tracking. Expo config generates `PrivacyInfo.xcprivacy`; confirm the final archive and dependency manifests/report. Declare applicable linked identifiers, name/email and purchase history for app functionality. If cloud/team features are activated, include uploaded gameplay/study content. Do not claim “Data Not Collected.” Confirm Firebase/RevenueCat processing and retention before publishing the policy. |
| Age rating | Complete the current questionnaire; disclose the actual content and features rather than assigning a rating manually. Check Chinese chess/combat depictions, culture content, chance-based free rewards, sharing and the local editor against the current questions; do not select Made for Kids by default. |
| Rights, classification and export | Verify rights/attribution for the uploaded word list, dictionary, illustrations, photos, sound and fonts; check the HSK and CC-CEDICT notices and Hanzi Writer/stroke data licenses. Verify the final export-compliance answers and any territory-specific requirements with the publisher, including Saudi distribution. |

## Screenshot and marketing files

Arabic-path artwork update: retained all 16 supplied Arabic course illustrations
and applied eight matching publisher-exported SVG symbols to Arabic-path
controls (grammar, review, profile, settings, audio, completion, locks and stars).
Assets remain offline; no permissions, tracking, products, prices, learning
outcomes or course IDs were changed. Chinese imagery is not presented as Arabic
lesson content. Native signed-device and artwork-rights checks remain required.

The attached **Search Results** images are 1320 × 2868 Apple-sized capture drafts of real app screens, captured in the browser from the offline candidate. Capture or verify against the signed iOS build before uploading to App Store Connect. Put the clearest learning screenshot first, then mini-games and writing. Provide matching Arabic screenshots for the Arabic listing.

The attached **Header** is optional marketing artwork, not a standard App Store Connect screenshot slot. Do not upload it as proof of in-app functionality. Ordinary search results use the app icon and listing screenshots; Apple does not require a separate search-results photo upload.

**Canva kit (2 December 2026).** The Canva connection could not be used (Canva returned "The client ID is invalid" during sign-in), so the captioned screenshots and header were also exported as editable files for manual import into Canva: `Hanzi-Path-Screenshots-en-US.pptx`, `Hanzi-Path-Screenshots-ar-SA.pptx` and `Hanzi-Path-Header.pptx` (plus PDF and 1320 × 2868 / 1920 × 1080 JPEG previews). Text boxes stay editable; backgrounds and phone screens are separate image layers. Use the PowerPoint files for Arabic, because Arabic text in a PDF may not import as editable text. Order: learning, games, writing, privacy. The same rules apply: replace the phone screens with signed-build captures before upload and keep captions limited to features the app has.

## Reviewer notes — draft

For the final ad-free build with sign-in enabled. Verify all routes and links on the signed candidate before copying:

> No account is required for free study, purchase or restore. Choose English, Arabic or Simplified Chinese and start the first HSK 1 lesson. Review a vocabulary card, play its Chinese example at normal or slow speed (or use the written alternative), and answer the questions. Results show stars, coins, XP and the next lesson. Home has adjacent Account and Pro cards. Pro opens monthly/yearly selection with the full localized price and period; HSK 2–6 lessons and advanced grammar require verified Pro access. HSK 1 and core games remain free. Restore and Apple subscription management are in the same sheet, along with Privacy and Terms. No live ads, trial or paid coins are sold. Account offers Apple/Google sign-in and reauthenticated account deletion; deleting the app account does not cancel an Apple subscription. Local progress deletion is a separate action. Cloud/team operations are disabled pending deployment and are not required to review this build. Core free study works offline; speech uses installed device voices.
>
> Public Privacy Policy: https://kinzhal.space/hanzi-path/privacy/ · Terms of Use: https://kinzhal.space/hanzi-path/terms/ · Support: https://kinzhal.space/hanzi-path/support/

## Before submission

1. The publisher confirmed this is a **first release** and App Store Connect uses `app.replit.hanzipath`. Retain that exact bundle ID, not the historical `space.kinzhal.hanzipath` source identifier. Product identifiers remain `space.kinzhal.hanzipath.*`. Verify Kinzhal LTD Co., agreements and monitored support/review contact details.
2. Approve the Arabic and English legal text against the existing Firebase data practices. Publish the two files at the configured paths and run `npm run check:store:live`. If the owner approves different URLs, update the listing, the in-app links, and reviewer notes together before signing the candidate.
3. Use the iOS pipeline to build and sign under the publisher account. Apple’s published upload requirements include Xcode 26 or later and the iOS 26 SDK or later; recheck at the actual upload date. Confirm distribution tools, dependencies, privacy report and build number in the generated archive.
4. Configure and verify both sign-in methods and associated account cleanup per `AUTH_SETUP.md` for the account-enabled release. Complete a TestFlight pass on a small iPhone and a recent iPhone, including first launch and offline restart; voice availability; light/dark themes; key screens with VoiceOver, larger text and Arabic RTL; preservation and deletion of local saves; game/lesson completion; certificate sharing; legal links; and the local code runner.
5. Capture the final iOS screenshots, complete the privacy and age-rating forms, export compliance, content-rights and review contact fields, set regions and release timing, and submit only when the corresponding checks pass.

A different bundle ID is a separate iOS app. A signed install under the old ID will not automatically receive this build as an update or share its on-device data.

## Arabic expansion — Phase 1 checkpoint

The separate Arabic account/access/billing foundation is implemented in source;
the full A1–B1/culture/games expansion is not complete. See
`artifacts/hanzi-path/store/ARABIC_EXPANSION_PHASES.md` for scope, evidence,
remaining phases and activation gates.

The owner approved separate Arabic totals of SAR 37.45 monthly / SAR 337.05
yearly, without a promotional-price claim. Existing Chinese Pro subscribers keep
Arabic access while their verified subscription remains active. Chinese prices
and products are unchanged. Live Arabic checkout remains disabled pending store
setup, a verified legacy-cohort cutoff, content approval and signed-device checks.
Do not sell unfinished benefits or treat fixtures as live IAP/OAuth verification.

### Arabic visual reference correction

The current Arabic screens now follow the uploaded preview's compact header,
red hero, lesson-card path, supplied icons and parchment teaching cards.
The five reference tabs are Learn, Dictionary, Culture, Games and Me, with gold
selected states and correct selection on child pages. Source culture samples,
dictionary search, six offline games, daily cards, vowel marks, dialogue playback,
unscored speaking and short placement practice are connected. Completed activity
rewards use acknowledged, course-isolated saves without replay farming.
No microphone permission, new SDK, new tracking or new IAP product was added.
Follow-up game checks completed all six offline loops and checked losing/repeated
rounds, restart controls, instant race feedback, legal-move hints and save-failure
recovery. Arabic content density was reduced without changing the Chinese path
or subscription access. These fixtures do not replace signed-iPhone checks.
See `artifacts/hanzi-path/store/ARABIC_REFERENCE_ALIGNMENT.md` for coverage and
explicit differences. This visual change does not complete the A1–B1 expansion,
activate Arabic checkout, authorize publishing or replace signed-device and
human content review.

Official references: [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) · [SDK and submission requirements](https://developer.apple.com/news/upcoming-requirements/) · [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) · [App privacy](https://developer.apple.com/app-store/app-privacy-details/) · [Account deletion](https://developer.apple.com/support/offering-account-deletion-in-your-app/) · [Expo Launch iOS process](https://docs.replit.com/build/mobile-upload-ios).

### Arabic illustrated culture and wisdom enrichment

**Compact learning screens and local certificates:** Arabic unit rows now expose
existing examples/root/plural coverage and word metadata without the nested
unit-tile framing. The dictionary retains every entry, paged 24 at a time with
search/filter reset and keyboard focus recovery. Culture, games and account
screens use compact cards and grouped actions; all five tabs remain.

Arabic Certificates is now a working in-app feature. Five achievement
milestones are derived only from known saved outcomes: first core unit, five
core units, alphabet practice, ten culture comprehension completions, and all
core units. Issuance uses acknowledged storage, retries the same draft, does
not grant XP/coins and cannot be unlocked by a certificate ID or XP alone.
Issued IDs/date metadata live inside the existing Arabic progress collections;
learner-entered names remain in the preview and exported image, not cloud
quest metadata. The 1600×1131 Arabic-first PNG uses the bundled OFL Arabic font,
platform Chinese fonts, an issue date and a clearly labelled **local reference**.
It carries an explicit non-accreditation notice—no CEFR award, official
signature or online verification is implied. Locked milestones have a
watermarked, non-exportable design preview. Browser download/Web Share and
the existing native PNG share boundary support export without new permissions,
SDKs or network services. Verify shaping, names and Save Image/share behavior
on the signed iPhone build before release. Chinese course certificates and
subscription rules are unchanged.

**Debugging audit:** see `artifacts/hanzi-path/store/DEBUG_AUDIT.md`.
Fixed hidden-answer listening cancellation, stale playback/unavailable notices,
deferred browser voice loading and native stop rejection/acknowledgement
handling. These are source and fixture-verified fixes; they do not certify a
physical iPhone release or identify the historic crash's underlying exception.
Course progress, independent subscriptions and the Arabic checkout hold remain
unchanged.

**Bilingual listening and follow-along:** culture learning text, recipes,
glossaries and comprehension questions now show Arabic and Simplified Chinese
together, regardless of the interface language. Arabic and Mandarin each have
normal/slow device-speech controls. English remains an interface option and its
stored translations are retained for compatibility. Arabic word highlighting
uses actual browser/Expo speech-boundary UTF-16 offsets, including vowel marks,
with stop/completion/navigation cleanup and stale-utterance protection. No
microphone or remote audio service is used. A voice that supplies no word timing
cannot provide synchronized highlighting; the app explains this limitation
instead of inventing timing. Test real Arabic/Mandarin installed voices and
boundary events on the signed iOS build; native bridge changes require a new
build before existing TestFlight installations gain follow-along support.

**Current culture completion update:** the catalogue now contains **177 unique
readings across nine categories**, superseding the initial supplement count
described below. All 70 previously unfinished culture-outline topics have
introductory readings. Includes 60 explained proverbs, 11 household recipes
with measured ingredients/methods/safety notes, seven occasion readings and
15 linked timeline readings. Topic groups cover all 13 Saudi provinces and
all eight heritage topics in the uploaded outline. See
`artifacts/hanzi-path/store/ARABIC_CONTENT_COVERAGE.md` for exact totals and
shared article identities.

Every reading has Arabic text, English/Chinese translations, device-speech
controls, a glossary and a translated comprehension check. Culture navigation
adds full-text search, eight-item pages, subgroup filters and deduplicated
library progress. The seven earlier article identities and indexed glossary
entries are retained, so acknowledged rewards and saved words remain compatible.
Imported course/reference data, separate subscription gates and the current
Arabic checkout hold remain unchanged. No new data collection, permissions,
SDKs, tracking or purchases were introduced.

The new prose is simplified educational material, not complete classical books
or completed A2/B1 courses. Folklore, literary figures and history are labelled;
recipe variants and estimated lunar dates have explicit context. Before release,
obtain qualified Arabic/Chinese language and cultural review, assess the current
age-rating questionnaire for non-graphic references to conflict/grief, and
verify VoiceOver, text sizes, voice availability and save/reward behaviour on
the signed iOS candidate. Automated checks do not establish Apple approval.
The existing legal-hosting, provider and TestFlight release gates still apply.

Added eight original fictional wisdom readings, four sourced factual culture
readings and three supplementary vocabulary lessons (30 practice records).
New Arabic texts include device-voice playback at normal/slow rates,
English/Chinese translations, glossaries and working comprehension/practice
rewards using the existing acknowledgement/replay-protection flow. Interfaces
continue to support English, Arabic RTL and Simplified Chinese.

Four optimized photographs are bundled offline (298,982 bytes total), with
localized captions, photographer credits, source/licence buttons and change
notices. Full rights details are in
`artifacts/hanzi-path/assets/arabic-photos/CREDITS.md`. The palm photograph and
its resized/compressed derivative retain CC BY-SA 4.0; the other three images
are CC0. Photo licences do not change the licence of separate app code/prose.
No remote-image request, tracking, new SDK, permission, paid coin item or
gambling mechanism was added.

Fables are explicitly marked as original fiction, not historical events,
hadith, folklore or quotations from named sages. Photos are thematic, not
evidence of fictional events. The UAE furniture photo is not labelled Saudi;
the Diriyah photo is labelled reconstructed. Factual readings link UNESCO
references, acknowledge variation and avoid claiming a universal Arab custom.

The uploaded reference remains intact. Chinese lessons, billing, games, saved
IDs and Arabic core curriculum are preserved. Added A2 practice retains the
existing verified Arabic subscription gate; this is **not** a free-unlock change
or evidence of complete A2/B1 coverage. Arabic checkout's existing release hold
is unchanged. Store release notes were updated in English and Arabic.

**Before submission:** obtain qualified native Arabic and Chinese language/
cultural review of the new prose and quizzes, retain image-rights evidence,
verify actual voice availability, offline photos, RTL/VoiceOver/larger text and
progress persistence on the signed iOS build, refresh real-device screenshots,
and finish the existing provider/privacy/legal checklist. Browser/source checks
do not constitute native certification or Apple approval. No build, store
submission, provider activation or publishing was authorized by this content
update.
