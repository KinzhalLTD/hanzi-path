# Hanzi Path / مسار هانزي — App Store submission

**Status: preparation complete for the offline candidate; not cleared to submit.** This is a new iOS build around the supplied Hanzi Path content. Nothing was submitted, published, or changed in an existing Apple or Firebase account.

## App Store Connect record

| Field | Value |
|---|---|
| Seller / copyright owner | Kinzhal LTD Co. |
| Copyright | 2026 Kinzhal LTD Co. |
| iOS bundle ID | `org.kinbss.hanzipath` (configured; owner must confirm availability or match an existing App Store record before registration) |
| Version / build | `1.0.0` / `1` |
| Categories | Education; Games (secondary if available with this record configuration) |
| Localizations | English (U.S.), Arabic; right-to-left in the app |
| Pricing for this candidate | Free. No subscriptions, paid coins, ads, or external checkout |
| Support URL | https://wa.me/966547245934 |
| Marketing URL | https://wa.me/966547245934 |
| Support email | it@kinbss.org |
| **Privacy Policy URL — not live** | https://hanzi-path-64170.web.app/privacy.html |
| **Terms of Use URL — not live** | https://hanzi-path-64170.web.app/terms.html |
| iOS license | Apple standard EULA; the separate use terms specify the laws of the Kingdom of Saudi Arabia subject to mandatory rights |

Copy the names, subtitles, promotional text, descriptions, and keywords from [`store/listing.json`](artifacts/hanzi-path/store/listing.json). `npm run check:store` validates the field limits, including the 100-byte keyword limit in both languages.

## What is in the candidate

- The supplied HTML remains unchanged. The Expo app packages a separate, locally generated offline edition: guided vocabulary, grammar, character tracing, study tools, culture, mini-games, XP, streaks and earned rewards.
- The playable edition opens without registration. The native layer provides device speech playback, haptics, a localized study-progress sheet and local persistence; the profile includes a confirmation to delete local data.
- The app shows the bilingual Privacy Policy and Terms without a network request. Standalone copies are generated at `artifacts/hanzi-path/public/legal/privacy.html` and `terms.html` by `npm run check:store`. The owner of the existing Hanzi Path host must publish those files at the proposed paths or supply final, public HTTPS URLs. Both proposed links returned 404 during preparation.
- The attachment had demo web flows and calls intended for a separate native app. No StoreKit setup, account backend, voice recording, ads, AI tutor, cloud sync, push notifications, or team service was supplied. Their controls are not advertised or enabled in the offline candidate. If an existing released edition has paying or signed-in users, **do not replace it with this build** until accounts, stored progress, entitlements and service continuity are confirmed.

## Compliance and review checks

| Guideline / topic | Preparation and remaining verification |
|---|---|
| 2.1 App Completeness | No demo logins or fake purchase/ads in the candidate. TestFlight must confirm clean install, restart, airplane mode, the full learning and game loops, EN/AR, playback, reset, and functional legal/support links. |
| 2.3 Accurate Metadata | Listings describe only features available in the offline candidate. Use no claim of HSK accreditation or guaranteed learning outcomes. |
| 2.5.2 Executable code | The imported programming lessons include an educational JavaScript editor. It runs local editable exercises in a worker, with a time limit, no network and no native bridge. Explain this to App Review and validate it on iOS. If it cannot meet Apple’s education exception, gate it off before submission. |
| 3.1.1 In-App Purchase | No IAP in this candidate. If reinstating Pro, register official Apple IAP products, use StoreKit, verify entitlements, present localized App Store pricing and renewal disclosures, and test restore and subscription management in the sandbox. Do not ship simulated billing. |
| 4.2 Minimum Functionality | Offline practice, native progress and system speech, haptics, and sharing provide app-specific functionality. The curriculum still renders in a WKWebView; the final decision is Apple's. Reviewers should be able to try the app offline and see native features in the review notes. |
| 4.8 Login Services / 5.1.1(v) | Not applicable to this guest-only candidate. Local data deletion is not account deletion. If accounts are restored, implement in-app account deletion and associated data cleanup, revoke Apple tokens where applicable, and provide the required primary-account login option alongside third-party login. |
| 5.1 Privacy / ATT | No ad/tracking SDKs are added; no ATT, microphone, camera or location prompt is needed for the active flows. Expo config generates `PrivacyInfo.xcprivacy`; confirm the final archive and all dependency privacy manifests. “Data Not Collected” is a proposed answer only after verifying the final binary and support practices. Confirm the policy with the publisher before hosting it. |
| Age rating | Complete the current questionnaire; disclose the actual content and features rather than assigning a rating manually. Check Chinese chess/combat depictions, culture content, chance-based free rewards, sharing and the local editor against the current questions; do not select Made for Kids by default. |
| Rights, classification and export | Verify rights/attribution for the uploaded word list, dictionary, illustrations, photos, sound and fonts; check the HSK and CC-CEDICT notices and Hanzi Writer/stroke data licenses. Verify the final export-compliance answers and any territory-specific requirements with the publisher, including Saudi distribution. |

## Screenshot and marketing files

The attached **Search Results** images are 1320 × 2868 Apple-sized capture drafts of real app screens, captured in the browser from the offline candidate. Capture or verify against the signed iOS build before uploading to App Store Connect. Put the clearest learning screenshot first, then mini-games and writing. Provide matching Arabic screenshots for the Arabic listing.

The attached **Header** is optional marketing artwork, not a standard App Store Connect screenshot slot. Do not upload it as proof of in-app functionality. Ordinary search results use the app icon and listing screenshots; Apple does not require a separate search-results photo upload.

## Reviewer notes — draft

> No account is required. On first launch, select English or Arabic, then select the beginner path. From Home, continue into the first lesson to review a vocabulary card, play audio, and answer questions. Use the Games tab to open a mini-game, and Me → Study progress to see the native progress sheet. Practice data stays on the device. There are no ads or purchases in this build. Settings, Privacy Policy, Terms of Use and Delete local data are in Me. Core lessons and games work offline; speech uses the device’s installed voices.

## Before submission

1. Sign in under **Kinzhal LTD Co.** and confirm the bundle ID against any existing Hanzi Path record. Verify legal name and agreements in Apple Developer and choose support/review contact details. Check that the WhatsApp and email links work for reviewers without needing an account to read instructions; supply a public support page if necessary.
2. Publish the two legal files on a publisher-controlled HTTPS host, confirm both return HTTP 200 without sign-in, and use the final policy URL in App Store Connect. Update listing and app configuration if the host changes. Obtain publisher approval for the Arabic and English legal text.
3. Use the iOS pipeline to build and sign under the publisher account. Apple’s published upload requirements include Xcode 26 or later and the iOS 26 SDK or later; recheck at the actual upload date. Confirm distribution tools, dependencies, privacy report and build number in the generated archive.
4. Complete a TestFlight pass on a small iPhone and a recent iPhone, including first launch and offline restart; voice availability; light/dark themes; key screens with VoiceOver, larger text and Arabic RTL; preservation and deletion of local saves; game/lesson completion; certificate sharing; legal links; and the local code runner.
5. Capture the final iOS screenshots, complete the privacy and age-rating forms, export compliance, content-rights and review contact fields, set regions and release timing, and submit only when the corresponding checks pass.

Official references: [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) · [SDK and submission requirements](https://developer.apple.com/news/upcoming-requirements/) · [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) · [App privacy](https://developer.apple.com/app-store/app-privacy-details/) · [Account deletion](https://developer.apple.com/support/offering-account-deletion-in-your-app/) · [Expo Launch iOS process](https://docs.replit.com/build/mobile-upload-ios).
