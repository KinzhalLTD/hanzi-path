"""Validate the official-list content files (content/hsk_official_*.tsv 8 fields, content/hsk_senses.tsv 9 fields):
pinyin letters against CC-CEDICT, headword occurs exactly once in its example, sentence syllables = Han characters,
no empty field. Usage: python3 -I scripts/check_official.py REPO cedict_base.json   (prints errors N)"""
import json, sys, re, unicodedata, glob, os
R, base = sys.argv[1], sys.argv[2]
B = json.load(open(base, encoding='utf-8')); idx = {}
for e in B: idx.setdefault(e['s'], []).append(e['p'])
sys.path.insert(0, os.path.join(R, 'scripts'))
def strip(p): return re.sub(r"[\s'·\-]", '', ''.join(c for c in unicodedata.normalize('NFD', p.lower()) if unicodedata.category(c) != 'Mn')).replace('u:', 'u').replace('v','u')
V = 'aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ'
SYL = re.compile(r"(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[%s]+(?:ng(?![%s])|n(?![%s])|r(?![%s]))?" % (V, V, V, V), re.I)
han = lambda s: re.findall(r'[㐀-鿿]', s)
errs = []; n = 0
files = sorted(glob.glob(os.path.join(R, 'content', 'hsk_official_*.tsv'))) + [os.path.join(R, 'content', 'hsk_senses.tsv')]
for fn in files:
    for i, line in enumerate(open(fn, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line or line.startswith('#'): continue
        f = line.split('|'); senses = fn.endswith('senses.tsv')
        if senses: f = f[1:]
        if len(f) != 8 or not all(x.strip() for x in f): errs.append((os.path.basename(fn), i, 'fields', len(f))); continue
        h, p, ar, en, ez, ep, ea, ee = f; n += 1
        c = idx.get(h, [])
        if c and not any(strip(x) == strip(p) for x in c): errs.append((os.path.basename(fn), i, 'pinyin', h, p, c[:3]))
        if not c and len(h) > 1:   # idioms/compounds not in CEDICT: check each character's reading
            ok = True; syl = SYL.findall(unicodedata.normalize('NFC', p.lower().replace("'", ' ').replace('-', ' ')))
            if len(syl) != len(h): ok = False
            else:
                for ch, s in zip(h, syl):
                    if ch in idx and not any(strip(x) == strip(s) for x in idx[ch]): ok = False
            if not ok: errs.append((os.path.basename(fn), i, 'pinyin (chars)', h, p))
        if ez.count(h) != 1: errs.append((os.path.basename(fn), i, 'headword x' + str(ez.count(h)), h, ez))
        nh = len(han(ez)); ns = len(SYL.findall(unicodedata.normalize('NFC', ep.lower().replace("'", ' '))))
        er = ez.count('儿') if 'r' in ep else 0
        if ns != nh and ns != nh - er: errs.append((os.path.basename(fn), i, 'syllables', nh, ns, ez, ep))
        if not re.search(r'[؀-ۿ]', ar + ea): errs.append((os.path.basename(fn), i, 'arabic missing'))
for e in errs: print(e)
print('lines', n, 'errors', len(errs))
