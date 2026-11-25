# Hanzi Path / مسار هانزي — App Store submission

**Status: blocked — do not submit.** The publisher confirmed this is a first release and selected `kinzhal.space` for legal hosting. The prepared URLs `/hanzi-path/privacy.html` and `/hanzi-path/terms.html` both returned HTTP 404 when checked. The publisher also confirmed Apple and Google providers are enabled in the existing Firebase project and supplied the client configuration. Sign-in still needs verification in a signed iOS build with accounts enabled. No TestFlight build or App Store Connect record was verified. Nothing was submitted, published, or changed in an Apple or Firebase account.

Start with the [legal hosting handoff](artifacts/hanzi-path/store/legal-host/README.md) and the [signed release evidence checklist](artifacts/hanzi-path/store/RELEASE_EVIDENCE.md). `npm run check:store` is the local package check. `npm run check:store:live` checks the public links without login and fails if either legal page is missing or differs from the candidate.

## App Store Connect record

| Field | Value |
|---|---|
| Seller / copyright owner | Kinzhal LTD Co. |
| Copyright | 2026 Kinzhal LTD Co. |
| iOS bundle ID | `space.kinzhal.hanzipath` (reverse-domain form of the publisher’s `https://kinzhal.space/`; confirm availability in the publisher’s Apple account) |
| Version / build | `1.0.0` / `1` |
| Categories | Education; Games (secondary if available with this record configuration) |
| Localizations | English (U.S.), Arabic; right-to-left in the app |
| Pricing for this candidate | Free. No subscriptions, in-app purchases, ads, or external checkout |
| Support URL | https://wa.me/966547245934 |
| Marketing URL | https://wa.me/966547245934 |
| Support email | it@kinbss.org |
| **Privacy Policy URL — awaiting publication** | https://kinzhal.space/hanzi-path/privacy.html |
| **Terms of Use URL — awaiting publication** | https://kinzhal.space/hanzi-path/terms.html |
| iOS license | Apple standard EULA; the separate use terms specify the laws of the Kingdom of Saudi Arabia subject to mandatory rights |

Copy the names, subtitles, promotional text, descriptions, and keywords from [`store/listing.json`](artifacts/hanzi-path/store/listing.json). `npm run check:store` validates the field limits, including the 100-byte keyword limit in both languages.

## What is in the candidate

- The supplied HTML remains unchanged. The Expo app packages a separate, locally generated offline edition: guided vocabulary, grammar, character tracing, study tools, culture, mini-games, XP, streaks and earned rewards.
- The required HTML source is packaged under `artifacts/hanzi-path/source/`. The remote iOS export no longer depends on chat attachments. `pnpm --filter @workspace/hanzi-path run check:portable-source` checks generation without an `attached_assets` directory.
- The playable edition opens without registration. Home offers direct access to the next lesson, due vocabulary review, and handwriting practice, with real daily XP progress. The native layer provides device speech playback, haptics, a localized study-progress sheet and local persistence; the profile includes a confirmation to delete local data.
- Lesson completion and earned rewards are saved before the results appear. Results show first-try accuracy, stars, coins, XP, and the next lesson. Listening exercises offer a written alternative. Lantern Riddles shows a real personal best and an achievable replay target.
- The configured iOS build offers **Me → Account** for Sign in with Apple, Google sign-in, sign-out, and account deletion. These actions run outside the lesson experience. They do not upload or delete local lesson progress. See the [publisher sign-in setup](artifacts/hanzi-path/AUTH_SETUP.md).
- The managed candidate serves no ads. A separately built signed iOS QA adapter can test optional rewarded ads after mini-game wins using only the Google test unit. Do not advertise or enable live ads without the [AdMob consent, disclosure, and device checks](artifacts/hanzi-path/ADMOB_SETUP.md).
- The app shows the bilingual Privacy Policy and Terms without a network request. `npm run check:store` generates matching standalone pages at `artifacts/hanzi-path/public/legal/privacy.html` and `terms.html`. The owner of the existing host must approve the text and publish those files at the configured paths, or approve replacement HTTPS URLs before updating the app and listing.
- The attachment had demo web flows and calls intended for a separate native app. StoreKit, voice recording, ads, AI tutor, cloud sync, push notifications, and team services are not included in this candidate. If an existing released edition has paying or signed-in users, **do not replace it with this build** until accounts, stored progress, entitlements and service continuity are confirmed.

## Compliance and review checks

