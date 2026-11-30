# Modern Standard Arabic core content

This is the internal Phase-2 curriculum for Chinese speakers. It is **not yet
approved for public release**. Chinese explanations use Simplified Chinese;
Arabic teaching fields carry vowel marks. Letter shapes, deliberately bare
spellings and roots are intentionally not vowelled.

## Source and generation

- `letters.tsv`: 28 stable letter records, four contextual forms and examples.
- `phonics.tsv`: ten short-vowel, sukun, shadda, tanwin, long-vowel, sun/moon,
  taa-marbuta and hamza topics.
- `units.tsv` / `words_a1.tsv`: 30 units of ten words (300 total).
- `grammar_a1.tsv`: 20 points, each with three bilingual examples and wrong/right.
- `../ar_ids.json`: stable ID registry. Never renumber or reuse an existing ID.
  Corrections keep their original ID. New IDs must be appended, reviewed and
  accompanied by an explicit curriculum/validator expansion.
- `../ar.generated.json`: generated offline payload; do not edit it by hand.
- `../ar.generated.sources.json`: input hashes checked by the Node packaging
  pipeline. A stale payload blocks packaging; Python is not required on-device
  or by the Node bundler.

From the workspace:

```sh
python3 -I artifacts/hanzi-path/scripts/ar_build.py
python3 -I artifacts/hanzi-path/scripts/ar_harakat_check.py
python3 -I artifacts/hanzi-path/scripts/ar_review_export.py
python3 -I artifacts/hanzi-path/scripts/check-arabic-content.py
npm run check:store
```

`--init-ids` is a one-time bootstrap only and refuses to overwrite the registry.
`—` explicitly means a root or plural is not applicable, such as a particle,
mass noun, borrowed word or non-triliteral derivation. It is not missing content.
The Arabic and Chinese reviewers must assess these linguistic decisions.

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
