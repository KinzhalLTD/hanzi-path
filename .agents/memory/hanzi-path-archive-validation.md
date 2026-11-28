---
name: Uploaded Hanzi Path release boundary
description: Full compatible native/source integration is approved; builds, provider deployment and publishing remain separate.
---

The publisher initially chose **“Validate ZIP separately”**, then **“Merge and preserve current settings”**, and subsequently **“Complete integration”** when asked about the folder's native integrations. Compatible native/source integration into the running app is authorized. Preserve the compact Profile menu, saved learning progress, secure Apple/Google sign-in, existing RevenueCat configuration, publisher-approved commercial terms and rewarded-only ad policy. Keep original archives unchanged.

**Why:** The archive includes yearly subscriptions, interstitial ads and different native handlers/legal hosting. The owner approved merging updates, not overriding existing app settings with those archive defaults.

**How to apply:** Integrate compatible native features through the secure wrapper, not just the compiled HTML. Track web-module parity separately from native-service readiness; HTML inclusion does not prove a working OS/backend integration. Preserve datasets and saved lesson identity; do not blindly copy demo auth/deletion/ad handlers. Native builds/device testing, provider deployments, live ads, new billing tiers and publishing still need separate approval.

The owner's explicit Pro approvals constrain the full native integration; the archive's packages and broader billing defaults are not implicit approval. The later explicit yearly approval is documented in [Pro terms](hanzi-path-pro-terms.md) and supersedes the earlier monthly-only boundary.

**Why:** The owner first approved monthly benefits/pricing and later explicitly approved yearly pricing; neither approval authorizes unrelated archive billing defaults.

**How to apply:** Preserve the prepared provider configuration, sell only explicitly approved terms and honor existing verified access. Do not remove the approved yearly option because an older task says monthly-only. Do not mutate remote products or claim device purchase verification from browser/service fixtures.

The publisher-confirmed App Store Connect/TestFlight record is authoritative for the promoted app's identity; product-ID prefixes need not match the bundle prefix.

**Why:** The existing Apple record, not the publisher's website domain, determines the shipping bundle ID. Renaming product IDs alongside a bundle alignment was not authorized.

**How to apply:** Keep bundle identity separate from product IDs and the marketing domain. Preserve configured financial links; source alignment is not approval to build/publish. Recheck remote sign-in registrations rather than guessing replacement OAuth client IDs.

RevenueCat can retain historical entitlement and package links after an app record disappears from the active app/product lists.

**Why:** Read-back exposed retained subscription and package associations from the removed iOS record while only replacement products appeared in the active catalog.

**How to apply:** Verify links for the explicitly selected app, report historical associations separately, and do not detach them just to make a project-wide count match; doing so could affect past access.

Do not infer that RevenueCat Test Store supports the production currency.

**Why:** The Test Store API rejected SAR pricing with an explicit USD-only error despite generic setup examples showing multiple currencies.

**How to apply:** Preserve approved SAR prices for Apple's catalog. Do not invent USD conversions or present simulated Test Store prices as real App Store pricing; use the native Apple sandbox once its configuration and testing phase are approved.

Validate native configuration independently of a successful package-manager-launched JavaScript export.

**Why:** A package-manager launcher can supply module search paths that hide undeclared plugin dependencies; a direct Node configuration evaluation can fail even when that export succeeds.

**How to apply:** When configuration and export diagnostics disagree, inspect their module-resolution environments rather than treating either result as proof of native build readiness.
