---
name: Hanzi Path release continuity
description: Distinguishes an offline candidate made from the supplied HTML from any existing App Store release.
---

Treat a Hanzi Path HTML upload as source for an offline candidate, not as proof of a configured production backend or Apple identity.

**Why:** The export can include demo purchase, sign-in and ad paths and references to a separate native bridge, even when it does not include the service implementations or the identifiers for an existing store release.

**How to apply:** Confirm the publisher’s existing App Store record and bundle ID, and preserve paying users’ entitlements, accounts and progress before replacing any live edition. Keep legal text accessible offline, but verify that the App Store policy URL resolves publicly for the version being submitted.

The publisher confirmed “This is the first release,” selected `kinzhal.space` for the legal pages, and said the website uses “netlify and git.”

**Why:** These are explicit publisher confirmations, not conclusions from a public App Store lookup or domain availability.

**How to apply:** Prepare legal files for the existing Netlify-connected website repository without presuming hosting access, its publish directory or publication. A first public release still has a real TestFlight upgrade path: preserve those accounts and saves, and verify the existing Apple/Firebase records before launch.

Use the publisher’s existing Firebase Authentication project for Apple and Google sign-in. Do not provision a separate account store as a default.

**Why:** The publisher chose the existing Firebase project so returning players can keep their accounts.

**How to apply:** Verify the owner’s project and Apple App ID grouping before rollout. Treat legacy cloud data cleanup as a separate release check; preserve offline study data when signing out or deleting the account.

The publisher's initial Firebase iOS registration used `space.kinzhal.hanzipath`, whereas the confirmed App Store record uses `app.replit.hanzipath`. A matching Firebase iOS registration was subsequently verified from the publisher's client configuration within the same existing project; the legacy registration was not removed.

**Why:** Matching configuration formats and project numbers do not establish that the selected Firebase app or Google iOS OAuth client belongs to the intended App Store bundle.

**How to apply:** Inspect/select an existing matching iOS registration, or add one inside the same Firebase project; preserve the legacy registration and account store. This report is not permission to change the App Store identity. Verify the provider-console bundle binding before declaring native sign-in ready.

Prefer extracting public Firebase client settings from the publisher's matching mobile-client plist over repeated manual entry when saved values fail validation.

**Why:** Several submitted values failed format checks despite successful form saves; the supplied plist established the bundle binding and provided internally consistent client values.

**How to apply:** Parse only public client fields, verify bundle/project/client/reverse-scheme agreement, never print key values, and never accept Admin SDK or private signing credentials through this file path. A valid plist still does not prove signed-device authentication.

Keep the four public Firebase/Google mobile-client settings explicitly available as shared app environment variables for Expo Launch, not merely present as workspace Secrets.

**Why:** A captured iOS prebuild could not read the Google client setting although Secret-backed workspace validation passed. The publisher supplied shared public values, and validation against those settings passed; a remote retry was still required.

**How to apply:** Validate build-visible public inputs without logging values, retain private provider credentials as Secrets, and refresh the published checkpoint before a new Expo Launch run. Do not disable authentication or weaken its configuration guard to make a build pass.

Keep this managed Expo app on RevenueCat's CocoaPods-compatible release line until Expo Launch and the app's required Expo libraries support a production SPM migration.

**Why:** Meeting React Native/Expo peer versions alone did not make the SPM-only RevenueCat release compatible with Launch's CocoaPods installation. Upstream guidance explicitly keeps Expo on CocoaPods while SPM is preview.

**How to apply:** Check the native dependency distribution and published podspecs before future RevenueCat upgrades. Preserve the existing account, product and entitlement configuration; do not replace it or introduce an experimental native build migration merely to resolve installation.

Use only optional rewarded ads in Hanzi Path. The other supplied AdMob placements are not approved for use.

**Why:** The publisher chose rewarded ads only.

**How to apply:** Grant any bonus only after the native earned-reward callback, never reduce the normal payoff, and keep the signed test build on Google test inventory until device and privacy checks pass.

For reports of missing account controls, verify the running preview and first-viewport position, not just DOM presence in the generated HTML.

**Why:** An earlier visibility check passed while the account control was about 1,969 pixels below the top of the profile; the publisher still could not find it.

**How to apply:** Check without auto-scrolling on Home and Me in English and Arabic. Keep native-provider authentication evidence separate from browser discoverability: an explanatory preview dialog is not a successful Apple or Google login.
