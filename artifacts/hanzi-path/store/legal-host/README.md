# Hanzi Path legal pages — publisher handoff

**Draft for publisher approval. Nothing in this folder deploys or changes a live service.** Both files are standalone HTML in English and Arabic. The in-app copy uses the same source. Approve the text against the existing Firebase account project’s actual data use, retention and deletion before publishing.

## Exact publication paths

| File in the handoff | Prepared URL on the publisher-selected host |
|---|---|
| `hanzi-path/privacy.html` | `https://kinzhal.space/hanzi-path/privacy.html` |
| `hanzi-path/terms.html` | `https://kinzhal.space/hanzi-path/terms.html` |

Generate the files with `npm run check:store`. They are written to `artifacts/hanzi-path/public/legal/`. The owner should copy **only these two files** into a `hanzi-path` folder inside the `kinzhal.space` website's public document root, without replacing any other site content or deployment settings. The archive already contains that folder. The site's hosting provider is not yet confirmed. `firebase-headers.json` is an optional **merge example** only if that provider is Firebase Hosting, not a full `firebase.json`. For another host, apply the same response headers where practical.

The publisher selected `kinzhal.space` for these pages and confirmed this is a first release. Keep anonymous HTTPS access. Do not route either path to the app, a sign-in page, or a site-wide fallback. The prepared URLs are synchronized in the app, store listing and reviewer notes; they are not yet live.

## Verify after the publisher publishes

1. Run `npm run check:store:live`. Both legal URLs must return `200` over HTTPS and match the candidate’s bilingual files, with no sign-in. Source changes, CMS wrappers or HTML rewrites will not match the check; use the supplied files unchanged, or reconcile the approved publication with the in-app copy before signing the release.
2. Open both pages on Safari with no session. Check both languages, legibility, the support email link and Apple’s standard EULA link on the Terms page.
3. Open `https://wa.me/966547245934` without a prior login. Confirm with the publisher that the contact and `it@kinbss.org` are monitored and available to reviewers. If needed, have the publisher approve a no-login support page before replacing the store URL.
4. Enter the public Privacy Policy URL in App Store Connect and verify it from the product preview. Keep the separate Terms URL in-app and in the review notes. Keep Apple’s standard EULA unless the publisher explicitly adopts a custom license.

## تعليمات النشر

الصفحتان مسودتان للمراجعة. بعد اعتماد النص بالعربية والإنجليزية، ينشر مالك موقع `kinzhal.space` ملفَّي `privacy.html` و`terms.html` داخل مجلد `hanzi-path` في جذر الموقع العام، دون تغيير أي محتوى آخر. يجب أن تعمل الصفحتان عبر HTTPS دون تسجيل دخول. تحقّق باستخدام `npm run check:store:live`. لا تُرسل مفاتيح أو بيانات دخول.
