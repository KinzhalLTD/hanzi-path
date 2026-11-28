---
name: Uploaded Hanzi Path release boundary
description: Keep the separately validated uploaded release distinct from the running app and its commercial settings.
---

The publisher explicitly chose **“Validate ZIP separately”** for the uploaded complete Hanzi Path release. Validation is Phase 1 only; stop and report before device testing or publishing. Its instructions say the content, design, prices and features are final, and prohibit editing course content, packaged web content and recordings.

**Why:** The archive differs from the running app: it includes yearly subscriptions, interstitial ads and different legal hosting. Permission to validate it is not permission to replace the running app or change its approved commercial settings.

**How to apply:** Ask before promoting the archive into the existing app. Do not apply older monthly-only/rewarded-only defaults to the separate release without confirmation, or infer that its settings supersede the live app's settings. Keep original archives available and compare protected-content hashes before delivering validation work.

The owner subsequently approved preparing the existing RevenueCat project and wiring the **separate uploaded release's native purchase configuration**. This approval does not authorize replacing the running app, device testing, native builds or publishing.

**Why:** The owner explicitly selected the existing RevenueCat project after being told that the running app would remain unchanged.

**How to apply:** Keep billing preparation in the isolated release and retain the original content/price boundaries. Still require the owner's next-phase authorization before promotion, native/device verification or submission.

Do not infer that RevenueCat Test Store supports the production currency.

**Why:** The Test Store API rejected SAR pricing with an explicit USD-only error despite generic setup examples showing multiple currencies.

**How to apply:** Preserve approved SAR prices for Apple's catalog. Do not invent USD conversions or present simulated Test Store prices as real App Store pricing; use the native Apple sandbox once its configuration and testing phase are approved.

Validate native configuration independently of a successful package-manager-launched JavaScript export.

**Why:** A package-manager launcher can supply module search paths that hide undeclared plugin dependencies; a direct Node configuration evaluation can fail even when that export succeeds.

**How to apply:** When configuration and export diagnostics disagree, inspect their module-resolution environments rather than treating either result as proof of native build readiness.
