import json, sys, re
hsk, b1, out, *glossfiles = sys.argv[1:]
H = json.load(open(hsk, encoding='utf-8'))
B = {e['hanzi']: e for e in json.load(open(b1, encoding='utf-8'))}
G = {}; E = {}; X = {}
for gf in glossfiles:
    for line in open(gf, encoding='utf-8'):
        line=line.strip()
        if line and not line.startswith('#'):
            f=line.split('|')
            if len(f)==3 and f[1]=='EX': X[f[0]]=f[2]; continue
            if len(f)==2: E[f[0]]=[x.strip() for x in f[1].split(';')]
            elif len(f)==3: G[f[0]]=(f[1],f[2].split(';'),None)
            elif len(f)==7: G[f[0]]=(f[1],f[2].split(';'),{'zh':f[3],'py':f[4],'ar':f[5],'en':f[6]})
            elif len(f)==8: G[f[0]]=(f[1],f[2].split(';'),{'zh':f[4],'py':f[5],'ar':f[6],'en':f[7]}); E[f[0]]=[x.strip() for x in f[3].split(';')]
BAD = re.compile(r'^(surname|variant of|old variant|abbr\.|archaic|\(archaic|used in|Japanese variant|see )', re.I)
def best(forms):
    good = [f for f in forms if f['meanings'] and not BAD.match(f['meanings'][0]) and not f['transcriptions']['pinyin'][:1].isupper()]
    return (good or forms)[0]
words, seen = [], set()
for e in H:
    old = [int(l.split('-')[1]) for l in e['level'] if l.startswith('old-')]
    if not old: continue
    new = [int(l.split('-')[1]) for l in e['level'] if l.startswith('new-')]
    f = best(e['forms'])
    w = {'id': len(words)+1, 'h': e['simplified'], 't': f['traditional'], 'p': f['transcriptions']['pinyin'], 'l': min(old), 'l3': min(new) if new else None,
         'en': [m for m in f['meanings'] if not BAD.match(m)][:3] or f['meanings'][:2], 'r': e.get('radical',''), 'fq': e.get('frequency') or 999999}
    if e['simplified'] in G:
        g=G[e['simplified']]; w['p'], w['ar'] = g[0], g[1]
        if g[2]: w['ex']=g[2]
    b = B.get(e['simplified'])
    if b: w.update(ar=b['ar'], ex=b['examples'][0], mw=b['measure'], p=b['pinyin'], pos=b['pos'])
    if e['simplified'] in E: w['en']=E[e['simplified']]
    words.append(w); seen.add(e['simplified'])
for h,b in B.items():
    if h not in seen:
        words.append({'id': len(words)+1, 'h': h, 't': b['trad'], 'p': b['pinyin'], 'l': 1, 'l3': None, 'en': E.get(h,[]), 'r': '', 'fq': 999999,
                      'ar': b['ar'], 'ex': b['examples'][0], 'mw': b['measure'], 'pos': b['pos']})
for w in words:
    if 'ex' in w and w['h'] in X and not w['ex'].get('en'): w['ex']=dict(w['ex'],en=X[w['h']])
# ---- official HSK 2.0 (2012) lists decide every level (content/hsk_official.tsv); words outside them stay as extra
#      vocabulary with level 0 (dictionary, search, sentence tooltips) but are not taught in the HSK units
import os, glob
REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OFF = {}
for line in open(os.path.join(REPO, 'content', 'hsk_official.tsv'), encoding='utf-8'):
    if line.startswith('#') or not line.strip(): continue
    L, h, t, p = line.rstrip('\n').split('|'); OFF.setdefault(h, (int(L), t, p))
CJ = {e['simplified']: e for e in H}
def fill_entry(h, p, ar, en, ez, ep, ea, ee, L, key=None):
    e = CJ.get(h); new = [int(l.split('-')[1]) for l in (e or {}).get('level', []) if l.startswith('new-')]
    w = {'h': h, 't': (best(e['forms'])['traditional'] if e else OFF.get(h, (0, h))[1]), 'p': p, 'l': L, 'l3': min(new) if new else None,
         'en': [x.strip() for x in en.split(';')], 'r': (e or {}).get('radical', ''), 'fq': (e or {}).get('frequency') or 999999,
         'ar': [x.strip() for x in ar.split(';')], 'ex': {'zh': ez, 'py': ep, 'ar': ea, 'en': ee}}
    if key: w['key'] = key
    return w
seen = {w['h'] for w in words}
for fn in sorted(glob.glob(os.path.join(REPO, 'content', 'hsk_official_*.tsv'))):
    for line in open(fn, encoding='utf-8'):
        if line.startswith('#') or not line.strip(): continue
        h, p, ar, en, ez, ep, ea, ee = line.rstrip('\n').split('|')
        if h in seen: continue
        words.append(fill_entry(h, p, ar, en, ez, ep, ea, ee, OFF[h][0])); seen.add(h)
for w in words: w['l'] = OFF[w['h']][0] if w['h'] in OFF else 0
for line in open(os.path.join(REPO, 'content', 'hsk_senses.tsv'), encoding='utf-8'):
    if line.startswith('#') or not line.strip(): continue
    L, h, p, ar, en, ez, ep, ea, ee = line.rstrip('\n').split('|')
    words.append(fill_entry(h, p, ar, en, ez, ep, ea, ee, int(L), key=h + '#' + L))
missing = [h for h in OFF if h not in seen]
assert not missing, ('official words without content', missing)
# ---- stable ids (learner progress is keyed by id): content/word_ids.json maps key -> id; new words get the next free id
IDF = os.path.join(REPO, 'content', 'word_ids.json')
IDS = json.load(open(IDF, encoding='utf-8')) if os.path.exists(IDF) else {}
if not IDS and os.path.exists(out):   # first run: keep the ids of the previous build
    for o in json.load(open(out, encoding='utf-8')): IDS[o['h']] = o['id']
nxt = max(IDS.values(), default=0) + 1
for w in words:
    k = w.pop('key', None) or w['h']
    if k not in IDS: IDS[k] = nxt; nxt += 1
    w['id'] = IDS[k]
json.dump(IDS, open(IDF, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
words.sort(key=lambda w: (w['l'] == 0, w['l'], w['fq']))
json.dump(words, open(out,'w',encoding='utf-8'), ensure_ascii=False, separators=(',',':'))
from collections import Counter
print('total', len(words), 'by level', sorted(Counter(w['l'] for w in words).items()), '(0 = extra, not in the official lists)')
print('Arabic by level', sorted(Counter(w['l'] for w in words if 'ar' in w).items()))
print('sample fixes', [(w['h'],w['p']) for w in words if w['h'] in ('要','吧','离','着','也','妻子','便宜','长','行','了')])
print('L3 sample', [(w['h'],w['p'],w['en'][:1]) for w in words if w['l']==3][:8])
