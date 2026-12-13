# Native integration — 29 November 2026

## Current status: source integrated; NOT cleared for App Store submission

The uploaded learning/UI release is present in the running Expo SDK 58 /
React Native app. The secure native wrapper was extended, not replaced by the
archive's demo auth, purchase or sync handlers.

| Feature | Source implementation | External/device requirement |
|---|---|---|
| Apple / Google accounts | Existing nonce/PKCE flow and Keychain session retained | Verify both in the next signed build |
| Monthly / yearly Pro | Official RevenueCat SDK; explicit term selection from current offering; localized full Apple price; restore/manage/cancel handling | Confirm Saudi totals and real StoreKit sandbox receipts |
| Pro identity | Resolve account before reading cached access; serialize account changes; fail closed on identity errors | Test sign-out / second account / restore on device |
| Reminders | Explicit OS permission, daily time, separate review/festival opt-ins, owned-notification cancellation | Test permission refusal and delivery on iPhone |
| Widget | Expo WidgetKit extension, real daily word/streak/festival, EN/AR layout | Provision App Group and test small/medium widgets |
| Cloud | Owner-token Firebase REST; manual inspect/upload/restore; version conflicts; local save acknowledgement | **Off by default until server rules are verified** |
| Teams | Real org function and verified membership; no browser demo grants; explicit summary sharing | Deploy/verify matching org endpoint and rules |
| Deletion | Reauthenticate → deletion flag → leave team → delete cloud copy → revoke Apple where needed → delete Firebase user | Verify protected rules, delayed writes and retry behavior |
| Ads | Existing rewarded-only policy/QA adapter retained | No new ad SDK, live activation, tracking or interstitials |
| Audio / haptics | System Chinese voice selection, partner voice where available, stop/error handling, differentiated haptics | No studio recordings were supplied; test installed voices |

### Preserved commercial and release settings

- Main bundle: `app.replit.hanzipath`, unchanged.
- New monthly checkout: `space.kinzhal.hanzipath.pro.monthly.v2`.
- New yearly checkout: `space.kinzhal.hanzipath.pro.yearly.v2`.
- Original products remain associated with `pro` for existing subscribers.
- Entitlement: `pro`; only the **current offering's** approved monthly/yearly products are sold.
- RevenueCat Test Store/unknown-store entitlements cannot grant App Store access,
  even for an otherwise shared customer identity. Real Apple sandbox receipts
  remain supported for signed-device testing; they are not Test Store demos.
- Approved new Chinese totals are SAR 37.99 monthly or SAR 379.99 yearly. Arabic remains
  separately staged at SAR 37.45 / SAR 337.05. Other storefronts use
  Apple's localized price; no hardcoded checkout price or browser success.
- The existing public iOS SDK key is configured and has Apple's `appl_` format;
  it was preserved. This is not receipt or remote-catalogue verification.
- The existing annual product is now exposed; no sale/lifetime products, trial, paid coins, tracking or forced ads.
  Existing verified legacy Pro entitlements remain honored.
- Pro unlocks HSK 2–6 lessons and advanced grammar. HSK 1/core games stay free.
  An unavailable catalogue never grants access. SDK-supported cached active
  CustomerInfo retains verified access offline; local/imported Pro flags do not.
  An already-linked account skips an unnecessary network login on offline restart.
  Transient failures preserve verified access; SDK-confirmed inactivity removes it.
  Cold-start checkout waits for persisted account resolution; returning to the
  foreground refreshes access through the SDK for that resolved owner.
- Apple approval-pending responses grant nothing and block repeat checkout in
  that open sheet. Cancellation/failure never award Pro; approval is received
  through the SDK listener. Restore and subscription management do not require
  Firebase sign-in. Account deletion explains that Apple subscriptions are
  separate and includes an Apple management link.
- Removed the archive's Pro coin multiplier/free spending; review size up to 20
  stays a free setting. Save meaning, level paths and reward acknowledgement remain.

## Firebase activation — owner approval required

Files are staged under `server/functions` and `server/firestore.rules`.
Nothing was deployed or changed in Firebase.

