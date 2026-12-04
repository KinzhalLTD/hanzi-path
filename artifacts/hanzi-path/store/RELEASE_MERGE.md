# Approved release merge — 2026-11-28

> **29 November native-integration update:** The publisher subsequently approved
> complete compatible native integration. The earlier source/UI-only boundary
> below is historical. See [current native status](NATIVE_INTEGRATION.md) for
> purchases, reminders, WidgetKit, manual cloud/teams, deletion safeguards and
> required server/device verification. Builds/deployment/publishing remain
> separate approvals; existing provider, billing and ads settings are preserved.

## Scope and result

The owner approved **“Merge and preserve current settings.”** The latest uploaded
ZIP's `hp/dist/hanzi-path.html` is now the running app's app-owned course input.
Its hash is recorded in `../source/release-manifest.json`.

- Imported 5,196 vocabulary entries: 201 additions, with all 4,995 previous word
  IDs retained and all nine embedded datasets identical to the uploaded asset.
- Brought in the release's search, bookmarks, exercise tools, answer review,
  practice options, statistics, settings and progress-code transfer.
- Kept existing learners' lesson sequence despite 511 word-level
  reclassifications; new learners use the release's updated classification.
- Preserved the compact Profile tools, existing native Apple/Google account
  implementation, current free/offline access and rewarded-only QA policy.
- Kept the original archives, provider credentials and external RevenueCat
  configuration unchanged. Did not import an environment file or substitute the
  archive's older auth, deletion, analytics or advertising handlers.
- Aligned source/listing identity to the publisher-confirmed
  `app.replit.hanzipath`. Existing purchase product identifiers are unchanged.
- No generative features were added. Help and FAQ do not advertise the archive's
  annual plan, cloud sync, daily-play limits or unsupported purchase restoration.

Progress imports and full/partial resets stage a replacement, wait for durable
storage acknowledgement, and block competing autosaves while pending. Full and
partial resets also erase the pre-merge recovery backup. Denied clipboard access
offers a persistent selectable code; no fake “Copied” result is shown.

## Verification

| Check | Result and limit |
|---|---|
| `npm run check:store` | Passed, including imported-source hash, nine dataset hashes, saved word IDs, curriculum paths, transfer validation, write/rejection fixtures, identity and no-AI guards. |
| TypeScript | `pnpm --filter @workspace/hanzi-path exec tsc --noEmit` passed. |
| Source portability | `check-portable-source.cjs` passed without `attached_assets` or the isolated release folder. |
| Account logic | `check-auth.cjs` passed provider/cancellation/state/reauthentication/revocation/deletion fixtures; not live Apple/Google sign-in. |
| Rewarded-only logic | `check-ad-rewards.cjs` passed opt-in, no-fill, single reward, reset/navigation and late-callback fixtures; not real ad inventory. |
| Existing UI and game loop | Profile and paired-card checks passed in EN/AR at 320/390/768/1280 px; lesson completion, retry, rewards, reopen, replay, riddles and large-text checks passed. |
| New transfer/Help UI | `check-transfer-browser.cjs` passed EN/AR saved-path preservation, search/bookmark, denied clipboard export, invalid/valid import, reload, Help truthfulness and confirmed backup deletion. Simulated native writes verified pending/failure/retry and competing-autosave suppression. |
| iOS JavaScript export | `expo export --platform ios` passed with the final bundled HTML asset. This is **not** a signed native build or TestFlight evidence. |
| Running preview | Managed Expo workflow started; the mobile preview rendered without an application error. |
| Public legal URLs | `npm run check:store:live` remains **blocked**: privacy and terms both returned HTTP 404. Public WhatsApp support URL passed; message receipt was not tested. |

The transfer browser check uses an isolated HTTP origin. Early Chromium
`file://` initialization can see an empty storage namespace before file storage
is attached, so a reseeding fixture is not valid evidence of reload data loss.
No real user's browser storage, account or native device was used by these checks.

## App Store decision: no-go

The source/UI merge is ready to review, **not ready for App Store submission**.

1. Publish and verify the approved bilingual pages on the existing host:
   - Privacy: https://kinzhal.space/hanzi-path/privacy/
   - Terms: https://kinzhal.space/hanzi-path/terms/
   - Support: https://kinzhal.space/hanzi-path/support/
   - Marketing: https://kinzhal.space/hanzi-path/
   - Publisher apps: https://kinzhal.space/apps/
2. Verify Firebase and Google iOS client bindings against
   `app.replit.hanzipath`, then obtain approved signed-build evidence for Apple
   and Google login, returning accounts and account deletion.
3. The current Pro card remains informational. Paid activation is a separate
   pending task; preserve the approved **monthly SAR 37.45** terms. The last
   RevenueCat/Apple lookup reported six missing Apple products; availability was
   not rechecked or changed by this merge.
4. Before another TestFlight upload, confirm the actual highest existing build
   number and increment it. Source still says `1.0.0` / `1`; this is not proof
   that Apple will accept that build number.
5. Complete native continuity, offline/audio, accessibility, Arabic layout,
   content-rights, age-rating, privacy and final screenshot checks against the
   exact signed build. Keep live ads inactive.

No native binary was built, no production service was changed, and nothing was
published. Existing TestFlight installs do not receive these source changes until
an authorized new build is distributed.

## الخلاصة

دُمجت تحديثات المحتوى والواجهة مع الحفاظ على التقدم ومسار الدروس والقائمة
المدمجة وإعدادات الحساب والإعلانات الحالية. نجحت الفحوص المحلية واختبارات
المتصفح بالعربية والإنجليزية. النسخة غير جاهزة للتقديم إلى Apple: صفحات
الخصوصية والشروط ما زالت تعيد 404، وتفعيل المشتريات وفحص النسخة الموقّعة
والحسابات على أجهزة iOS لم يُنجزا. لم تُنشر نسخة جديدة.