| Guideline / topic | Preparation and remaining verification |
|---|---|
| 2.1 App Completeness | No demo logins or fake purchase/ads. An enabled sign-in build needs live Apple and Google providers and completed account and deletion tests. TestFlight must also confirm clean install, restart, airplane mode, the learning and game loops, EN/AR, playback, reset, and legal/support links. |
| 2.3 Accurate Metadata | Listings describe only features available in the offline candidate. Use no claim of HSK accreditation or guaranteed learning outcomes. |
| 2.5.2 Executable code | The imported programming lessons include an educational JavaScript editor. It runs local editable exercises in a worker, with a time limit, no network and no native bridge. Explain this to App Review and validate it on iOS. If it cannot meet Apple’s education exception, gate it off before submission. |
| 3.1.1 In-App Purchase | No IAP in this candidate. If reinstating Pro, register official Apple IAP products, use StoreKit, verify entitlements, present localized App Store pricing and renewal disclosures, and test restore and subscription management in the sandbox. Do not ship simulated billing. |
| 4.2 Minimum Functionality | Offline practice, native progress and system speech, haptics, and sharing provide app-specific functionality. The curriculum still renders in a WKWebView; the final decision is Apple's. Reviewers should be able to try the app offline and see native features in the review notes. |
| 4.8 Login Services / 5.1.1(v) | The enabled iOS flow offers Apple alongside Google, with in-app account deletion, fresh authentication and Apple token revocation. Verify the existing Firebase project also clears any data it associates with deleted users. Local data deletion remains a separate choice. |
| 5.1 Privacy / ATT | No advertising or tracking. Expo config generates `PrivacyInfo.xcprivacy`; confirm the archive and all dependency manifests. For the enabled build, review linked user ID, email address and name for app functionality. Do not claim “Data Not Collected” for that build. Confirm how the Firebase project processes and retains data before publishing the policy. |
| Age rating | Complete the current questionnaire; disclose the actual content and features rather than assigning a rating manually. Check Chinese chess/combat depictions, culture content, chance-based free rewards, sharing and the local editor against the current questions; do not select Made for Kids by default. |
| Rights, classification and export | Verify rights/attribution for the uploaded word list, dictionary, illustrations, photos, sound and fonts; check the HSK and CC-CEDICT notices and Hanzi Writer/stroke data licenses. Verify the final export-compliance answers and any territory-specific requirements with the publisher, including Saudi distribution. |

## Screenshot and marketing files

The attached **Search Results** images are 1320 × 2868 Apple-sized capture drafts of real app screens, captured in the browser from the offline candidate. Capture or verify against the signed iOS build before uploading to App Store Connect. Put the clearest learning screenshot first, then mini-games and writing. Provide matching Arabic screenshots for the Arabic listing.

The attached **Header** is optional marketing artwork, not a standard App Store Connect screenshot slot. Do not upload it as proof of in-app functionality. Ordinary search results use the app icon and listing screenshots; Apple does not require a separate search-results photo upload.

## Reviewer notes — draft

For the final ad-free build with sign-in enabled. Verify all routes and links on the signed candidate before copying:

> No account is required. Choose English or Arabic, then select the beginner path and start the first lesson. Review a vocabulary card, try audio (or the written alternative), and answer the questions. The results screen shows stars, coins, XP and the next lesson. Open Games to play and replay a mini-game, or Me → Study progress to see the native progress sheet. Me → Account offers Apple and Google sign-in. After signing in, use Me → Account → Delete account to reauthenticate and delete that account. This is separate from Me → Delete local data. Practice progress stays on the device. No ads or purchases are available in this build. Privacy Policy and Terms of Use are in Me. Core lessons and games work offline; speech uses the device’s installed voices.
>
> Public Privacy Policy: https://kinzhal.space/hanzi-path/privacy.html · Terms of Use: https://kinzhal.space/hanzi-path/terms.html

## Before submission

1. The publisher confirmed this is a **first release**. In the publisher-controlled Apple account, confirm the App ID and new Hanzi Path app record use `space.kinzhal.hanzipath`. Verify the Kinzhal LTD Co. legal name, agreements, and support/review contact details. The WhatsApp contact page opened anonymously, but the publisher must confirm the contact and email are monitored and can receive reviewer requests.
2. Approve the Arabic and English legal text against the existing Firebase data practices. Publish the two files at the configured paths and run `npm run check:store:live`. If the owner approves different URLs, update the listing, the in-app links, and reviewer notes together before signing the candidate.
3. Use the iOS pipeline to build and sign under the publisher account. Apple’s published upload requirements include Xcode 26 or later and the iOS 26 SDK or later; recheck at the actual upload date. Confirm distribution tools, dependencies, privacy report and build number in the generated archive.
4. Configure and verify both sign-in methods and associated account cleanup per `AUTH_SETUP.md` for the account-enabled release. Complete a TestFlight pass on a small iPhone and a recent iPhone, including first launch and offline restart; voice availability; light/dark themes; key screens with VoiceOver, larger text and Arabic RTL; preservation and deletion of local saves; game/lesson completion; certificate sharing; legal links; and the local code runner.
5. Capture the final iOS screenshots, complete the privacy and age-rating forms, export compliance, content-rights and review contact fields, set regions and release timing, and submit only when the corresponding checks pass.

A different bundle ID is a separate iOS app. A signed install under the old ID will not automatically receive this build as an update or share its on-device data.

Official references: [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) · [SDK and submission requirements](https://developer.apple.com/news/upcoming-requirements/) · [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) · [App privacy](https://developer.apple.com/app-store/app-privacy-details/) · [Account deletion](https://developer.apple.com/support/offering-account-deletion-in-your-app/) · [Expo Launch iOS process](https://docs.replit.com/build/mobile-upload-ios).
