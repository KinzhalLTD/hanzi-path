# Hanzi Path iOS release evidence

## 29 November 2026 — bounded deep review of the TestFlight startup abort

The supplied iPhone report identifies version 1.0.0 build 4 and an approximately
0.46-second startup SIGABRT on `com.meta.react.turbomodulemanager.queue`, through
`ObjCTurboModule::performVoidMethodInvocation`. It includes neither the enriched
exception name/reason nor a JavaScript stack. This wrapper can also forward a
fatal JavaScript exception; it does not identify a provider or billing SDK as
the cause. Source inspection, not an invented symbolication, guided the review.

Found and fixed independently reproducible billing-controller defects:

1. SDK import/native event-listener setup occurred before the startup catch.
   Replaced eager runtime import with a guarded dynamic import after platform,
   Expo Go and public-key validation. Type-only imports remain erased.
2. The real SDK declares asynchronous `setLogLevel()`, while old controller code
   did not await it and old fixtures mocked it as a synchronous no-op.
   Awaited it so rejected setup stays in the initialization catch.
3. Added a native `isConfigured()` acknowledgement before setting the controller's
   configured flag; listener/setup failures also leave that flag false.

`check-billing-startup.cjs` executes the real transpiled controller with controlled
SDK failure injection. SDK-import failure escaped the old module's evaluation.
After repair, import rejection, logging rejection/delay, native configuration
false/rejection, listener failure, unsupported platforms, invalid/test keys and
concurrent startup are covered. No failure grants Pro or reads a customer's
entitlements before native/account readiness. This check runs inside check:store.

TypeScript and the full store checks passed, including the existing owner,
monthly/yearly, restore, cancellation/pending and save-preservation fixtures.
iOS and Android JavaScript exports passed. Package resolutions and native
capabilities are unchanged, so there was no install/audit cycle or speculative
SDK upgrade. The prior 19/20 Expo diagnostic result still has 12 version
recommendations, not established hard incompatibilities; no exclusions hide them.

**Not verified:** a signed build containing this repair, real native StoreKit
initialization, or elimination of the specific uploaded device crash.
JavaScript catches do not contain asynchronous Objective-C native exceptions.
No account, provider, purchase or local-study data was modified by diagnostics.

## 29 November 2026 — remove divergent client environment configuration

Captured iOS run `01a22761-4318-78b8-934d-89b08e8d0c21` failed at the
Google-client format check in prebuild. All four public client variable names
were exported by dotenv; later native, signing and submission stages were
skipped. Current saved values still match the validated plist and pass format
checks. The tool does not expose the remote values or archive, so the precise
snapshot/handoff cause is unknown.

The publisher's validated public iOS plist is now a mobile-project asset.
The existing plugin checks its bundle, Firebase fields, common project numbers
and reverse Google scheme, then sets `extra.hanziAuth` for Expo Constants.
Both native URL registration and runtime Firebase/Google configuration consume
this same source. Client environment variables cannot silently select a different
runtime identity. The auth enable flag, Expo Go restrictions, provider flow,
nonces/PKCE, account names/persistence, deletion safeguards and billing remain.

The official `@expo/plist 0.10.2` parser was verified in npm (MIT, Expo repository)
and exactly pinned as a build dependency; its existing transitive version and
unrelated resolutions were retained. Clean frozen install and TypeScript passed.
Auth tests exercised the actual Expo public configuration plus fixtures covering
invalid legacy client variables, matching runtime initialization, existing deep
links/extra metadata, disabled auth, malformed/private configurations and
bundle/project/scheme rejection. Store checks passed. iOS and Android JavaScript
exports passed with deliberately invalid legacy client variables. Dependency
audits found zero high/critical and the unchanged moderate minimatch advisory.
After restart, the real iOS preview manifest returned a launch asset and the
correct bundle, Google client and Firebase fields through Expo metadata.
The browser preview also loaded its three-language onboarding without errors.
This manifest/browser check does not exercise native provider dialogs.
The prior Expo Doctor patch/minor recommendations remain, not hidden or repaired
by this change.

Canonical package/auth inputs were restore-verified outside publishing payloads.
The new source must be republished before a fresh Expo Launch iOS run.
**Native prebuild/compilation, signed provider login, real receipts and submission
after this source repair: NOT RUN.** No local native project was generated.

## 29 November 2026 — matching Firebase iOS configuration applied

