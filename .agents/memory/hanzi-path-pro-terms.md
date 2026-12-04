---
name: Hanzi Path Pro commercial terms
description: Publisher-approved monthly/yearly subscription totals and access boundaries.
---

The publisher requested a real paid Pro Plan on Home, originally at **monthly SAR 37.45** and **yearly SAR 337.05**, with the same **HSK 2–6 lessons and advanced grammar** benefits. The publisher subsequently approved **SAR 37.49 monthly for the new Chinese `.monthly.v2` product** and **SAR 339.00 yearly for the new Chinese `.yearly.v2` product**. Keep **HSK 1 and core games free** and **preserve all saved progress**.

**Why:** The publisher explicitly selected a paid plan rather than an informational card and accepted these exact benefits and billing terms.

**How to apply:** Treat this as authorization to implement both terms, not to make purchases or submit them. The annual total is charged once yearly, not monthly. Do not invent discounted annual products, trials or prices; obtain approval if an exact Apple Saudi price is unavailable. Do not restore the uploaded HTML's demo billing or change unrelated free features.

**Why the new Chinese amounts differ:** Apple returned SAR 37.49 monthly and
SAR 339.00 yearly for the replacement products. The publisher explicitly selected
“Approve SAR 37.49” and “Approve SAR 339.00.” This is not authorization to reprice
original subscribers or change the separate Arabic subscription.

The publisher explicitly approved showing these Saudi prices as **labelled browser-preview references**, with purchases unavailable.

**Why:** After confirming the unavailable-price screenshot came from the Replit browser preview, the publisher selected “Show labelled preview prices.”

**How to apply:** Keep references display-only and separate from billing state. Native iPhone checkout still requires actual Apple prices; an unavailable native catalogue must not fall back to browser references or grant access.

The Arabic expansion should have its own subscription, separate from Chinese Pro.

**Why:** The publisher explicitly selected “Separate Arabic subscription” when
choosing how to integrate the full phased Arabic package.

**How to apply:** This supersedes the earlier shared-Pro design for future Arabic
access, not the approved Chinese prices or existing paid-customer protections.
Arabic totals are **SAR 37.45 monthly / SAR 337.05 yearly**, without the package's
regular/sale distinction. Existing Chinese Pro subscribers keep Arabic access
while their verified subscription remains active; new Chinese-only subscribers
after the verified cutover do not automatically receive Arabic access.

**Why:** The publisher selected “Match Chinese prices” and “Keep access while
subscribed” when explicitly asked to approve Arabic commercial terms and the
existing-customer policy.

**How to apply:** Verify provider-backed eligibility and settle a cutover before
activating separation; do not infer that date from a local save or revoke access
on a catalogue outage. Approval does not authorize making purchases, changing app
identity or publishing. Do not add the uploaded promotional-yearly product.

## Provider lookup versus Apple identity
Treat a provider `not_found` lookup as incomplete evidence, not permission to
replace an established product identifier.

**Why:** A Chinese subscription lookup returned `not_found` while Apple's
creation operation rejected the same identifier as already existing. Replacing
the identifier would bypass, rather than resolve, the existing-product mapping
and could separate the app from its subscribers.

**How to apply:** When these responses conflict, stop creation and reconcile the
existing Apple subscription and group, or obtain explicit approval for replacement
checkout identifiers. Preserve original products and entitlement associations.
Do not infer supported prices or successful changes from an accepted asynchronous
request; read its terminal result and store state.

The publisher approved new Chinese checkout identifiers
`space.kinzhal.hanzipath.pro.monthly.v2` and
`space.kinzhal.hanzipath.pro.yearly.v2`, while retaining the original products
and entitlement links for existing subscribers.

**Why:** Apple confirmed the original identifiers were already used, and the
publisher chose “Use new identifiers” rather than continuing to locate the originals.

**How to apply:** This approves the Chinese identifier migration, not a price
change, Arabic rollout, app submission or deletion of legacy products. Verify
actual Apple prices before switching checkout.

## Exact Apple pricing must be read back
A successful store-pricing operation does not guarantee Apple applied the exact
requested total. Never silently accept a rounded price.

**Why:** An exact approved SAR request completed successfully but readback showed
a different retail amount. The provider also accepts Apple's three-letter Saudi
territory code on input but normalizes it to two letters on readback.

**How to apply:** Compare amount and currency from the store, support normalized
territory codes, and stop for publisher approval if the actual amount differs.
The provider requires storefront availability before it can apply draft prices;
keep new drafts out of checkout until verified and disable their availability
when readback fails the approved terms.

## Group localization can block otherwise complete products
Check the subscription group's localized customer-facing names when all products
in that group report missing metadata despite having product localizations,
prices and review information. Group names and individual product names are
separate metadata.

**Why:** Both replacements remained blocked after complete price equalization.
Adding group display-name localizations changed both raw Apple statuses to
`READY_TO_SUBMIT`. Apple's visible `Prepare for Submission` label and the
provider's generic `needs_action` wrapper did not identify the missing field.
An unset group-localization field was absent from earlier store-state responses.

**How to apply:** Inspect raw Apple status and group-level metadata rather than
recreating products or assuming an absent response field is unsupported. Keep
equal-benefit monthly/yearly products at the same level. Submission readiness
does not prove approval, StoreKit availability or signed-device purchase success.
