# Hanzi Path website and legal pages — publisher handoff

**Nothing in this folder deploys or changes a live service.** The `hanzipath/` folder is a complete, dependency-free static mini-site in English, Arabic (right-to-left) and Simplified Chinese. It is generated from `scripts/legal.cjs`, the same source as the full Privacy Policy and Terms of Use that are bundled inside the app and readable offline under **Me → Legal & support**.

Approve the text against the existing Firebase account project's actual data use, retention and deletion before publishing.

## Exact publication paths

| File in this folder | Public URL |
|---|---|
| `hanzipath/index.html` | `https://kinzhal.space/hanzipath/` (App Store marketing URL) |
| `hanzipath/privacy.html` | `https://kinzhal.space/hanzipath/privacy.html` (App Store privacy policy URL) |
| `hanzipath/terms.html` | `https://kinzhal.space/hanzipath/terms.html` (Terms of Use, linked in-app and in the description) |

Support URL stays `https://wa.me/966547245934`; support email is `it@kinbss.org`.

Regenerate with `npm run check:store` (also writes the in-app copies to `artifacts/hanzi-path/public/legal/`). Never edit the HTML by hand: `npm run check:store:live` compares the live pages byte-for-byte with these files.

## Netlify + Git steps

1. Open the existing Netlify project for `kinzhal.space`. Note the connected repository, production branch, base directory and publish directory (`netlify.toml` may set them). Do not change them.
2. Copy the whole `hanzipath` folder into the website's static-assets source (for Vite/Astro usually `public/hanzipath/`; for a plain static site `<publish-directory>/hanzipath/`).
3. Merge `netlify-headers.txt` into the website's existing `_headers` source. If none exists, create it in the static-assets source and verify the build copies it to `<publish-directory>/_headers`. Do not replace existing headers or `netlify.toml`.
4. Run the website build. Confirm the output contains `hanzipath/index.html`, `hanzipath/privacy.html`, `hanzipath/terms.html` and `_headers`.
5. Commit on a review branch, open a pull request and check all three pages in the Deploy Preview. Verify none is replaced by an SPA fallback or forced redirect.
6. After approving the text, merge into the production branch so Netlify deploys. This publishes the pages; no agent has done this for you.
7. After the production deploy, run the live check below. A Deploy Preview is not production evidence.

`firebase-headers.json` is only an alternative for a Firebase Hosting site and is not needed on Netlify.

## Verify after publishing

1. Run `npm run check:store:live`. It checks, without any login or app credentials: the website and both legal pages return `200` over HTTPS and match these files exactly; the WhatsApp support link resolves; `kinbss.org` publishes mail (MX) records for `it@kinbss.org`; and whether Apple's public lookup lists bundle `app.replit.hanzipath` (expected to be absent before release).
2. Open all three pages in Safari with no session. Check the three languages, the support email link and Apple's standard EULA link on the Terms page.
3. Confirm `it@kinbss.org` and the WhatsApp contact are monitored and available to App Review.
4. Enter the Privacy Policy URL and marketing URL in App Store Connect and verify them from the product page preview. Keep Apple's standard EULA unless the publisher adopts a custom licence.

## تعليمات النشر

انسخ مجلد `hanzipath` كاملًا إلى جذر موقع `kinzhal.space` العام دون تغيير أي محتوى آخر، فتصبح الروابط: `https://kinzhal.space/hanzipath/` و`/hanzipath/privacy.html` و`/hanzipath/terms.html`. يجب أن تعمل الصفحات عبر HTTPS دون تسجيل دخول. لا تعدّل الملفات يدويًا؛ النص نفسه موجود داخل التطبيق بالعربية والإنجليزية والصينية. تحقّق بعد النشر باستخدام `npm run check:store:live`. لا تُرسل مفاتيح أو بيانات دخول.
