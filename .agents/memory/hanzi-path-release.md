---
name: Hanzi Path release continuity
description: Distinguishes an offline candidate made from the supplied HTML from any existing App Store release.
---

Treat a Hanzi Path HTML upload as source for an offline candidate, not as proof of a configured production backend or Apple identity.

**Why:** The export can include demo purchase, sign-in and ad paths and references to a separate native bridge, even when it does not include the service implementations or the identifiers for an existing store release.

**How to apply:** Confirm the publisher’s existing App Store record and bundle ID, and preserve paying users’ entitlements, accounts and progress before replacing any live edition. Keep legal text accessible offline, but verify that the App Store policy URL resolves publicly for the version being submitted.

The publisher corrected the iOS app’s identity to use the reverse-domain form of `kinzhal.space`, not the support email domain.

**Why:** The publisher explicitly designated `kinzhal.space` as the source for the bundle ID.

**How to apply:** Use that domain for Hanzi Path’s iOS identity. Keep the separately supplied support contact unchanged.

The publisher confirmed “This is the first release,” selected `kinzhal.space` for the legal pages, and said the website uses “netlify and git.”

**Why:** These are explicit publisher confirmations, not conclusions from a public App Store lookup or domain availability.

**How to apply:** Prepare legal files for the existing Netlify-connected website repository without presuming hosting access, the repository's publish directory or publication. Prior-app upgrade continuity is not applicable to this first release; still verify the new Apple record and the existing Firebase project's account/data behavior before launch.

Use the publisher’s existing Firebase Authentication project for Apple and Google sign-in. Do not provision a separate account store as a default.

**Why:** The publisher chose the existing Firebase project so returning players can keep their accounts.

**How to apply:** Verify the owner’s project and Apple App ID grouping before rollout. Treat legacy cloud data cleanup as a separate release check; preserve offline study data when signing out or deleting the account.

Use only optional rewarded ads in Hanzi Path. The other supplied AdMob placements are not approved for use.

**Why:** The publisher chose rewarded ads only.

**How to apply:** Grant any bonus only after the native earned-reward callback, never reduce the normal payoff, and keep the signed test build on Google test inventory until device and privacy checks pass.

For reports of missing account controls, verify the running preview and first-viewport position, not just DOM presence in the generated HTML.

**Why:** An earlier visibility check passed while the account control was about 1,969 pixels below the top of the profile; the publisher still could not find it.

**How to apply:** Check without auto-scrolling on Home and Me in English and Arabic. Keep native-provider authentication evidence separate from browser discoverability: an explanatory preview dialog is not a successful Apple or Google login.
