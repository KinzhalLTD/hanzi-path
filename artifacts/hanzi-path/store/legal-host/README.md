# Hanzi Path legal pages — publisher handoff

**Draft for publisher approval. Nothing in this folder deploys or changes a live service.** Both files are standalone HTML in English and Arabic. The in-app copy uses the same source. Approve the text against the existing Firebase account project’s actual data use, retention and deletion before publishing.

## Exact publication paths

| File in the handoff | Prepared URL on the publisher-selected host |
|---|---|
| `hanzi-path/privacy.html` | `https://kinzhal.space/hanzi-path/privacy.html` |
| `hanzi-path/terms.html` | `https://kinzhal.space/hanzi-path/terms.html` |

Generate the files with `npm run check:store`. They are written to `artifacts/hanzi-path/public/legal/`. The publisher confirmed the website uses **Netlify and Git**. Keep the website repository separate from the mobile app; upload no app source, client settings or secrets to the website.

## Netlify + Git steps

1. Open the existing Netlify project for `kinzhal.space`. In its build settings, note the connected repository, production branch, base directory and publish directory; `netlify.toml` may supply these settings. Do not change them.
2. Download and extract the handoff. Copy the `hanzi-path` folder into the website repository's static-assets source. For Vite or Astro this is usually `public/hanzi-path/`; for a plain static site use `<publish-directory>/hanzi-path/`. Use the actual project's convention, not an assumed folder.
3. Merge the provided `netlify-headers.txt` blocks into the website's existing `_headers` source. If none exists, create it in the static-assets source. Verify the build copies it to `<publish-directory>/_headers`. Do not replace existing headers or `netlify.toml`.
4. Run the website's existing build. Confirm the final output contains `hanzi-path/privacy.html`, `hanzi-path/terms.html`, and `_headers` at the publish root. Do not commit generated output unless that is how this website is already deployed.
5. Commit only the new legal pages and merged header changes on a review branch; open a pull request. Check both pages in the Netlify Deploy Preview, in English and Arabic. Verify neither is replaced by an SPA fallback or a forced redirect. Do not add a new site-wide redirect.
6. After approving the legal text, merge into the website's configured production branch to let its existing Netlify integration deploy. This publishes the pages publicly; no agent has done this on your behalf.
7. After Netlify reports a successful production deployment, check the exact `kinzhal.space` URLs below. A successful Deploy Preview is not production evidence.

The archive contains `hanzi-path/` and `netlify-headers.txt`. The earlier Firebase header example is not needed for this Netlify site.

The publisher selected `kinzhal.space` for these pages and confirmed this is a first release. Keep anonymous HTTPS access. Do not route either path to the app, a sign-in page, or a site-wide fallback. The prepared URLs are synchronized in the app, store listing and reviewer notes; they are not yet live.

## Verify after the publisher publishes

1. Run `npm run check:store:live`. Both legal URLs must return `200` over HTTPS and match the candidate’s bilingual files, with no sign-in. Source changes, CMS wrappers or HTML rewrites will not match the check; use the supplied files unchanged, or reconcile the approved publication with the in-app copy before signing the release.
2. Open both pages on Safari with no session. Check both languages, legibility, the support email link and Apple’s standard EULA link on the Terms page.
3. Open `https://wa.me/966547245934` without a prior login. Confirm with the publisher that the contact and `it@kinbss.org` are monitored and available to reviewers. If needed, have the publisher approve a no-login support page before replacing the store URL.
4. Enter the public Privacy Policy URL in App Store Connect and verify it from the product preview. Keep the separate Terms URL in-app and in the review notes. Keep Apple’s standard EULA unless the publisher explicitly adopts a custom license.

## تعليمات النشر

الصفحتان مسودتان للمراجعة. بعد اعتماد النص بالعربية والإنجليزية، ينشر مالك موقع `kinzhal.space` ملفَّي `privacy.html` و`terms.html` داخل مجلد `hanzi-path` في جذر الموقع العام، دون تغيير أي محتوى آخر. يجب أن تعمل الصفحتان عبر HTTPS دون تسجيل دخول. تحقّق باستخدام `npm run check:store:live`. لا تُرسل مفاتيح أو بيانات دخول.
