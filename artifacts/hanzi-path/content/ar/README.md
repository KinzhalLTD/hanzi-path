# Modern Standard Arabic core content

This is the internal Phase-2 curriculum for Chinese speakers. It is **not yet
approved for public release**. Chinese explanations use Simplified Chinese;
Arabic teaching fields carry vowel marks. Letter shapes, deliberately bare
spellings and roots are intentionally not vowelled.

## Source and generation

The second release (December 2026) extends the course from A1 to C1. The first release —
300 A1 words in 30 ten-word units and 20 grammar points — is unchanged and keeps its IDs.

- `letters.tsv`: 28 stable letter records, four contextual forms and examples.
- `phonics.tsv`: ten short-vowel, sukun, shadda, tanwin, long-vowel, sun/moon,
  taa-marbuta and hamza topics.
- `units.tsv`: every unit in course order (`id`, running `index`, Chinese and Arabic title).
  The level is part of the ID (`ar-b1-u012`). Units 1–30 have ten words; later units have 5–14.
- `words_a1.tsv` … `words_c1.tsv`: one file per level, same twelve columns as before.
- `grammar_a1.tsv`: the 20 original points (fixed columns, never reordered).
- `grammar/a1.txt` … `grammar/c1.txt`: all other grammar, one point per block:
  `#key|Chinese title|pattern`, then `e:` explanation paragraphs (`**bold**`), `|a;b;c`
  table rows (first row = header), `>Arabic|Chinese` examples, `!` tips, `x:wrong|right`
  typical mistakes and `?question with ___|answer|wrong|wrong` gap questions.
  A block that starts with `+ar-gNN|…` adds this richer material to an original point.
- `talk/dialogues.tsv`: everyday dialogues per level and one short dialogue per professional
  field. `B:` partner, `A:` my line, `M:` my line as a choice (`answer|Chinese|wrong;wrong`).
- `talk/workplace.tsv`: workplace scenes. Each turn is `P` (partner), `A` (best reply),
  `B` (acceptable but weaker, with a note) and `X` (unsuitable, with a note); every line is
  `Arabic|transliteration|Chinese[|note]`.
- `sectors.tsv`: professional vocabulary: `@field`, `#topic`, then term rows
  (`id|Arabic|pos|gender|plural|transliteration|Chinese|example|example Chinese`). A line
  `=<word id>` refers to a word the course already teaches, so it stays one dictionary entry
  with one review record.
- `../ar_ids.json`: stable ID registry. Never renumber, rename or reuse an existing ID.
  Corrections keep their original ID. New IDs are appended: the build refuses unknown IDs
  until they are reviewed and added with `--add-ids`.
- `../ar.generated.json` (letters, phonics, units, words, grammar) and
  `../ar.plus.generated.json` (dialogues, scenes, professional vocabulary; parsed only when
  one of those screens opens): generated offline payloads; do not edit them by hand.
- `../ar.generated.sources.json`: input hashes checked by the Node packaging
  pipeline. A stale payload blocks packaging; Python is not required on-device
  or by the Node bundler.

From the workspace:

```sh
python3 -I artifacts/hanzi-path/scripts/ar_build.py            # add --add-ids after reviewing new IDs
python3 -I artifacts/hanzi-path/scripts/ar_harakat_check.py
python3 -I artifacts/hanzi-path/scripts/ar_review_export.py
python3 -I artifacts/hanzi-path/scripts/check-arabic-content.py
node artifacts/hanzi-path/scripts/check-arabic.cjs
node artifacts/hanzi-path/scripts/check-arabic-course-plus.cjs
npm run check:store
```

`scripts/ar_import_course.py` is the one-time import that produced the second-release files
from the Language Paths course (`content/zh-ar`). It refuses to run again; these files are
now the source of truth.

Spelling conventions the validator knows:

- Headwords of the first release carry full case endings (`صَبَاحٌ`). From the second release
  on, headwords and many sentence-final words are in the pausal (citation) form (`مَدْرَسَة`),
  as dictionaries print them; the last letter of a word may therefore be unmarked.
- The connecting alif (`اسْم`, `اسْتِقْبَال`, `بِالْبَيْت`) and the assimilated lam of the article
  (`الشَّمْس`, `لِلطَّالِب`) are unmarked, as in fully vowelled print.
- `—` in the root or plural column means not applicable **or not recorded**. Second-release
  words have no root yet; the app hides the empty cell. Roots need a native reviewer.

## Required human review

The review export lives in `../../docs/review/arabic_course.csv`.
All approvals start `PENDING`. Arabic and Chinese reviewer columns are blank,
not fabricated names or approvals.

1. A native Arabic reviewer checks MSA, vowel marks, joining forms, examples,
   gender, plurals, roots, pronunciation and grammatical error contrasts.
2. A native Chinese reviewer checks Simplified Chinese, accuracy, terminology,
   beginner clarity and transliteration explanations.
3. Apply approved corrections to the original TSV, preserving IDs.
4. Rebuild and validate. Preserve signed human review evidence separately before
   exporting a fresh PENDING worksheet. The exporter refuses to overwrite human
   annotations; move the preserved annotated worksheet aside before re-export.
5. Test the signed iPhone candidate with an installed Arabic voice before release.

The OpenCC character mapping only detects unambiguous Traditional Chinese
characters. It does not replace Chinese proofreading. Full harakat checks detect
unmarked consonants but do not establish that the chosen vowels are correct.

## Audio and privacy

Current audio uses installed system Arabic TTS with normal/slow buttons. There
are no fabricated recordings, cloud voice calls or microphone requests.
Phonetic fidelity still needs human/device review; curated recordings belong
to the separately approved recording phase. Pointer strokes stay in memory;
only the outline-coverage score is saved.
