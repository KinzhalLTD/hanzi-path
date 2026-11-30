# Replit order 3 – Arabic culture side: legends, characters, history, Saudi culture, classics, kitchen, calendar, games

Paste into Replit Agent after orders 1 and 2 are finished and reported. It gives the Arabic course (Chinese speakers learning Arabic) the same depth as the Chinese course's culture, kitchen, festivals, idioms and games.

```
GOAL
Give the Arabic course (S.course='ar', Chinese interface) a culture side as rich as the Chinese course's: Arabic legends, legendary characters, a brief old history of Arabia, Saudi culture (Saudi Arabia only), the Arabic classics, proverbs, a Saudi kitchen, a Hijri and Saudi calendar, and Arabic/Saudi games. Every card also teaches Arabic: a short vowelled reading with audio, key words and a quiz. Keep the Chinese course and everything from orders 1 and 2 unchanged.

CONTEXT
1. Read CLAUDE.md first. Reuse the Chinese side's engines and screen patterns, do not copy-paste them:
   - culture chapters and cards: hp/src/culture.js (SCREENS.culture / SCREENS.section), data style in hp/src/culture_data.js and culture_legends.js
   - recipes: SCREENS.recipe in culture.js
   - games: GAME.* in hp/src/games1.js and games2.js, list in SCREENS.games (screens.js)
   - festivals and calendar: hp/src/festivals.js
   - bookmarks and search: hp/src/flex.js (bmBtn/bmBind, global search index)
   New code goes in hp/src/ar_culture.js and hp/src/ar_games.js (add both to the module order in build_hp.py). Data comes from TSV files through a build script into a d-arcult JSON block read with __lazy.
2. Build: bash scripts/build.sh (must print "build OK"), then: cd mobile && npm run sync-web
3. No AI features (the owner's decision). Computer opponents in board games are ordinary game logic and are fine.

CONTENT RULES (apply to every phase)
1. Language: card bodies in natural Simplified Chinese (80–150 characters). Arabic is always fully vowelled and passes python3 -I scripts/ar_harakat_check.py (errors 0).
2. Each card teaches Arabic:
   - a 2–4 sentence Arabic reading at A2 level, vowelled, with audio, a transliteration toggle and the Chinese translation;
   - 3 key words (Arabic = Chinese);
   - one quiz question with 3 options, where the right answer is not the longest option.
3. Scope:
   - "Saudi culture" means Saudi Arabia only: no other countries' customs presented as Saudi.
   - Legends, characters and classics come from the Arabian Peninsula and classical Arabic literature.
4. Accuracy and respect:
   - Every card has a source URL. Prefer UNESCO, the Saudi Ministry of Culture, the Saudi Press Agency, Diriyah Gate, the Royal Commission for AlUla, or Britannica.
   - Religion is factual and respectful. Never depict prophets, companions or religious figures in images.
   - Legends are labelled as legends. No sectarian or political topics, and no maps with borders.
   - A popular saying that is not authentically attributed (e.g. «اُطْلُبُوا الْعِلْمَ وَلَوْ فِي الصِّينِ») is labelled "popular saying" (流行说法), never as a hadith.
5. Quotes from classical poetry and prose (all pre-1929, public domain): at most 2 lines per card, vowelled, with a Chinese translation.
6. Images:
   - Icons: the owner's Canva icon set (Dec 2026) in art/ar_icons/ – one 512 px PNG per icon, cut from the Canva sheet (Canva media id MAHcbWpqtXU): calendar (crescent + lantern), classics (open book), saudi (dallah + cup), history (Najdi fort + palm), people (tent), legends (eye), proverbs (scroll), kitchen (pot), camel, mancala, siga, riddles (question lantern), letters (letter tiles), dialogue (speech bubbles), speak (microphone), place (target). Use them for chapter covers, game tiles, Learn-screen doors and card headers; convert to WebP and keep each under 40 KB.
   - Other illustrations: SVG drawn in code in the same palette (Sadu-pattern borders, Najdi mud-brick and palm motifs).
   - Optionally photos from Wikimedia Commons with a CC0/CC BY/CC BY-SA licence, credited on an About/Credits screen (author, licence, link). No other generated images, and no photos of identifiable private people.
   - Colours only through theme tokens in styles.css. Add tokens --sadu-red, --sadu-black, --najd-clay, --palm, --sand, each with a dark and a light value.
7. Fonts: Noto Naskh Arabic for Arabic text, Aref Ruqaa for handwritten-style headings, Reem Kufi (SIL OFL) for chapter titles. Embed the Arabic range only.
8. Content lives in content/ar_culture/*.tsv. Each file gets a header line describing its format:
   - chapter line: @chapter|key|title zh|title ar|subtitle zh|icon
   - card line: #card|key|title zh|title ar|body zh|reading ar|reading zh|words (ar=zh;ar=zh;ar=zh)|quiz zh|right|wrong 1|wrong 2|source url
   Build and validate with python3 -I scripts/ar_culture_build.py "$PWD" (must print "errors 0"). Card keys are stable ids in content/ar_culture_ids.json: append only, never renumber.
9. Add every reading, key word, proverb, recipe step and riddle to the voice corpus (scripts/voice_corpus.py, lang 'ar'), then commit content/voice/corpus.json. Do not record; I run scripts/voice_cloudshell.sh.

PHASE 9 – NAVIGATION, LEGENDS, LEGENDARY CHARACTERS, BRIEF HISTORY (stop and report)
1. Arabic-course tab bar, mirroring the Chinese side:
   - 学习: path, letters, vowel marks, grammar, dialogues
   - 词典: the Arabic–Chinese dictionary of all course words; search by Chinese, Arabic with or without vowel marks, or transliteration; filter by level
   - 文化: the culture hub
   - 游戏
   - 我的
2. Culture hub (route arculture): chapter tiles with an SVG cover, progress (cards read / quizzes passed), bookmarks ☆, and a "card of the day" on the Arabic home screen.
3. Chapter 传说 · أساطير وحكايات (10 cards):
   - زَرْقَاءُ الْيَمَامَةِ (the woman who saw an army three days away)
   - حَرْبُ الْبَسُوسِ
   - دَاحِسُ وَالْغَبْرَاءُ
   - تَغْرِيبَةُ بَنِي هِلَالٍ (from Najd)
   - the legend of the first Arabian horses (الْخَيْلُ الْعَرَبِيَّةُ)
   - الْعَنْقَاءُ (and the saying الْغُولُ وَالْعَنْقَاءُ وَالْخِلُّ الْوَفِيُّ)
   - الْغُولُ in folk tales
   - إِرَمُ ذَاتُ الْعِمَادِ (the lost city, as heritage legend)
   - سَيْفُ بْنُ ذِي يَزَنَ (folk epic)
   - سُوقُ عُكَاظٍ legends of the poets
4. Chapter 传奇人物 · شَخْصِيَّاتٌ أُسْطُورِيَّةٌ (10 cards): حَاتِمٌ الطَّائِيُّ (generosity, Ha'il), عَنْتَرَةُ بْنُ شَدَّادٍ, قَيْسُ بْنُ الْمُلَوَّحِ «مَجْنُونُ لَيْلَى» (Najd), اِمْرُؤُ الْقَيْسِ, الْخَنْسَاءُ, السَّمَوْأَلُ (أَوْفَى مِنَ السَّمَوْأَلِ), الزِّيرُ سَالِمٌ, زَرْقَاءُ الْيَمَامَةِ, جُحَا (with 5 short funny Juha stories as mini readings), اِبْنُ بَطُّوطَةَ (who travelled to China).
5. Chapter 简史 · تَارِيخٌ مُوجَزٌ (14 cards, brief and old):
   - rock art of Ha'il and Hima
   - Tarut and Dilmun trade in the Eastern Province
   - the frankincense road
   - Dedan and Lihyan at AlUla
   - the Nabataeans and Hegra
   - Qaryat al-Faw and Kindah
   - Souq Okaz
   - the rise of Islam in Makkah and Madinah (factual)
   - Arabic becomes a world language and the House of Wisdom
   - paper reaches the Arabs from China (after 751)
   - Arab merchants in Guangzhou and Quanzhou
   - the First Saudi State, Diriyah 1727 (Founding Day)
   - the Second Saudi State 1824 and unification as the Kingdom in 1932
   - oil found at Dammam Well No. 7 in 1938
6. A timeline view across the history cards, with dates on both the Gregorian and the Hijri calendar.

PHASE 10 – SAUDI CULTURE, CLASSICS, PROVERBS (stop and report)
1. 沙特文化 · الثَّقَافَةُ السُّعُودِيَّةُ, six chapters:
   a) 待客之道 hospitality (6): Saudi coffee with cardamom, دَلَّة and فِنْجَان etiquette (shaking the cup), dates, the مَجْلِس, oud and bakhoor, greeting customs.
   b) 十三个地区 the 13 regions (13 cards): الرِّيَاضُ، مَكَّةُ الْمُكَرَّمَةُ، الْمَدِينَةُ الْمُنَوَّرَةُ، الْقَصِيمُ، الْمِنْطَقَةُ الشَّرْقِيَّةُ، عَسِيرٌ، تَبُوكُ، حَائِلٌ، الْحُدُودُ الشَّمَالِيَّةُ، جَازَانُ، نَجْرَانُ، الْبَاحَةُ، الْجَوْفُ. Each card: capital, landscape, a famous dish, a famous product, one local phrase.
   c) 世界遗产 heritage (8):
      - الْحِجْرُ 2008
      - حَيُّ الطُّرَيْفِ in Diriyah 2010
      - جُدَّةُ التَّارِيخِيَّةُ 2014
      - rock art in Ha'il 2015
      - الْأَحْسَاءُ oasis 2018
      - حِمَى 2021
      - عُرُوقُ بَنِي مُعَارِضٍ 2023
      - الْفَاوُ 2024
      Check each year against UNESCO before writing.
   d) 服饰与手工 dress and crafts (6): ثَوْبٌ وَشِمَاغٌ وَعِقَالٌ، الْبِشْتُ، الْعَبَاءَةُ، السَّدُو، الْقَطُّ الْعَسِيرِيُّ، palm-frond weaving الْخُوصُ.
   e) 艺术与传统 arts (7): الْعَرْضَةُ السُّعُودِيَّةُ, الْمِزْمَارُ, Nabati poetry, Arabic calligraphy, falconry الصِّقَارَةُ, camels and camel racing, the Arabian horse.
   f) 日常生活 everyday Saudi Arabia for Chinese visitors (6): greetings and the right hand, the majlis and shoes, Saudi dialect phrases (يَا هَلَا، وِشْ لَوْنَكْ، زَيْنٌ، يُعْطِيكَ الْعَافِيَةَ، إِنْ شَاءَ اللّٰهُ) shown next to the standard Arabic, the weekend and working week, eating together, dress etiquette for visitors.
2. 经典 · رَوَائِعُ الْأَدَبِ الْعَرَبِيِّ (10 cards): الْمُعَلَّقَاتُ, اِمْرُؤُ الْقَيْسِ «قِفَا نَبْكِ», الْمُتَنَبِّي, كَلِيلَةٌ وَدِمْنَةُ (with 3 short fables as readings), أَلْفُ لَيْلَةٍ وَلَيْلَةٌ (note that Aladdin's story is set in China), سِنْدِبَادُ الْبَحْرِيُّ, الْجَاحِظُ «الْبُخَلَاءُ», رِحْلَةُ ابْنِ بَطُّوطَةَ, حَيُّ بْنُ يَقْظَانَ, the grammarians سِيبَوَيْهِ and الْخَلِيلُ بْنُ أَحْمَدَ (Arabic metre).
3. 谚语 · أَمْثَالٌ: 60 proverbs in content/ar_culture/proverbs.tsv. Fields: proverb vowelled | literal Chinese | meaning in Chinese | the matching Chinese chengyu if there is a real one (e.g. رُبَّ ضَارَّةٍ نَافِعَةٌ ≈ 塞翁失马, الْوَقْتُ كَالسَّيْفِ ≈ 一寸光阴一寸金) | example sentence | source. Show a "proverb of the day" on the Arabic home screen.

PHASE 11 – SAUDI KITCHEN AND CALENDAR (stop and report)
1. 沙特厨房 · الْمَطْبَخُ السُّعُودِيُّ: 10 recipes in the same format as the Chinese side's RECIPES (ingredients with amounts, steps, timer per step, photo or SVG):
   - كَبْسَةُ الدَّجَاجِ (the national dish)
   - الْجَرِيشُ
   - الْمَرْقُوقُ
   - الْمَطَازِيزُ
   - الْحَنِينِيُّ
   - الْمَعْصُوبُ
   - السَّلِيقُ
   - الْمُطَبَّقُ
   - اللُّقَيْمَاتُ
   - الْكُلَيْجَا
   - plus how to make Saudi coffee (الْقَهْوَةُ السُّعُودِيَّةُ)
   Each recipe teaches its ingredient words and cooking verbs (قَطَّعَ، طَبَخَ، قَلَى، خَلَطَ، أَضَافَ، غَلَى) with audio and a "kitchen words" quiz. Every recipe is halal.
2. 节日与日历 · التَّقْوِيمُ: mirror hp/src/festivals.js.
   - Hijri dates from Intl.DateTimeFormat('zh-CN-u-ca-islamic-umalqura'), with a fallback if unsupported.
   - Next-event countdown for: Ramadan, Eid al-Fitr, Eid al-Adha, the Hijri New Year, Founding Day (22 February), Flag Day (11 March), National Day (23 September).
   - Each event has a card with greetings (رَمَضَانُ كَرِيمٌ، عِيدٌ مُبَارَكٌ، كُلُّ عَامٍ وَأَنْتُمْ بِخَيْرٍ), customs, vocabulary and audio.
   - Show the Hijri date next to the Gregorian date in the Arabic home screen header.

PHASE 12 – GAMES (stop and report)
Add six games to ar_games.js. Each is listed in the 游戏 tab with rules in Chinese, uses the same game shell as the Chinese side (score, coins, best result, haptics, sounds), and works offline. The first 2 games are free; the rest need PRO.
1. الْمِنْقَلَةُ (mancala): two players or against the computer, 3 levels; counting words in Arabic as the seeds are sown.
2. السِّيجَةُ (siga, the traditional Arabian stone game): against the computer.
3. حَزَازِيرُ (Arabic riddles, like the Chinese side's lantern riddles): 40 riddles with a Chinese hint and the answer word taught.
4. أَكْمِلِ الْمَثَلَ (complete the proverb): built from proverbs.tsv.
5. اِبْنِ الْكَلِمَةَ (build the word): drag the root letters, e.g. ك ت ب, into patterns to make كِتَابٌ، كَاتِبٌ، مَكْتَبٌ، مَكْتَبَةٌ; teaches roots and patterns, 30 roots.
6. سِبَاقُ الْهِجْنِ (camel race): each right answer to a quick word question moves your camel forward against two computer camels; 3 tracks (A1, A2, B1 words).

PHASE 13 – POLISH, REVIEW, TESTS (stop and report)
1. Make it look premium:
   - chapter covers and card headers use the SVG style;
   - a Sadu-pattern divider between sections;
   - a short entrance animation (respect "reduce motion");
   - a full-screen "story mode" for legends and classics (swipe pages, read-along highlight with audio);
   - check both dark and light themes with python3 scripts/audit_theme.py → hard {'dark': 0, 'light': 0}.
2. Add the new content to global search and to bookmarks (☆ on every card, recipe, proverb and game).
3. Free plan: the first chapter of each section (传说, 人物, 历史, 沙特文化, 经典), 3 recipes, 2 games, all calendar cards. Everything else needs the Arabic-course PRO (S.proAr, entitlement pro_ar, separate from the Chinese course; only from the native {type:'pro', active, ar} message).
4. Review export: extend scripts/ar_review_export.py to write docs/review/arabic_culture.csv (every card, proverb, recipe and riddle with its source) for a native Arabic reviewer, a native Chinese reviewer and a Saudi culture reviewer.
5. New test scripts/test_ar_culture.py on mobile/assets/web/hanzi-path.html at 390x844. It must:
   - open every chapter and one card per chapter, pass one quiz, open one recipe with a timer, and the calendar;
   - play each of the 6 games to a result;
   - bookmark a card and find it in search;
   - check no console errors, no horizontal scroll, no clipped Arabic, and that every visible UI string is Chinese;
   - print errors [].
6. Run and fix until all pass:
   - python3 -I scripts/ar_culture_build.py "$PWD" → errors 0
   - python3 -I scripts/ar_harakat_check.py on all new content → errors 0
   - scripts/test_arabic.py, scripts/test_ar_culture.py
   - python3 scripts/regress.py hp/dist/hanzi-path.html /tmp/r.png
   - scripts/test_flex.py, test_iap.py, test_theme.py
   - cd mobile && npm run check:store && npx expo export --platform ios
7. Update CLAUDE.md with the new files, routes, scripts and tests.

GUARDRAILS
- Commit before each phase.
- Do not change the Chinese course, its culture data, content/word_ids.json, content/sector_ids.json, grammar keys, prices, product ids, the bundle id or app versions.
- Do not edit mobile/ios/, mobile/src/voicePacks.js or the voice packs by hand.
- No secrets in code. No AI features. Do not rebuild from scratch or delete files without asking me.

REPORT BACK AFTER EACH PHASE
Files created and changed, card/recipe/proverb/riddle counts per chapter, test output verbatim, cards without a source, anything skipped and why, and the steps I must do myself.
```

## Totals

| Section | Content |
|---|---|
| Legends | 10 cards |
| Legendary characters | 10 cards (+5 Juha stories) |
| Brief history | 14 cards + timeline |
| Saudi culture | 46 cards in 6 chapters (hospitality, 13 regions, UNESCO heritage, dress and crafts, arts, everyday life) |
| Classics | 10 cards (+3 Kalila wa Dimna fables) |
| Proverbs | 60, with Chinese chengyu matches |
| Kitchen | 10 Saudi recipes + Saudi coffee |
| Calendar | Hijri (Umm al-Qura) + 7 Saudi/Islamic occasions |
| Games | 6: mancala, siga, riddles, complete the proverb, build the word, camel race |
| **Total cards** | **90** (the Chinese side has 91) |