The publisher supplied the Firebase mobile-client plist for
`app.replit.hanzipath`. It was parsed without logging key values. Its bundle
matches the native app, its project is unchanged, its iOS app ID is distinct
from the legacy registration, and the Google client/project-number/reverse
scheme checks pass. No private provider credential was requested or processed.

Applied the public Google client ID, Firebase app ID and Firebase client API key
directly to shared app settings. Public setting readback and the workspace
process both match the supplied file; the existing project ID and enabled auth
flag were preserved. The actual Google Info.plist plugin passes with the saved
settings and adds the matching redirect scheme without duplication.

Fresh iOS JavaScript export passed with the applied configuration. A binary
content check confirmed all four current client values are present in the
generated iOS bundle, without printing them. The mobile workflow restarted
successfully and served its preview bundles without startup errors.

This supersedes the unresolved Firebase alignment noted below and the invalid
manual configuration entries. No account migration, Firebase project change,
App Store bundle change or RevenueCat product change was performed.
**Native provider login, signed rebuild and store submission remain NOT RUN.**
Refresh the published checkpoint before starting a fresh Expo Launch iOS run.

## 29 November 2026 — RevenueCat CocoaPods repair

Latest captured iOS workflow `01a22743-8a04-719b-954d-9a3bfbbd4adb`
reached iOS dependency installation, then failed because SDK 12.0.0 requested
`PurchasesHybridCommon (= 21.0.0)`. Xcode build, signing/export and submission
were skipped. This supersedes the earlier prebuild configuration failure below.

RevenueCat's official migration guidance says to keep Expo on CocoaPods rather
than its experimental SPM path. The official npm package is now exactly pinned
to `react-native-purchases 11.1.0`; only that package and its two matching
`20.15.0` JavaScript dependencies changed in the lockfile. Published official
CocoaPods Specs were inspected for `PurchasesHybridCommon 20.15.0` and its exact
`RevenueCat 5.103.2` dependency. This verifies publication, not a completed
remote CocoaPods installation. No podspec was patched and no native project
or dependency-source override was created.

Verification:
- Regression check reproduced the incompatible 12.0.0 pin before repair, and
  passed afterward as part of `npm run check:store`.
- Clean forced/frozen pnpm installation passed. An initial offline install
  needed uncached official packages; normal online installation completed.
- App TypeScript and existing monthly/yearly, restore, pending/cancelled purchase,
  entitlement-source and owner-isolation fixtures passed.
- iOS and Android JavaScript exports passed; generated outputs stay excluded.
- pnpm audit and Security Center dependency audit: zero high/critical; the same
  pre-existing moderate `minimatch` advisory remains in Expo fingerprint tooling.
- Expo Doctor: 19/20; remaining check recommends newer SDK 58 minor/patch
  releases. Unrelated versions and validation exclusions were not changed.
- Canonical package inputs were backed up outside the publishing payload;
  byte-for-byte restore verification passed.

Bundle `app.replit.hanzipath`, current auth settings, RevenueCat project,
products, approved prices, entitlement policy and saved progress were preserved.
At that checkpoint, the Firebase registration mismatch was not confirmed
resolved; the later client-configuration verification above supersedes it.
**New remote native build, signed purchase receipts and provider sign-in:
NOT RUN.** After provider alignment, refresh the published checkpoint before
starting a new Expo Launch iOS attempt. Existing store release gates still apply.

## 29 November 2026 — Expo Launch configuration repair

Earlier captured iOS workflow `01a22496-e5e7-7343-af8c-d492ba5d2bb4` failed in
prebuild at `auth/withGoogleRedirect.cjs`, before Xcode compilation, signing or
App Store submission. It reported an unavailable/invalid
`EXPO_PUBLIC_HANZI_GOOGLE_IOS_CLIENT_ID`.

The publisher supplied all four Firebase/Google client settings as shared public
app variables. The exact failing Info.plist plugin now passes when evaluated
with those settings. Google client format, Firebase project/app/client-key
formats and matching OAuth/Firebase project numbers also pass. No values were
logged. Existing Firebase accounts, bundle ID, auth guard and native features
were not replaced or disabled.

The published source/settings checkpoint must be refreshed before a fresh
Expo Launch iOS attempt. **Remote rebuild and signed-device sign-in: NOT RUN.**
This repairs the observed configuration prerequisite, not proof of Apple
approval, provider-console bindings or a successful native archive.

