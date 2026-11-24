# Hanzi Path legal pages — publisher handoff

**Draft for publisher approval. Nothing in this folder deploys or changes a live service.** Both files are standalone HTML in English and Arabic. The in-app copy uses the same source. Approve the text against the existing Firebase account project’s actual data use, retention and deletion before publishing.

## Exact publication paths

| File | Existing URL in the app and listing |
|---|---|
| `privacy.html` | `https://hanzi-path-64170.web.app/privacy.html` |
| `terms.html` | `https://hanzi-path-64170.web.app/terms.html` |

Generate the files with `npm run check:store`. They are written to `artifacts/hanzi-path/public/legal/`. The owner should copy **only these two files** into the root of the existing site's public content, without replacing any other content or deployment settings. For Firebase Hosting, use the existing project, site/target and public directory; stage and review the difference before releasing. `firebase-headers.json` is a **merge example** for those exact paths, not a full `firebase.json`. For another host, apply the same headers to these two responses where practical.

Keep anonymous HTTPS access. Do not route either path to the app, a sign-in page, or a site-wide fallback. A clean host change needs explicit approval of the final URLs before the app, store listing and reviewer notes change together. `kinzhal.space` is the source for the bundle ID; this is not approval to move the legal pages there.

## Verify after the publisher publishes

1. Run `npm run check:store:live`. Both legal URLs must return `200` over HTTPS and match the candidate’s bilingual files, with no sign-in. Source changes, CMS wrappers or HTML rewrites will not match the check; use the supplied files unchanged, or reconcile the approved publication with the in-app copy before signing the release.
2. Open both pages on Safari with no session. Check both languages, legibility, the support email link and Apple’s standard EULA link on the Terms page.
3. Open `https://wa.me/966547245934` without a prior login. Confirm with the publisher that the contact and `it@kinbss.org` are monitored and available to reviewers. If needed, have the publisher approve a no-login support page before replacing the store URL.
4. Enter the public Privacy Policy URL in App Store Connect and verify it from the product preview. Keep the separate Terms URL in-app and in the review notes. Keep Apple’s standard EULA unless the publisher explicitly adopts a custom license.

## تعليمات النشر

الصفحتان مسودتان للمراجعة. بعد اعتماد النص بالعربية والإنجليزية، ينشر مالك الموقع ملفَّي `privacy.html` و`terms.html` في المسارين الموضحين أعلاه على الموقع الحالي، دون تغيير أي محتوى آخر. يجب أن تعمل الصفحتان عبر HTTPS دون تسجيل دخول. تحقّق باستخدام `npm run check:store:live`. لا تُرسل مفاتيح أو بيانات دخول، ولا تغيّر رابطَي المتجر والتطبيق إلا بعد اعتماد الروابط الجديدة.
