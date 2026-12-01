# Arabic in-app achievement certificates

## Where to find them

Select the Arabic course → **Me / حسابي / 我的** →
**Certificates / الشهادات / 证书**.

All five milestones show actual saved progress and the next learning action.
Eligible milestones offer **Generate my certificate**; issued certificates
offer **View and share**. Add a name in the preview to enable export.

## Milestones

| Achievement | Requirement |
|---|---|
| First Arabic unit | Complete one known core unit |
| Five Arabic units | Complete five known core units |
| Alphabet practice | Complete the known alphabet practice records |
| Culture reading | Complete comprehension for ten known culture articles |
| Core unit practice | Complete all known core units |

XP, imported certificate identifiers and subscription flags cannot establish
eligibility. Recognition-only alphabet records do not count as full practice.
Removed learning outcomes invalidate eligibility even if an old claim remains.

## Export and privacy

- Generated entirely on the device as a 1600×1131 PNG.
- Arabic-first certificate with Chinese explanatory text and publisher identity.
- Browser PNG download or supported Web Share; native iOS share/save options
  reuse the app's existing share bridge.
- User-entered names are used in the preview/export only, not stored in cloud
  quest records.
- No tracking, microphone, Photos SDK, external rendering service or payment.
- Issue date and identifier are local records, not independently verified claims.
- Explicitly **not an accredited language-proficiency qualification**.
- Unmet milestones allow a watermarked design preview, with export disabled.
- Storage failure leaves progress unchanged; retry uses the same issue draft.
- Issuing/reopening a certificate never grants coins, XP or paid access.

## Verification

`check-arabic-certificates.cjs` covers eligibility, forged/missing claims,
alphabet-recognition boundaries, state compatibility and names/references.

`check-arabic-certificates-browser.cjs` covers preview, failed save/retry,
name entry, PNG download, share cancellation, reload persistence, simulated
native sharing/error feedback and twelve interface/width combinations.

`check-arabic-compact-browser.cjs` checks the six affected screens across
three interface languages and four widths, dictionary search/filter/paging,
five-tab navigation and 200% reflow.

Signed-iPhone shaping, actual system share/save actions and native persistence
still require device verification. These checks do not certify Apple approval.
