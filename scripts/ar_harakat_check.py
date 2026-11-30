"""Check fully vowelled Arabic text for vowel-mark (harakat) errors that break pronunciation.
Usage: python3 -I scripts/ar_harakat_check.py FILE.json   (a JSON list of strings, or of [text, where] pairs)
Prints one line per problem and 'errors N'. Word-final letters without a mark are reported as 'pausal' (info), not errors."""
import json, sys, unicodedata

FATHA, DAMMA, KASRA, SUKUN, SHADDA = 'َ', 'ُ', 'ِ', 'ْ', 'ّ'
TANWIN = {'ً', 'ٌ', 'ٍ'}
VOWELS = {FATHA, DAMMA, KASRA} | TANWIN
MARKS = VOWELS | {SUKUN, SHADDA, 'ٰ'}            # ٰ = dagger alif
LETTERS = set('ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوىي')
SUN = set('تثدذرزسشصضطظلن')
BAD_CHARS = {'ی': 'Persian yeh (use ي)', 'ک': 'Persian kaf (use ك)', 'ە': 'Kurdish heh', 'ۀ': 'heh with yeh', '‍': 'zero-width joiner',
             'ـ': 'tatweel in spoken text'}

def marks_after(w, i):
    j, m = i + 1, []
    while j < len(w) and w[j] in MARKS: m.append(w[j]); j += 1
    return m, j

def check_word(w, prev_word_end_vowel):
    out = []
    letters = [i for i, c in enumerate(w) if c in LETTERS]
    for n, i in enumerate(letters):
        c = w[i]; m, _ = marks_after(w, i)
        first, last = n == 0, n == len(letters) - 1
        prev = w[letters[n - 1]] if n else ''
        pm = marks_after(w, letters[n - 1])[0] if n else []
        if len(set(m) & VOWELS) > 1: out.append(('error', f'two vowels on {c}'))
        if SHADDA in m and SUKUN in m: out.append(('error', f'shadda and sukun on {c}'))
        if SHADDA in m and not (set(m) & VOWELS): out.append(('error', f'shadda without a vowel on {c}'))
        if set(m) & TANWIN and not last and not (n == len(letters) - 2 and w[letters[-1]] in 'اى'):
            out.append(('error', f'tanwin not at the word end ({c})'))
        if m: continue
        # letters that legitimately carry no mark
        if c in 'اى' or c == 'آ': continue                                          # alif / alif maqsura (long ā)
        if c == 'و' and DAMMA in pm: continue                                        # long ū
        if c == 'ي' and KASRA in pm: continue                                        # long ī
        if c == 'ل' and n + 1 < len(letters) and w[letters[n + 1]] in SUN and SHADDA in marks_after(w, letters[n + 1])[0] \
                and (prev == 'ا' or (prev == 'ل' and n == 1)):                       # al- (also after وَ/فَ/بِ/كَ, or لِلْـ) before a sun letter
            continue
        if c == 'ل' and n == 1 and prev == 'ا' and n + 1 < len(letters):             # al- before a sun letter
            nxt = w[letters[n + 1]]
            if nxt in SUN and SHADDA in marks_after(w, letters[n + 1])[0]: continue
            out.append(('error', 'al- before a moon letter needs sukun: الْ'))
            continue
        if c == 'ا' or (first and c == 'ا'): continue
        if last: out.append(('pausal', f'final {c} has no mark (read in pause)')); continue
        if c == 'و' and first: out.append(('error', 'و needs a vowel')); continue
        out.append(('error', f'{c} (letter {n + 1}) has no vowel mark'))
    # hamzat al-wasl: an alif at the start of al- carries no mark; a written fatha on it is fine only at the very start of an utterance
    return out

def check(text):
    out = []
    for ch, why in BAD_CHARS.items():
        if ch in text: out.append(('error', why))
    if unicodedata.normalize('NFC', text) != text: out.append(('warn', 'marks not in Unicode order (NFC) - normalise before lookups'))
    for w in text.replace('،', ' ').replace('؟', ' ').replace('.', ' ').replace('!', ' ').split():
        w = w.replace('ـ', '')
        if not any(c in LETTERS for c in w): continue
        for kind, msg in check_word(w, None): out.append((kind, f'{w}: {msg}'))
    return out

def main():
    data = json.load(open(sys.argv[1], encoding='utf-8'))
    errs = 0; pausal = 0
    for item in data:
        t, where = (item if isinstance(item, list) else (item, ''))
        if where.startswith('wrong'): continue                                       # deliberately wrong examples
        for kind, msg in check(t):
            if kind == 'pausal': pausal += 1; continue
            if kind == 'error': errs += 1
            print(f'{kind:5} [{where}] {t} -> {msg}')
    print(f'pausal endings (info) {pausal}')
    print(f'errors {errs}')

if __name__ == '__main__':
    main()
