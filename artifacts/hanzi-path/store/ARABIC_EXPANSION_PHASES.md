# Arabic expansion checkpoints

## Scope and approved commercial decisions

The publisher selected the complete phased Arabic package and separate Arabic
billing. Arabic totals are **SAR 37.45 monthly / SAR 337.05 yearly**. There is no
approved promotional yearly product, trial or permanent-sale presentation.
Chinese products, prices, application identity and existing saved learning data
must remain unchanged.

Existing Chinese Pro subscribers retain Arabic access while their verified
subscription remains active. After a reviewed cutover, new Chinese subscriptions
do not independently unlock Arabic. Eligibility comes from RevenueCat's verified
active entitlement and original purchase date, never an imported save.

## Inventory checkpoint

- The supplied ZIP contains 350 entries: an upstream project, three phased
  implementation briefs, a clickable reference and 16 owner-supplied icon previews.
- It does **not** contain completed production Arabic course/culture/game modules.
  Do not run its repository-overwrite instructions.
- Icons are 128px previews; 512px originals remain needed for larger release artwork.
- The current course already has 28 letters, ten phonics topics, 300 words,
  30 units and 20 grammar points. These remain the foundation, with stable IDs.
- Extend the existing Expo/React Native + packaged offline HTML architecture.
  Use its existing Firebase identity, RevenueCat controller and shared quiz engine.
- Original Chinese input SHA-256:
  `fbaef887f2adc7e0300375713dd7202c6eff41c2f737c0ac3d7d6c25d0438330`

## Phase 1 — access and account foundation

Implemented:

- Chinese-interface onboarding chooses either course before the same optional
  native account stage; course switching uses acknowledged storage and preserves
  Chinese learning progress.
- Apple and Google remain real native providers, with guest continuation.
  Google is discoverable in the Chinese interface and its failure message offers
  Apple/guest. No demo authentication or new account system was introduced.
- Separate Arabic entitlement `pro_ar` and named offering `arabic`; only native
  verified receipts can grant access. Arabic-only receipts cannot activate Chinese.
- Proposed monthly/yearly Arabic products are routed independently of the
  unchanged Chinese default offering. Actual Apple prices and subscription
  periods are required, with integer-halalas safeguards for approved Saudi totals.
- Restore refreshes both course entitlements. Account changes clear old access;
  a catalogue outage does not revoke already verified access.
- Active verified team seats cover both courses. Expired/test-store receipts and
  imported `proAr`/Arabic-billing flags do not grant access.
- The Arabic subscription sheet shows both course statuses, monthly/yearly
  selection, independent billing disclosure, restore/manage, legal links and
  renewal terms in AR/EN/ZH. Browser figures are labelled, display-only references.
- Pending approval prevents duplicate checkout; cancellation and errors do not
  invent success. The Chinese sheet links to Arabic subscription status without
  altering Chinese checkout.

### Activation is deliberately blocked

`ARABIC_ROLLOUT` remains disabled, content review is unapproved and the legacy
purchase cutoff is unset. Thus existing shared access remains intact and no
new Arabic checkout is enabled. Source implementation is not live store setup.

Before changing that policy:

1. Verify/create the approved monthly/yearly Arabic store records in a separate
   subscription group and attach them to `pro_ar` / `arabic` in the existing
   RevenueCat project. Do not move Chinese products or change the current offering.
2. Audit verified original purchase dates for existing subscribers and agree an
   activation cutoff. Missing/ambiguous legacy evidence must be resolved before
   switching, not treated as permission to remove paid access.
3. Finish and obtain the required Arabic/Chinese content review, correct legal
   disclosures and signed-device purchase/restore verification.
4. Only then enable the reviewed policy and use actual Apple metadata.

No provider records, credentials, app identity, privacy permissions, signed builds
or publishing settings were changed during this checkpoint.

### Verification

- `npm run check:store` (workspace root): passes the store/compliance source suite,
  including new Arabic billing and multilingual paywall-binding fixtures.
- `pnpm --filter @workspace/hanzi-path run typecheck`: passes.
- Regression evidence preserves nine Chinese datasets and all 4,995 saved word IDs.
- Offline fixtures cover entitlement isolation, legacy eligibility, expiry,
  test-store rejection, exact totals, named product routing, cancellation,
  pending/failure, restore, identity changes and cached access.
- Real paywall functions run against a minimal DOM adapter in three languages:
  reference-price guards, ready-only yearly default, single-flight purchase,
  pending approval, confirmed status and release holds.
- These are source/fixture checks, **not** evidence of live Apple purchases,
  native OAuth, signed-device behavior, approved language content or Apple review.

## Remaining phase boundaries

2. Alphabet/A1 reconciliation, eight explicit harakat and dual-style tracing.
3. Normalized audio corpus/pack pipeline and owner-run recording handoff.
4. Foundational content/access verification report.
5. A2: 700 additional words and 25 grammar points.
6. A1/A2 dialogues, placement, gates and genuine completion certificates.
7. B1: 1,500 additional words, 30 grammar points and 25 dialogues.
8. Optional native speaking and shadowing, with accurate permissions/privacy.
9. Five-destination Arabic navigation, dictionary, culture hub and heritage stories.
10. Saudi culture, classics and proverbs, with source and human-review evidence.
11. Working recipes, timers and Umm al-Qura/Gregorian calendar.
12. Six complete offline games with fair, persisted Arabic rewards.
13. Source-reference visual polish, accessibility, consolidated verification,
    multilingual store assets/listing and submission handoff.

The complete expansion is **not finished**. Report and stop at the requested
phase boundaries; do not represent the remaining features as implemented,
recorded, reviewed, commercially available or App Store-ready.