## 29 November 2026 — paid Pro on Home

**Source feature implemented; release remains blocked.** Later publisher approval
of yearly SAR 337.05 supersedes the original monthly-only task. Monthly remains
SAR 37.45; both unlock the same HSK 2–6 lessons and advanced grammar. HSK 1 and
core games remain free. No new product, provider setting, build or purchase was
created by this verification.

Read-only `auditHanziPro.ts` confirmed the existing RevenueCat project
`projed43ef3e`, Apple app bundle `app.replit.hanzipath`, current offering
`hanzi_path_release`, approved `$rc_monthly` / `$rc_annual` bindings and `pro`
entitlement. Legacy coin/sale records remain untouched and are not offered by
checkout. This does **not** prove Apple product approval or Saudi storefront pricing.

Local evidence: TypeScript and `check:store` passed. The single coherent EN/AR
Chromium bridge-flow pass covered Home card visibility, shared monthly/yearly
checkout, rapid-tap suppression, cancellation, pending approval with no unlock,
success/restore, explicit SKU selection, unavailable-store access rejection,
cached active access, unchanged XP/coin economics and responsive layouts.
Home Continue and results/next/retry share a route-entry guard, not just map
button checks, so alternate lesson entry points cannot bypass paid access.
These are owned fixture responses, not StoreKit receipts. Native unit fixtures
also covered account-switch failure/retry, offline restart as the SDK's existing
owner, transient network/catalogue failure, SDK-confirmed expiry, and explicit
rejection of RevenueCat Test Store/unknown-store entitlement sources.

The public Privacy and Terms URLs were rechecked: **both HTTP 404**. Publish the
prepared pages through the existing approved Git/Netlify process before submission.
The signed version/build, iOS/device, storefront, receipt outcomes and archive
privacy report remain **NOT RUN / NOT AVAILABLE**, not inferred from source.

| Required signed-device evidence | Expected outcome | Actual result |
|---|---|---|
| Guest monthly and yearly purchase, Saudi storefront | Exact approved total/period, Apple sheet, only verified entitlement unlocks content; no app account required | NOT RUN |
| Cancel, pending approval, later approval | No grant on cancel/pending; no repeat checkout in the pending sheet; SDK-confirmed approval updates access | NOT RUN |
| Restore active/no-entitlement, reinstall | Correct Apple purchaser restored; no false success; local study meaning preserved where data exists | NOT RUN |
| Renewal, expiry and refund | SDK updates paid access correctly without changing XP, coins, bookmarks or results | NOT RUN |
| Offline reopen, account switch, sign-out/re-entry | SDK-supported cache belongs to the resolved owner; unavailable catalogue never grants access | NOT RUN |
| Delete app account / manage subscriptions | Reauthentication and cleanup; independent Apple subscription warning and management link | NOT RUN |
| Exact archive and App Privacy | Record signed version/build, revision, iOS/device/locale; inspect SDK manifests, required reasons, identifiers and purchase history | NOT RUN |

No build, Apple submission, legal-host deployment or live charge was attempted.

### Release gate summary — NO-GO for submission

| Gate | Result |
|---|---|
| Secrets and logging | PASS for these changes: no credential values, customer records or receipts logged |
| Owner isolation | PASS in local fixtures; live-provider/signed-device confirmation pending |
| Sensitive data and disclosures | BLOCKED: public legal pages and compiled SDK privacy report still need verification |
| Dependencies | Unchanged; prior audit recorded no high/critical advisories and one existing moderate Expo-tooling advisory |
| Main flows | PASS in EN/AR browser bridge fixtures and native unit fixtures; real StoreKit behavior NOT RUN |
| Production data | No database migration or provider write; cloud/team activation remains off |
| Revertibility | PASS: source changes only; no destructive data changes or remote catalogue edits |
| Store distribution | BLOCKED: publish the legal pages and verify the exact signed iPhone candidate before submission |

## 29 November 2026 — native source integration

The compatible native features are now wired into the running project; see
[implementation and activation checklist](NATIVE_INTEGRATION.md). This supersedes
earlier source-only integration statements, not the release-blocked decision.

Passed: `check:store` (including service/org fixtures), TypeScript, direct Node
Expo configuration, iOS JavaScript export, source portability, EN/AR study and
transfer browser regressions, and the native-interface bridge fixtures. The
managed preview was restarted and visually inspected without a runtime error.
No live Firebase account/transaction or signed device was used by those fixtures.

