# Arabic archive content coverage

Compared against the actual `design/arabic-course-preview.html` from the supplied
ZIP, not its demonstration subscription, profile, XP or example backend.
All 16 literal teaching-content datasets are imported without rewriting their text.
The original Chinese datasets and existing Arabic core lesson identifiers remain intact.

| Supplied material | Count | Working destination |
| --- | ---: | --- |
| Letter notes, joining hints and examples | 28 | Alphabet → letter → supplementary notes; example audio |
| Source sample units | 3 | Learn → Supplementary lessons → A1, A2 or B1 sample |
| Source sample word records | 30 | Unit word cards, grammatical notes, examples, word/example audio and quizzes; unique dictionary entries |
| Source grammar lessons | 3 | Supplementary lessons → grammar, including every example and verb-table row |
| Alphabet checkpoint | 5 questions | Supplementary lessons → checkpoint and saved reward result |
| Placement practice | 6 questions | Learn → placement |
| Vowel-mark lessons | 8 | Learn → vowel marks |
| Dialogue scenes | 2 | Learn → dialogues, normal/slow device speech and supplied interactive reply choices |
| Culture articles | 7 | Culture → the appropriate chapter, reading/audio, keywords and quiz |
| Chapter/category definitions | 8 | Culture; supplied articles and read-only planned titles are distinguished |
| Timeline records | 15 | Culture → History → timeline |
| Proverbs | 6 | Culture → proverbs; daily proverb and proverb game |
| Complete recipes | 1 | Culture → Kitchen → Kabsa, including its instructions/timers |
| Occasions | 7 | Culture → occasions; Umm al-Qura date caveats retained |
| Riddles | 3 | Games → riddles |
| Root exercises | 5 | Games → roots |
| Arabic number words | 13 | Game learning rules and Mancala counters |

The `recipe` object has seven fields; that does **not** mean seven recipes.
The people chapter supplies Hatim al-Tai only. Other named people/stories are
an outline without article text. The UI does not sell those titles as unlocked
Pro articles. No demo “full version” flag grants access.

## Access and persistence

- The original 30-unit/300-word/20-grammar-point core is preserved.
- The supplied A1 greeting sample and alphabet checkpoint are free.
- A2/B1 sample units and supplementary grammar require verified Arabic access;
  direct routes and reward completion recheck that access.
- Sample activities use their own Arabic quest identifiers. Save acknowledgement,
  best performance, replay reward protection and existing level-up logic apply.
- Dictionary duplicates are suppressed only when normalized Arabic **and** the
  Chinese meaning match; source variants remain readable in their own lessons.
- Source audio clips are explicitly `null`. Listening uses the existing device
  speech path, with honest unavailable-voice feedback, not invented recordings
  or microphone scoring.

## Subscription presentation

Arabic-only scoped styling; prominent monthly/yearly cards precede the feature
table. Counts come from the actual core catalogue. Prices are supplied by the
existing billing controller; browser amounts remain display-only references.
Separate course billing, annual full-total charging, auto-renewal, cancellation,
restore, refresh, manage, privacy and terms are preserved in EN/AR/ZH.

Arabic checkout remains held pending provider configuration, verified legacy
cutover, language/culture review and native release checks. Full A2/B1 courses
and the unwritten outline remain part of the broader unfinished expansion,
not a completed benefit or an App Store approval claim.

## Reproducible checks

With the original HTML extracted from the supplied ZIP:

```sh
node artifacts/hanzi-path/scripts/import-arabic-reference.cjs generated-artifacts/arabic-reference/reference.html --check
node artifacts/hanzi-path/scripts/check-arabic-uploaded.cjs
npm run check:store
```

The first command compares every imported field with its source literal.
The second checks actual rendering of every word field, example/audio binding,
grammar table, letter note and checkpoint, as well as access and acknowledged
reward persistence. These are source/offline checks, not real Apple transactions
or TestFlight certification.

## Newly authored illustrated enrichment

This is separate from the imported reference, not a claim that the upload
contained additional finished articles or a complete A2/B1 curriculum.

- **8 original fictional wisdom stories:** patience, hospitality, untangling a
  problem, honest scales, shared shade, asking before judging, sharing knowledge
  and resolving a disagreement. Each has an explicit fictional framing, a moral,
  Arabic reading, English/Chinese translations, four glossary entries and a
  three-option comprehension question in all three interface languages.
