# Hanzi Path website and legal pages — publisher handoff

**Nothing in this folder deploys or changes a live service.** The `hanzi-path/` folder contains the generated app homepage and full policy pages in English, Arabic (right-to-left) and Simplified Chinese. It uses `scripts/legal.cjs`, the same source as the full policies bundled offline under **Me → Legal & support**. The publisher's existing apps directory and support page are linked, not replaced by this handoff.

Approve the text against the existing Firebase account project's actual data use, retention and deletion before publishing.

## Exact publication paths

| File in this folder | Public URL |
|---|---|
| `hanzi-path/index.html` | `https://kinzhal.space/hanzi-path/` (App Store marketing URL) |
| `hanzi-path/privacy/index.html` | `https://kinzhal.space/hanzi-path/privacy/` (App Store privacy policy URL) |
| `hanzi-path/terms/index.html` | `https://kinzhal.space/hanzi-path/terms/` (Terms of Use) |

Support URL is `https://kinzhal.space/hanzi-path/support/`; publisher app directory is `https://kinzhal.space/apps/`. Support email remains `it@kinbss.org`; WhatsApp remains an optional separate contact.

Regenerate with `npm run check:store` (also writes the in-app copies to `artifacts/hanzi-path/public/legal/`). Never edit the HTML by hand: `npm run check:store:live` compares the live pages byte-for-byte with these files.

## Netlify + Git steps

1. Open the existing Netlify project for `kinzhal.space`. Note the connected repository, production branch, base directory and publish directory (`netlify.toml` may set them). Do not change them.
2. Compare the generated `hanzi-path` pages with the existing live site first; do not overwrite unrelated routes. For an approved replacement, copy the folder into the static-assets source (for Vite/Astro usually `public/hanzi-path/`; for plain static hosting `<publish-directory>/hanzi-path/`). Preserve the existing `/apps/` and `/hanzi-path/support/` pages.
3. Merge `netlify-headers.txt` into the website's existing `_headers` source. If none exists, create it in the static-assets source and verify the build copies it to `<publish-directory>/_headers`. Do not replace existing headers or `netlify.toml`.
4. Run the website build. Confirm the output contains `hanzi-path/index.html`, `hanzi-path/privacy/index.html`, `hanzi-path/terms/index.html` and `_headers`.
5. Commit on a review branch, open a pull request and check all three pages in the Deploy Preview. Verify none is replaced by an SPA fallback or forced redirect.
6. After approving the text, merge into the production branch so Netlify deploys. This publishes the pages; no agent has done this for you.
7. After the production deploy, run the live check below. A Deploy Preview is not production evidence.

`firebase-headers.json` is only an alternative for a Firebase Hosting site and is not needed on Netlify.

## Verify after publishing

1. Run `npm run check:store:live`. It checks, without login: the homepage and both legal pages return `200` over HTTPS and match these files exactly; the support page and apps directory are reachable; `kinbss.org` publishes MX records; and Apple's public lookup lists the bundle (absence is expected before first release). A reachable page with different policy text is not a consistency pass.
2. Open all three pages in Safari with no session. Check the three languages, the support email link and Apple's standard EULA link on the Terms page.
3. Confirm `it@kinbss.org` and the WhatsApp contact are monitored and available to App Review.
4. Enter the Privacy Policy URL and marketing URL in App Store Connect and verify them from the product page preview. Keep Apple's standard EULA unless the publisher adopts a custom licence.

## تعليمات النشر

الروابط المعتمدة الآن هي `https://kinzhal.space/hanzi-path/` و`/hanzi-path/privacy/` و`/hanzi-path/terms/` و`/hanzi-path/support/` ودليل التطبيقات `/apps/`. قارن النسخ المولّدة بالموقع الحالي قبل أي استبدال معتمد، وحافظ على صفحات الدعم والتطبيقات القائمة. يجب أن تعمل الروابط عبر HTTPS دون تسجيل دخول. النص الكامل موجود داخل التطبيق باللغات الثلاث. تحقّق باستخدام `npm run check:store:live`؛ لا تُرسل مفاتيح أو بيانات دخول.