1. Inspect the **existing** project's functions, rules, databases and other apps.
   Merge these changes; never overwrite unrelated rules/functions or migrate data.
   The uploaded org contract shares a Firebase identity/seat across products.
   Confirm that global Firebase account deletion is appropriate before release.
2. Install the staged function dependencies using its lockfile and Node 22.
   The pinned SDKs are official Firebase packages. `SUPER_ADMINS` is optional for
   learner join/leave; seller actions require a **verified** allowlisted email.
   Manage any provider configuration through the approved secrets workflow.
3. Merge the deletion guard into **every overlapping write grant** for Hanzi
   progress/member summaries. Firestore rules are ORed: appending a restrictive
   rule beneath an old allow-all rule does not secure anything.
4. Test with the Firebase emulator/staging: anonymous denial, user A versus user B,
   forged UIDs, expired/full/wrong-app codes, repeated join/leave, and deletion
   concurrent with an already-started save/join. The deletion flag must stop both.
5. Deploy only after explicit approval. Confirm the existing `us-central1` org
   endpoint, Firestore owner permissions and the publisher's data-region/PDPL
   obligations. Do not silently relocate the database.
6. Only after verification set public build flag
   `EXPO_PUBLIC_HANZI_CLOUD_ENABLED=true` and create a new signed build.
   Until then no cloud/team operation is started by the coordinator.

Deletion flags contain only `closed: true` under the old account identifier.
They remain to reject late requests; uploaded progress/member summaries are
removed. This security retention and the shared-seat scope are disclosed in
EN/AR. If cloud cleanup cannot be confirmed, deletion reports failure—not success.
Deleting app data/account never cancels an Apple subscription.

## Signed iOS build checklist

- Keep the confirmed main bundle ID and the existing Apple/Firebase OAuth bindings.
- Use the existing public iOS RevenueCat key; never ship the supplied `test_` key.
  Validate both approved products' periods, Saudi totals and absence of introductory offers.
- Register/provision widget bundle `app.replit.hanzipath.widgets` and App Group
  `group.app.replit.hanzipath`; retain Sign in with Apple on the main target.
- Pick an iOS build number higher than the actual highest App Store Connect build.
  The project deliberately did not guess/increment that number.
- Inspect the archive's privacy manifests/report, including UserDefaults/App Group
  reasons, purchase history, identifiers and optional gameplay cloud content.
- Test purchase cancellation, approval pending, restore with/without access,
  account switching, reinstall, refund/expiry, offline access, reminders off/on/
  denied, widget updates/reset and EN/AR RTL. No native binary/device test was run here.
- Publish the newly generated legal pages through the publisher's Netlify/Git
  process and verify the public URLs. Match App Store privacy answers to the
  enabled services; obtain any required legal/privacy review.
- Store EN/AR copy is a **draft for the integrated release**. Do not submit it
  with cloud/team claims while those features remain disabled; enable and verify
  them first or remove those claims and hide their entry points.

## Local evidence and limitations

`npm run check:store` now includes offline native-service and staged-org fixtures.
These use dummy identities/responses, never live transactions or accounts.

```sh
CHROMIUM_PATH=/repl/tools/bin/chromium \
  node artifacts/hanzi-path/scripts/check-native-ui.cjs
CHROMIUM_PATH=/repl/tools/bin/chromium \
PLAYWRIGHT_MODULE="$PWD/artifacts/hanzi-path/scripts/browser-runtime.cjs" \
  node artifacts/hanzi-path/scripts/check-account-browser.cjs
```

Verified: source/dataset preservation, no generative features, service boundaries,
purchase/restore/cancel UI contracts, EN/AR permission refusal/opt-in, cloud
acknowledgement failure/retry, imported access rejection and narrow-screen layout.
The iOS JavaScript export passed; it is **not** an Xcode build or device test.

Dependency audits: function lockfile has no reported advisories. The main
workspace has no high/critical advisories and one pre-existing moderate
`minimatch` advisory under Expo fingerprint tooling; no risky major override was
applied just to suppress that report.
