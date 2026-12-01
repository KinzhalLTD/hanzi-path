# Replit order 1 – Arabic course for Chinese speakers (course choice, Chinese interface, alphabet + A1, voice, tests)

Paste into Replit Agent. Then, after Phase 4 is reported, paste order 2 (`docs/REPLIT_ARABIC_COURSE_2.md`).

```
GOAL
Add a second course to Hanzi Path: Chinese speakers learning Arabic (Modern Standard Arabic, فصحى), with a Simplified Chinese interface for that course. Keep the existing Chinese course for Arabic and English speakers exactly as it is: its screens, data, word ids, progress and prices must not change.

CONTEXT
1. This is a single-file HTML app bundled in an Expo app (mobile/). Source is hp/src/*.js. Never edit hp/dist/ or mobile/ios/ by hand.
2. Read CLAUDE.md, mobile/AGENTS.md and scripts/build_hp.py before changing anything. They hold the project rules, the module order and the data placeholders.
3. Build: bash scripts/build.sh (must print "build OK"), then: cd mobile && npm run sync-web
4. State lives in S (DEFAULT in hp/src/core.js). The interface language is S.lang ('ar' or 'en'). Screens are SCREENS.<route>, opened with go(route, params).
5. Large data must be emitted by build_hp.py as <script type="application/json" id="d-..."> blocks and read with __lazy. Never put large data in JS literals.
6. The app has no AI features. That is the owner's decision: do not add any (no chatbots, no generated explanations, no AI tutors).

PHASE 1 – COURSE CHOICE AND CHINESE INTERFACE (stop and report after this phase)
1. Add S.course: 'zh' (learn Chinese, the default for all existing users) or 'ar' (learn Arabic). Existing saved progress must load with S.course='zh' and nothing else changed.
2. Onboarding (screens.js onboard → onbAccount): the first screen gets three language buttons: العربية / English / 中文. Choosing 中文 sets S.lang='zh' and S.course='ar', then: 你想学什么？ (course) → 你的阿拉伯语水平？ (beginner / placement test) → the SAME account step as the Chinese course (reuse onbAccount, do not copy it), in Chinese: medallion ع, the title اَلْعَرَبِيَّةُ in Aref Ruqaa gold, "汉字之路 · 阿拉伯语课程", "创建你的账户", buttons 通过 Apple 继续 / 通过 Google 继续 / 以访客身份继续 (#guest), and "继续即表示你同意 使用条款 · 隐私政策" linking to LEGAL.terms / LEGAL.privacy. It is one Firebase account for both courses; each course keeps its own progress under that account. Choosing Arabic or English keeps today's flow. Me (我的) shows the account row (访客 → 登录 / 创建账户; signed in → name, 退出登录, 删除账户 – the existing account deletion flow, App Review 5.1.1(v)).
3. Add isZh() and a helper tx(ar,en,zh) in core.js. Wherever the code uses isAr()?a:b, S.lang='zh' must fall back to English, never to empty text or an error.
4. In Simplified Chinese (zh-Hans), translate every screen the Arabic course uses: onboarding, account step, tab bar, top bar, Arabic course screens, quiz screens, paywall, Me, settings, help/FAQ, privacy/terms links, certificates and notifications.
5. Me → Settings: add "Course" (学中文 / 学阿拉伯语) and "Interface language" (العربية / English / 中文). Switching keeps each course's progress separately.
6. Fonts: bundle Noto Naskh Arabic (print style) and Aref Ruqaa (everyday handwriting style), both SIL OFL, as @font-face with only the Arabic range, the same way build_hp.py embeds IBM Plex Sans Arabic. Never rely on Google Fonts or system fonts for Arabic learning text. Use it for Arabic learning text (words, sentences, letters) at 1.3× the normal size, with line-height 1.9 so harakat are never clipped. Chinese UI text uses system fonts: "PingFang SC","Noto Sans SC",sans-serif.
7. Arabic-course PRO, SEPARATE from the Chinese course's PRO (owner decision; same prices, no bundle):
   - Products (second App Store subscription group "Hanzi Path Arabic Pro"): space.kinzhal.hanzipath.ar.monthly, .ar.yearly, .ar.yearly.sale (the standing yearly offer the yearly button buys, shown as ~~regular~~ offer price only when that product exists). RevenueCat entitlement **pro_ar**; RevenueCat offering "arabic". Prices: identical to the Chinese course (monthly USD 9.99 base ≈ 37.45 SAR; yearly 421.20 SAR regular, 337 SAR offer).
   - Native (mobile/src/purchases.js, HanziBridge.js): add the three SKUs and load their localized prices and trial eligibility with the others; isPro = entitlement 'pro'; isProAr = entitlement 'pro_ar' (there is no Kinzhal Pass); an active team licence seat (checkOrg) also grants both. Send ONE message {type:'pro', active:isPro, ar:isProAr} to the page whenever either changes. Restore Purchases restores both.
   - Page: S.pro (Chinese course) and S.proAr (Arabic course) come ONLY from that native message, never from cloud sync or an imported progress code (add proAr to FX_KEEP in flex.js). Chinese-course locks check S.pro; Arabic-course locks check S.proAr. Neither unlocks the other.
   - Ads: hide ads while the learner is inside a course they have PRO for (Chinese course → S.pro, Arabic course → S.proAr); interstitial limits stay as they are.
   - Arabic paywall (S.lang==='zh', also reachable in Arabic/English): title "解锁全部阿拉伯语课程"; benefits (A1–B1 units, dialogues, unlimited speaking practice, all culture content, all games, gate tests and certificates, no ads in the Arabic course); a line "这是阿拉伯语课程的订阅，与中文课程的订阅分开。"; yearly preselected with the offer badge and per-month price; monthly; Restore Purchases; the Chinese auto-renew text (订阅会自动续期，除非在当前周期结束前至少 24 小时取消；可在 App Store 账户设置中管理或取消) with links to terms and privacy (App Review 3.1.2). The Chinese course paywall stays as it is but says it covers the Chinese course only.
   - Me → Subscriptions shows both: 中文课程 PRO and 阿拉伯语课程 PRO, each with status and "Manage subscription".
   - Every locked Arabic-course item (unit, dialogue, grammar point, culture card, recipe, game) opens the Arabic paywall; GA4 events paywall_view / purchase carry {course:'ar'|'zh'}.
   - Team licences (teams.js) unlock both courses; update their texts to say so. There is no Kinzhal Pass (removed by the owner).
   - Add the three products to npm run check:store and extend scripts/test_iap.py: S.proAr alone unlocks only the Arabic course, S.pro alone only the Chinese course, an active licence seat unlocks both, and an imported progress code never sets either.
8. Mainland China: Google services (Google sign-in, Firebase, AdMob, GA4) may be blocked there. Every network call must time out within 8 seconds and fail silently. Guest mode and all lessons must work fully offline. Keep both sign-in buttons for S.lang==='zh' (Google works for Chinese speakers outside mainland China), but if Google sign-in fails or times out, show "Google 登录暂时无法使用，请选择 Apple 或访客" and keep the learner on the account step.

PHASE 2 – ARABIC COURSE CONTENT AND SCREENS (stop and report after this phase)
1. Content files (new): content/ar/letters.tsv, content/ar/words_a1.tsv, content/ar/grammar_a1.tsv. Put each file's format in a header comment line.
   - letters.tsv: letter | name in Arabic | pinyin-style hint | isolated | initial | medial | final | sound explained in Chinese | example word fully vowelled | Chinese meaning
   - words_a1.tsv: id | unit | Arabic fully vowelled (every letter has its haraka) | Arabic without vowels | transliteration | Chinese meaning | part of speech | gender | plural (vowelled) | root (3 letters) | example sentence vowelled | sentence in Chinese
   - grammar_a1.tsv: key | title zh | pattern | explanation zh | 3 examples (Arabic vowelled | Chinese) | common mistake (wrong | right)
2. Scope for this phase:
   - Alphabet module: 28 letters, the 4 letter forms, long vowels, sun and moon letters, taa marbuta, hamza basics.
   - Vowel-marks lesson (route arharakat, right after the alphabet): fatha ـَ, damma ـُ, kasra ـِ, sukun ـْ, shadda ـّ, tanwin kasr ـٍ, tanwin damm ـٌ, tanwin fath ـً. For each: Chinese name (开口符, 合口符, 齐齿符, 静符, 叠音符, 鼻音符), where it is written, the sound, the mark on ب (بَ بُ بِ بْ بَّ بٍ بٌ بًا) with audio, and 2 example words with audio. A grid of all eight on ب, a note that tanwin means "a/one" and disappears after الْ (كِتَابٌ / الْكِتَابُ), pause reading (-un/-in silent, -an read ā), and a 6-question quiz.
   - Level A1: 300 words in 30 units of 10 (greetings, numbers, family, food, home, time, city, work, travel, shopping…).
   - 20 grammar points (pronouns, nominal sentence, idafa, adjective agreement, definite article, present and past verb basics, negation, questions, numbers 1–10).
3. Keep the content in the TSV files, written for Chinese learners. It must be checked by a native Arabic speaker and a native Chinese speaker before release, so add scripts/ar_review_export.py that writes docs/review/arabic_course.csv for them.
4. New validation script scripts/ar_build.py. It must print "errors 0" and fail if: an Arabic word or sentence lacks harakat, an id repeats, a field is empty, or a Chinese field has Traditional characters. Ids go in content/ar_ids.json and must never be renumbered (progress is stored by id).
5. New module hp/src/arabic.js (add it to the module order in build_hp.py; data block d-ar via a new placeholder __AR__). Routes:
   - arhome: path map of the alphabet + A1 units, streak, review due.
   - arletters and arletter: a letter card showing the four forms, audio, example word, and a writing pad: the learner traces over the grey glyph drawn on a canvas with the bundled font (wait for document.fonts.load before drawing), with a baseline guide; pass when 70% of the outline is covered. Two switches: style 誊写体 Naskh / 手写体 Ruqʿah, and target 字母 (the letter) / 单词 (the example word, scaled to fit). Under the pad, show the example word in both fonts with a one-line note on where each style is used.
   - arunit and arlesson: word intro cards (Arabic vowelled, transliteration toggle, Chinese meaning, root, plural, audio), then exercises.
   - argrammar and arpoint: grammar points with examples you can hear.
6. Exercises: reuse the existing quiz engine (runQuiz in learn.js) and spaced-repetition boxes, with these kinds:
   - Arabic → Chinese meaning
   - Chinese → Arabic word
   - listen and choose
   - choose the missing haraka
   - letter form (initial/medial/final)
   - build the sentence (tap words right to left)
   Arabic text is always dir="rtl"; Chinese text dir="ltr"; mixed chips dir="auto".
7. Free plan: alphabet + first 5 A1 units. Arabic-course PRO (S.proAr, entitlement pro_ar – separate from the Chinese course, see Phase 1 item 7) unlocks everything. S.proAr comes only from the native {type:'pro', active, ar} message.

PHASE 3 – ARABIC VOICE (stop and report after this phase)
1. Extend scripts/voice_corpus.py so it also collects every Arabic word, letter name and sentence, tagged lang 'ar' (Google Chirp 3 HD Arabic voice, language ar-XA), and send the vowelled text so pronunciation is right.
2. say(text,{lang:'ar'}) in voice.js plays the bundled clip if present, otherwise the best installed Arabic system voice (prefer ar-SA). Slow speed must work.
3. Pronunciation rules (copy them from scripts/ar_voice_preview.py and the preview):
   - Spoken text = display text with " / " turned into "، ", tatweel (ـ) removed and marks in Unicode NFC order. Use the same normalised text as the clip key everywhere, or clips will not be found.
   - Keep two readings where they differ: the normal reading (pausal: كِتَابٌ → kitāb at the end of a sentence) and the full reading used by the vowel-marks lesson (كِتَابٌ → kitābun), stored under the key "full:<text>".
   - Send Chirp 3 HD custom pronunciations (IPA) for lone syllables (بَ ba, بُ bu, بِ bi, بْ ʔab, بَّ ʔab.ba, بٍ bin, بٌ bun, بًا ban), for tanwin endings in the full reading, and for words with the dagger alif (هٰذَا haːðaː, هٰذِهِ haːðihi). Fall back to plain text if the API refuses them.
   - Device voices read a lone بْ or بَّ as a letter name: speak أَبْ and أَبَّ instead.
   - Run python3 -I scripts/ar_harakat_check.py on every content file (errors 0): it finds letters without vowel marks, two vowels on one letter, shadda without a vowel, tanwin in the middle of a word, الْ without sukun before a moon letter, Persian ی/ک, and tatweel in spoken text.
4. Do not run the recording yourself. The owner runs bash scripts/voice_cloudshell.sh in Google Cloud Shell.

PHASE 4 – TESTS, STORE, REPORT
1. New test scripts/test_arabic.py on mobile/assets/web/hanzi-path.html, using Playwright at 390x844. It must cover: onboarding in 中文 → guest → arhome → one letter → one lesson → one quiz. Check: no console errors, no horizontal scroll, Arabic text not clipped, every visible string in Chinese, and the progress survives a reload. Must print errors [].
2. Run and fix until all pass:
   - python3 scripts/regress.py hp/dist/hanzi-path.html /tmp/r.png
   - scripts/test_learn.py, test_flex.py, test_iap.py, test_ads.py, test_theme.py (see CLAUDE.md for their arguments)
   - python3 scripts/audit_theme.py mobile/assets/web/hanzi-path.html /tmp/t (must print hard {'dark': 0, 'light': 0})
   - cd mobile && npm run check:store && npx expo export --platform ios
3. Update CLAUDE.md with the new course, its files, routes, scripts and tests.

GUARDRAILS
- Commit (checkpoint) before each phase.
- Do not rebuild the app from scratch, change framework, or delete files without asking me.
- Do not change content/word_ids.json, content/sector_ids.json, existing grammar keys, prices, product ids, the bundle id or app.json versions.
- Do not edit mobile/src/voicePacks.js or the voice packs by hand.
- No secrets in code; use Replit Secrets.
- No AI features.

REPORT BACK AFTER EACH PHASE
Files created and changed, the test output verbatim, anything skipped and why, and the steps I must do myself.
```
