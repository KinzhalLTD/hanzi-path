# Replit order 2 – Arabic course A2 and B1 (+ speaking practice)

Paste into Replit Agent only after order 1 (Phases 1–4: course choice, Chinese interface, alphabet + A1, Arabic voice, tests) is finished and reported.

```
GOAL
Extend the Arabic course for Chinese speakers (S.course='ar') from A1 to A2 and B1 (CEFR), and add voiced dialogues, level gate tests, certificates and speaking practice. Keep everything built in order 1 and the whole Chinese course exactly as they are.

CONTEXT
1. Read CLAUDE.md first (rules, build and tests), then hp/src/arabic.js, scripts/ar_build.py and content/ar/*.tsv from order 1.
2. Build: bash scripts/build.sh (must print "build OK"), then: cd mobile && npm run sync-web
3. Content stays in TSV files under content/ar/ and is checked by python3 -I scripts/ar_build.py "$PWD" (must print "errors 0"). Ids go in content/ar_ids.json: append only, never renumber.
4. The app has no AI features (the owner's decision). Do not add chatbots, generated feedback or AI tutors.

PHASE 5 – A2 CONTENT (stop and report)
1. content/ar/words_a2.tsv – 700 new words in units 31–100 (10 words per unit), same columns as words_a1.tsv. Every Arabic word and sentence fully vowelled; every word has an example sentence and its Chinese translation; verbs also list the past and present forms (e.g. كَتَبَ / يَكْتُبُ) and the masdar.
   Topics in this order: daily routine, time and dates, weather and seasons, clothes and colours, body and health, the doctor, school and study, jobs, the office, phone and internet, transport and directions, the airport and hotel, the restaurant and café, the market and prices, hobbies and sport, holidays and festivals (Eid, Ramadan, Spring Festival), feelings, describing people, the house and furniture, nature and animals, countries and nationalities (include China and the Arab countries), letters and messages.
2. content/ar/grammar_a2.tsv – 25 points, same columns as grammar_a1.tsv:
   - sound masculine and feminine plurals; the dual; introduction to broken plurals
   - full present-tense conjugation; full past-tense conjugation; future with سَـ and سَوْفَ
   - negation with لَا, مَا, لَمْ, لَنْ, لَيْسَ
   - attached pronouns on nouns, verbs and prepositions
   - كَانَ in the past; numbers 11–100 and the counted noun; telling the time; days and months (Gregorian and Hijri)
   - the imperative and لَا for prohibition
   - comparatives with أَفْعَلُ مِنْ
   - question words in full (هَلْ، مَا، مَاذَا، مَنْ، أَيْنَ، مَتَى، كَيْفَ، كَمْ، لِمَاذَا)
   - connectors (وَ، ثُمَّ، لٰكِنَّ، لِأَنَّ، أَوْ)
   - أُرِيدُ أَنْ + verb; يَجِبُ أَنْ; the verbs of liking and wanting; idafa with possessive pronouns
3. Extend ar_build.py and ar_review_export.py to the new files (same checks: harakat, no empty fields, Simplified Chinese only, unique ids).

PHASE 6 – DIALOGUES, GATE TESTS, CERTIFICATES (stop and report)
1. content/ar/dialogues.tsv – voiced dialogues. Format, one line per turn: scene id | level | turn | speaker A/B | Arabic vowelled | transliteration | Chinese. Plus one header row per scene: scene id | level | title zh | setting zh | learner role zh.
   - A1: 10 scenes (greetings, introducing yourself, at the café, buying fruit, asking the way…)
   - A2: 20 scenes (doctor, hotel check-in, airport, restaurant order, phone call, renting a flat, a friend's invitation, shopping and bargaining, Ramadan iftar, the taxi…)
   Each scene has 8–12 turns.
2. Route ardialog: chat bubbles (Arabic right-aligned with transliteration toggle and Chinese under each line), play all, play one line, slow. Then "your turn": the learner plays role B and picks the right reply from 3 options for each of B's lines. Reuse the layout ideas of hp/src/talk.js (talkscene) but keep the code in arabic.js.
3. Gate test at the end of each level (A1, A2, B1): 30 questions mixed from that level's words, grammar and dialogues; pass mark 80%. Passing opens the next level and awards a certificate through the shared certificates.js (titles in Chinese, Arabic and English: 阿拉伯语 A1 / A2 / B1).
4. Placement test from the course start: "我已经会一些阿拉伯语" → 20 adaptive questions → starts the learner at the right unit.
5. Free plan: alphabet + first 5 A1 units + the first 2 A1 dialogues. Everything else needs the Arabic-course PRO (S.proAr, entitlement pro_ar, separate from the Chinese course; only from the native {type:'pro', active, ar} message).

PHASE 7 – B1 CONTENT (stop and report)
1. content/ar/words_b1.tsv – 1,500 new words in units 101–250, same columns. Topics: work and careers, business and trade (import/export, prices, contracts, meetings), engineering and construction, energy and industry, technology, media and news, travel and tourism, health and the hospital, education and university, society and family, environment, culture and history (Arab and Chinese), religion and festivals (respectful, factual), sport, law and government services, banking and money, shopping online, cooking and food, opinions and arguments.
2. content/ar/grammar_b1.tsv – 30 points:
   - verb forms II–X with meanings and patterns
   - the passive (past and present)
   - relative pronouns (الَّذِي، الَّتِي، الَّذِينَ)
   - كَانَ and its sisters; إِنَّ and its sisters
   - conditionals with إِذَا, إِنْ and لَوْ
   - numbers 3–10 gender polarity
   - broken plural patterns (the 10 most common)
   - the masdar and active/passive participles
   - superlatives
   - قَدْ with past and present
   - reported speech
   - expressing purpose (لِـ، لِكَيْ، حَتَّى) and time clauses (عِنْدَمَا، بَعْدَ أَنْ، قَبْلَ أَنْ)
   - formal letter and e-mail phrases
3. content/ar/dialogues.tsv – 25 B1 scenes for the workplace and travel: job interview, business meeting, negotiating a price, a factory visit, a site inspection, a customer complaint, a presentation, booking a conference, at the bank, at the hospital, news discussion… Learners from China working with Arab partners are the main audience.

PHASE 8 – SPEAKING PRACTICE (stop and report)
1. Speech recognition through the native app: add expo-speech-recognition with npx expo install. NSMicrophoneUsageDescription and NSSpeechRecognitionUsageDescription already exist in app.json; add zh-Hans texts for them. In the bridge (mobile/src/HanziBridge.js), answer the page's 'listen' message with the recognised text, for language 'ar-SA' for Arabic and 'zh-CN' for Chinese. This also makes the Chinese course's existing "Say it" buttons work. If recognition is unavailable or denied, show a clear message and skip the exercise; never block the lesson.
2. "Say it" exercise for Arabic words and dialogue lines. Score by comparing letters after removing harakat, tatweel and hamza variants (أ إ آ → ا, ة → ه, ى → ي). Green = matched letters, red = missing letters. Pass at 75%. Free users: 5 a day.
3. Shadowing mode in ardialog: play a line, pause for the learner to repeat (clip length × 1.3), then the next line.
4. Speech is processed by Apple's speech service only; nothing is stored or sent to our servers. Update the privacy text in docs and tell me which lines to change on kinzhal.space.

VOICE
After each content phase, run: python3 scripts/voice_corpus.py hp/dist/hanzi-path.html
Then commit content/voice/corpus.json. Narrator 'n' = male Arabic studio voice; dialogue partner 'p' = female. Split the Arabic voice into one pack per level (ar_a1, ar_a2, ar_b1), and report the size of each pack. Do not record; I run bash scripts/voice_cloudshell.sh in Google Cloud Shell.

TESTS (after every phase)
- python3 -I scripts/ar_build.py "$PWD" → errors 0
- scripts/test_arabic.py: extend it to cover a dialogue, a gate test, the placement test and, with speech recognition stubbed, the "Say it" exercise → errors []
- python3 scripts/regress.py hp/dist/hanzi-path.html /tmp/r.png and scripts/test_learn.py, test_flex.py, test_iap.py, test_theme.py → errors []
- cd mobile && npm run check:store && npx expo export --platform ios

GUARDRAILS
- Commit before each phase.
- Do not change the Chinese course, content/word_ids.json, content/sector_ids.json, grammar keys, prices, product ids, the bundle id or app versions.
- Do not edit mobile/ios/, mobile/src/voicePacks.js or the voice packs by hand.
- No secrets in code. No AI features.
- Do not rebuild from scratch or delete files without asking me.

REPORT BACK AFTER EACH PHASE
Files created and changed, word/grammar/dialogue counts per level, test output verbatim, voice pack sizes, anything skipped and why, and the steps I must do myself.
```

## What the learner can do at the end

| Level | Words (total) | Grammar | Dialogues | The learner can |
|---|---|---|---|---|
| A1 | 300 | 20 | 10 | read the script, greet, introduce themselves, simple sentences |
| A2 | 1,000 | 45 | 30 | handle everyday situations: shops, doctor, hotel, directions, phone calls |
| B1 | 2,500 | 75 | 55 | talk about work, travel and plans; take part in meetings; follow slow news |

## Before release
Every content file must be checked by a native Arabic speaker and a native Chinese speaker: `python3 -I scripts/ar_review_export.py` → `docs/review/arabic_course.csv`.