Both public legal URLs were rechecked and still return **HTTP 404**.
Firebase services remain staged and cloud/team activation stays off. Actual
StoreKit receipts, shared-account cleanup, notification delivery, widget signing/
layout and the compiled privacy manifest remain native/server release gates.

**Decision: blocked.** Workspace: Expo/React Native with a bundled WKWebView course. Configured identity: `app.replit.hanzipath`; configured version `1.0.0` / build `1`. The owner confirmed this App Store Connect bundle ID. These are source settings, not signed-build evidence. Do not substitute the browser preview, unsigned iOS source, Android, or Expo Go for TestFlight.

## Verified without publisher access

| Check | Evidence, 24 November 2026 (Riyadh) | Release decision |
|---|---|---|
| Public Privacy Policy and Terms URLs | Publisher selected `kinzhal.space` and confirmed Netlify with Git. Both prepared URLs, `https://kinzhal.space/hanzi-path/privacy.html` and `https://kinzhal.space/hanzi-path/terms.html`, returned HTTP 404 at the last check. Bilingual files and Netlify/Git publishing guidance are ready. | Blocked until text approval and publication. |
| Support and marketing | The configured WhatsApp link reached its public contact route with HTTP 200. Delivery and monitoring of WhatsApp and email were not tested. | Publisher to confirm the reviewer support channel. |
| Bundle ID and release identity | Source and listing agree on the publisher-confirmed `app.replit.hanzipath`. No Apple record, signing certificate, or existing TestFlight build was inspected during the merge. | Confirm the Apple team, existing TestFlight build number, Firebase iOS registration and Google client binding before signing; increment the next build number above the existing one. |
| Firebase | The publisher confirmed Apple and Google are enabled and supplied the four client settings. Local fixtures cover both provider branches, cancellation and deletion ordering. | Not verified: the exact account project/app binding on signed iOS, returning UID, Apple revocation and downstream account closure. |
| Store checks | `npm run check:store` validates local metadata, icon, privacy configuration, embedded legal text and packaged script syntax. `npm run check:store:live` checks anonymous public HTTPS and the exact bilingual content. | These do not validate disclosure, rights, signing or Apple approval. |
| Generated iOS project | An isolated unsigned Expo prebuild verified the configured identity and version/build, Sign in with Apple entitlement, Google return scheme with fixture-only configuration, privacy manifest and absence of an AdMob identifier. | Real signing, provider configuration and the merged SDK privacy report still require the archive. |
| Ads | The managed candidate does not request ads. Optional ad fixtures test single payout, skipping, no-fill and late callbacks. | Keep production ads inactive; separately label any signed test-inventory build. |
| iOS toolchain | [Apple’s published requirement](https://developer.apple.com/news/upcoming-requirements/): Xcode 26+ and iOS 26 SDK+ for uploads since April 28, 2026. | Check the archive SDK and signing; workspace tests do not prove them. |

## Publisher confirmations before creating the test build

- Publish the approved English and Arabic policy on the publisher-selected `kinzhal.space` host. Confirm the matching Apple team, new App Store Connect record, and the existing Firebase account project. Record only non-secret confirmations, not API keys, tokens, signing files or user records.
- The publisher confirmed a first release, so upgrading a previously released Hanzi Path binary is not applicable. Still use the existing Firebase project, preserve any pre-release test users and verify returning-account access and local progress.
- In the existing Firebase project, inventory UID-owned data and flows that retain account data. Confirm a documented cleanup process and retention policy. Test only disposable accounts; do not remove real users or install a broad cleanup trigger. Do not retry deletion against a different account if Apple reauthentication fails.
- Build the **ad-free iOS candidate** with sign-in explicitly enabled for the already confirmed client settings, following [`AUTH_SETUP.md`](../AUTH_SETUP.md). Choose the matching Apple team and app record; use an unused build number if App Store Connect already has build `1`. For a Replit build, follow [upload to App Store Connect](https://docs.replit.com/build/mobile-upload-ios); use the publisher's authenticated UI. The publisher controls upload to TestFlight, not public release.
- In [App Store Connect → TestFlight → Internal Testing](https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-internal-testers/), add the processed build to a small internal group. Inspect the signed archive’s bundle ID, Apple capability, Google return scheme, toolchain, privacy report (including dependency manifests), app version/build, and absence of the optional ad SDK. Do not attach logs containing account identifiers, tokens, Apple team secrets or OAuth credentials.

## Record every result against the signed candidate

Record version, TestFlight build number, git revision, iOS version and device model, locale, result, date and private evidence location. Use one small iPhone and one current model. Check both locales; screenshots must come from this exact signed version.

| Test case | What must happen | Signed evidence |
|---|---|---|
| Clean install and guest use | Language chooser, beginner lesson, first-try feedback, reward screen, next lesson, game and replay work without signing in. Home Account/Pro cards and optional purchase/restore are discoverable; no forced ad or subscription. | Not run |
| Save, restart, offline and reset | Force-close at the completion screen. Reopen offline and confirm the lesson and rewards survived together. Replay as intended; then reset only the disposable install via Me. Check the reset confirmation, empty-state recovery and no network dependency. | Not run |
| Voice, VoiceOver, text size, Arabic | Check native speech with an installed Mandarin voice and the written fallback without one. Check VoiceOver focus and announcements, large text, reduced motion, touch targets and Arabic RTL on both devices. | Not run |
| Sign in, restore and sign out | Apple and Google both work. Include a returning test Apple relay account if applicable, without expecting an email-sharing prompt when the candidate requests no profile fields. Cancel each provider once; test offline error and return after restart. Sign out; sign back in to the same test account. Verify progress is still local. | Not run |
| In-app account deletion | For each disposable provider account, require fresh matching credentials. Confirm Apple token revocation where linked, Firebase Auth removal, and cleanup of any verified UID-owned records. Confirm errors don’t falsely report deletion and local study stays intact. | Not run |
| Prior released binary continuity | Publisher explicitly confirmed this is the first release. Returning Firebase test-account and local progress checks remain required above. | Not applicable: first release confirmed |
| Privacy, terms and support | From Me, read both languages. Verify approved live policy/terms over anonymous HTTPS and contact route. Compare the signed build’s network use and dependency privacy report against disclosures. | Not run |
| Screenshots | Capture real learning, game and writing screens in English and Arabic on the signed candidate. Avoid exposing names, messages, personal progress from real users or debug UI. Keep original dimensions accepted by App Store Connect. | Browser drafts only |
| Rewarded-ad QA, only if a separate build is available | Use Google test inventory. Consent/privacy choices, successful earn, skip/no-fill/offline, no duplicate, and no loss of base reward. Do not turn on live ads. | Signed QA adapter not available here |

## App Store Connect review fields

- **App Privacy:** For the signed sign-in/purchase build, review linked **Name**, **Email Address**, **User ID** and **Purchase History** for **App Functionality**, as applicable to the enabled providers. No tracking is expected in the managed ad-free binary. Do not select “Data Not Collected.” Study data is not uploaded automatically; if staged cloud/team services are separately activated, declare the uploaded gameplay/study content too. Validate collection, service logging, retention, transfers, required-reason APIs and downstream deletion against the actual Firebase/RevenueCat configuration and compiled SDK report.
- **Age rating:** Use the current questionnaire on the actual build. Review any depicted conflict in mini-games, the local code editor, outbound links and optional certificate sharing, and free variable rewards. Do not automatically select Kids Category or infer the resulting rating.
- **Rights and export compliance:** The uploaded attachment contains word-list/CC-CEDICT notices and Hanzi Writer/Arphic references; these do not establish redistribution rights for the entire work. Check the uploaded text and illustrations, fonts, audio, icon and screenshots, and supply required attribution before certifying content rights. Confirm the signed binary’s encryption/export answer and territorial requirements, including Saudi Arabia.
- **App Review:** Use the exact build and reviewer notes in `APP_STORE_SUBMISSION.md`. Attach English/Arabic screenshots matching that build. Explain how guest mode, local data reset and in-app account deletion differ. Include a monitored reviewer contact and any disposable review access that Apple requires via App Store Connect, not chat. Explain that the optional educational editor runs only visible, editable exercises locally with a worker timeout, no network or native bridge; verify it on signed iOS and evaluate [Guideline 2.5.2](https://developer.apple.com/app-store/review/guidelines/) before submission.

Do not mark this candidate cleared for submission until every required row has evidence or a documented reason it does not apply.
