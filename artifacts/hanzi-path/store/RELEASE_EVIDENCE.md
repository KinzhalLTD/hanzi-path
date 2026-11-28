# Hanzi Path iOS release evidence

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
| Clean install and guest use | Language chooser, beginner lesson, first-try feedback, reward screen, next lesson, game and replay work without signing in. No ad offer or buy flow. | Not run |
| Save, restart, offline and reset | Force-close at the completion screen. Reopen offline and confirm the lesson and rewards survived together. Replay as intended; then reset only the disposable install via Me. Check the reset confirmation, empty-state recovery and no network dependency. | Not run |
| Voice, VoiceOver, text size, Arabic | Check native speech with an installed Mandarin voice and the written fallback without one. Check VoiceOver focus and announcements, large text, reduced motion, touch targets and Arabic RTL on both devices. | Not run |
| Sign in, restore and sign out | Apple and Google both work. Include a returning test Apple relay account if applicable, without expecting an email-sharing prompt when the candidate requests no profile fields. Cancel each provider once; test offline error and return after restart. Sign out; sign back in to the same test account. Verify progress is still local. | Not run |
| In-app account deletion | For each disposable provider account, require fresh matching credentials. Confirm Apple token revocation where linked, Firebase Auth removal, and cleanup of any verified UID-owned records. Confirm errors don’t falsely report deletion and local study stays intact. | Not run |
| Prior released binary continuity | Publisher explicitly confirmed this is the first release. Returning Firebase test-account and local progress checks remain required above. | Not applicable: first release confirmed |
| Privacy, terms and support | From Me, read both languages. Verify approved live policy/terms over anonymous HTTPS and contact route. Compare the signed build’s network use and dependency privacy report against disclosures. | Not run |
| Screenshots | Capture real learning, game and writing screens in English and Arabic on the signed candidate. Avoid exposing names, messages, personal progress from real users or debug UI. Keep original dimensions accepted by App Store Connect. | Browser drafts only |
| Rewarded-ad QA, only if a separate build is available | Use Google test inventory. Consent/privacy choices, successful earn, skip/no-fill/offline, no duplicate, and no loss of base reward. Do not turn on live ads. | Signed QA adapter not available here |

## App Store Connect review fields

- **App Privacy:** For the expected signed sign-in build, start with linked **Name**, **Email Address**, and **User ID** for **App Functionality**, as appropriate when supplied by the chosen provider. No tracking is expected in the managed ad-free binary. Do not select “Data Not Collected” for a sign-in build. Validate collection, service logging, retention, transfers, required-reason APIs and downstream deletion against the actual Firebase project and SDK report before submitting. Local study data is not uploaded by this app.
- **Age rating:** Use the current questionnaire on the actual build. Review any depicted conflict in mini-games, the local code editor, outbound links and optional certificate sharing, and free variable rewards. Do not automatically select Kids Category or infer the resulting rating.
- **Rights and export compliance:** The uploaded attachment contains word-list/CC-CEDICT notices and Hanzi Writer/Arphic references; these do not establish redistribution rights for the entire work. Check the uploaded text and illustrations, fonts, audio, icon and screenshots, and supply required attribution before certifying content rights. Confirm the signed binary’s encryption/export answer and territorial requirements, including Saudi Arabia.
- **App Review:** Use the exact build and reviewer notes in `APP_STORE_SUBMISSION.md`. Attach English/Arabic screenshots matching that build. Explain how guest mode, local data reset and in-app account deletion differ. Include a monitored reviewer contact and any disposable review access that Apple requires via App Store Connect, not chat. Explain that the optional educational editor runs only visible, editable exercises locally with a worker timeout, no network or native bridge; verify it on signed iOS and evaluate [Guideline 2.5.2](https://developer.apple.com/app-store/review/guidelines/) before submission.

Do not mark this candidate cleared for submission until every required row has evidence or a documented reason it does not apply.