- **4 factual culture readings:** coffee etiquette, date-palm knowledge, Al Sadu
  patterns/craft and Najdi earthen architecture. UNESCO references are linked;
  the prose is original, and regional variation is acknowledged.
- **3 themed supplementary vocabulary lessons / 30 practice records:** welcoming
  guests (A1), markets/crafts (A2), wisdom/getting along (A2). Each record has
  transliteration, Chinese/English meaning, an Arabic explanation, an example
  sentence and sentence translations. Word/example playback uses the existing
  device-voice path. These are practice themes, not three new full proficiency
  levels; some vocabulary intentionally reinforces previously encountered words.
- **4 small offline photos, 298,982 bytes total:** coffee pot, Saudi date palms,
  UAE Sadu-style majlis furniture and reconstructed Diriyah buildings. Reader
  and lesson captions contain credits and source/licence actions. The modified
  palm image remains CC BY-SA 4.0. Full credits accompany the bundled files.

The initial illustrated supplement contained **19 articles** (7 original + 12 new)
and **9 categories**, including the new Wisdom stories category. The supplementary
lesson catalogue has **6 units** (3 supplied + 3 new). The original **30 core A1
units, 300 core words, 28 letters and core grammar** are not replaced or renumbered.
Existing acknowledgements and one-time reward keys remain the source of truth.
New A2 practice uses verified Arabic access, not imported paid flags; A1 practice
and cultural readings follow the existing supplementary-content access rules.

Language and cultural review remain **pending**. References and automated checks
do not certify teaching quality, full proficiency coverage or App Store approval.

## Completion of the culture outline

The current catalogue supersedes the earlier 19-article count: **177 unique
introductory readings**, all reachable in nine categories:

| Category | Available readings |
| --- | ---: |
| Wisdom | 8 |
| Legends and folk tales | 10 |
| People, including literary/folkloric figures | 10 |
| History | 16 |
| Saudi culture | 47 |
| Classical literature introductions | 10 |
| Proverbs and familiar expressions | 60 |
| Kitchen | 11 |
| Occasions | 7 |

Chapter totals sum to 179 because Zarqa and Arabian horses each belong in two
chapters. Library completion deduplicates by stable article ID and shows 177.

All **70 previously planned outline slots** are mapped to actual readings.
Saudi groups cover hospitality (6), all provinces (13), the uploaded World
Heritage topics (8), dress/crafts (6), arts/traditions (7), daily life (6), plus
one further reading. The date-palm, Sadu and horse readings are reused where
appropriate, rather than duplicated to inflate counts.

The seven old article IDs retain their original glossary entries at their old
indices. Readings are expanded, not saved progress reset. The 15 timeline stops
open full articles; uncertain early dates are described as approximate periods.
All 60 proverbs have an original contextual explanation, example, phrase glossary
and translated quiz. The first six imported quick-list records remain intact.
The recipes include measured ingredients, servings, ordered methods, allergen
and heat/food-safety notes. These are labelled household variants, not official
standard recipes. Calendar readings distinguish religious dates, national
occasions, estimated calculations and actual public holidays.

The stored catalogue retains trilingual titles and translations for compatibility.
The culture reader always displays Arabic and Simplified Chinese together,
including recipes, glossary meanings and comprehension checks. Both languages
have normal/slow device listening. Arabic word highlighting follows actual
speech-engine boundary events, with stop/navigation cleanup; a voice without
word timing receives an explicit explanation rather than simulated timing.
English remains an interface choice, not a replacement for Chinese learning text.
Native follow-along needs the updated signed iOS build. Full-library and
chapter searches include prose; eight-item paging keeps mobile pages compact.
Counts and completion bars derive from reachable articles. Illustrations are
explicitly distinguished from the four existing licensed photographs.

Sources are background/further-reading references, not claims that original
prose was quoted or professionally translated from them. Literary introductions
are not full editions of the named books. Folklore is distinguished from
archaeological and historical evidence. Human language/culture review remains
pending; complete introductory topic coverage does not mean complete A2/B1.

Content: `content/ar-library/*.json`; compilation/validation:
`scripts/load-arabic-culture-library.cjs` and
`scripts/arabic-culture-library-model.js`. Run
`node artifacts/hanzi-path/scripts/check-arabic-culture-library.cjs` or
`npm run check:store` for coverage and compatibility checks.
