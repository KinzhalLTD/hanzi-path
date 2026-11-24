---
name: Hanzi Path release continuity
description: Distinguishes an offline candidate made from the supplied HTML from any existing App Store release.
---

Treat a Hanzi Path HTML upload as source for an offline candidate, not as proof of a configured production backend or Apple identity.

**Why:** The export can include demo purchase, sign-in and ad paths and references to a separate native bridge, even when it does not include the service implementations or the identifiers for an existing store release.

**How to apply:** Confirm the publisher’s existing App Store record and bundle ID, and preserve paying users’ entitlements, accounts and progress before replacing any live edition. Keep legal text accessible offline, but verify that the App Store policy URL resolves publicly for the version being submitted.
