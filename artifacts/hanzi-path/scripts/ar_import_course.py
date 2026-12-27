#!/usr/bin/env python3
"""One-time import of the full A1–C1 Arabic course (written for Chinese speakers in the
Language Paths repository, content/zh-ar/out) into this app's own source format.

It never touches the 300 original A1 words, their 30 units or the 20 original grammar
points: new records are appended after them and get new stable IDs. After the import the
files under content/ar are the source of truth; edit those, not the import source.

    python3 -I scripts/ar_import_course.py /path/to/language-paths/content/zh-ar/out

Refuses to run twice (the IDs are append-only); --force is for the initial development only.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import ar_build as B  # noqa: E402

LEVELS = ["A1", "A2", "B1", "B2", "C1"]
POS = {"n": "名词", "v": "动词现在式", "a": "形容词", "d": "副词", "p": "功能词", "x": "短语"}
GENDER = {"m": "阳性", "f": "阴性", "pl": "复数"}
OLD_UNIT_AR = """التَّحِيَّةُ وَالتَّعَارُف|الضَّمَائِرُ وَالْأَشْخَاص|عَائِلَتِي|مِنْ وَاحِدٍ إِلَى عَشَرَة|الطَّعَامُ عَلَى الْمَائِدَة|الْمَشْرُوبَاتُ وَالْفَوَاكِه|غُرَفُ الْبَيْت|أَثَاثُ الْبَيْت|التَّعْبِيرُ عَنِ الْوَقْت|أَيَّامُ الْأُسْبُوعِ وَأَوْقَاتُ الْيَوْم|فِي الْمَدِينَة|الْمَدْرَسَةُ وَالدِّرَاسَة|الْعَمَلُ وَالْمِهَن|الْمُوَاصَلَات|الِاسْتِعْدَادُ لِلسَّفَر|التَّسَوُّقُ وَالْأَسْعَار|الْمَلَابِسُ وَالْإِكْسِسْوَارَات|الْأَلْوَان|أَعْضَاءُ الْجِسْم|الصِّحَّةُ وَالشُّعُور|الطَّبِيعَة|الطَّقْسُ وَالْحَرَارَة|حَيَوَانَاتٌ شَائِعَة|أَفْعَالٌ يَوْمِيَّة|أَفْعَالُ التَّوَاصُلِ وَالتَّعَلُّم|وَصْفُ الْأَشْيَاء|الْأَحْوَالُ وَالْمُقَارَنَة|الِاسْتِفْهَامُ وَحُرُوفُ الْجَرّ|الْإِشَارَةُ وَالرَّبْط|اللُّغَاتُ وَالْهِوَايَات""".split("|")
# Original A1 grammar points that receive the richer explanation of the imported point.
GRAMMAR_MERGE = {
    "ar1-damir": "ar-g01", "ar-nominalsatz": "ar-g02", "ar-demonstrativ": "ar-g03", "ar-artikel": "ar-g04",
    "ar-adjektiv": "ar-g05", "ar-idafa": "ar-g07", "ar-possessiv": "ar-g08", "ar-praepositionen": "ar-g09",
    "ar-fragen": "ar-g11", "ar-perfekt": "ar-g12", "ar-praesens": "ar-g13", "ar1-ma-madi": "ar-g15",
    "ar-negation": "ar-g16", "ar-zahlen": "ar-g18", "ar-haben": "ar-g20",
}


# The source lists these words twice with two vowellings; the other spelling is kept.
SOURCE_DOUBLES = {"عَنْوَانٌ وَطَنِيّ", "مِقَاس", "مَوْعِدٌ إِلِكْتِرُونِيّ", "دِلَّة", "وُجْهَةُ نَظَر", "وُجْهَةٌ سِيَاحِيَّة",
                  "بُنْيَةٌ تَحْتِيَّة", "مَوْضَة", "تَسَوُّقٌ إِلِكْتِرُونِيّ", "مَصْدَاقِيَّة", "سِينَارِيُو", "مُنْشَطَات", "لٰكِنْ"}


def translit(text):
    """DMG romanisation of the source → the spelling the original A1 rows use (j, sh, kh …)."""
    text = text.replace("’", "ʾ").replace("'", "ʾ").replace("‘", "ʿ")
    for a, b in (("ǧ", "j"), ("Ǧ", "J"), ("š", "sh"), ("Š", "Sh"), ("ḫ", "kh"), ("Ḫ", "Kh"), ("ḏ", "dh"),
                 ("Ḏ", "Dh"), ("ṯ", "th"), ("Ṯ", "Th"), ("ġ", "gh"), ("Ġ", "Gh")):
        text = text.replace(a, b)
    return re.sub(r"a([iu])(?![ʾʿ])", lambda m: "a" + {"i": "y", "u": "w"}[m.group(1)], text)


def same_word(text):
    """Key for 'the course already teaches this word': the vowelled spelling without case endings,
    so صَبَاحٌ = صَبَاح, while words that merely share a consonant skeleton (عِلْم / عَلَم) stay apart."""
    words = []
    for word in text.split():
        word = word.replace("\u0640", "").replace("\u0670", "")
        tail = re.search(r"[\u064b-\u0652]*$", word).group(0)
        word = word[:len(word) - len(tail)] + ("\u0651" if "\u0651" in tail else "")
        words.append(word.replace("\u0652", "").replace("اِ", "ا").replace("ٱ", "ا"))
    return " ".join(words)


def source_rows(path):
    for line in path.read_text(encoding="utf-8").splitlines():
        if line and not line.startswith("//"):
            yield line


def tsv(path, header, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    for row in rows:
        if any("\t" in f or "\n" in f for f in row):
            raise SystemExit(f"tab/newline in {row[0]}")
    path.write_text("# " + "\t".join(header) + "\n" + "".join("\t".join(r) + "\n" for r in rows), encoding="utf-8")


def import_words(src, out):
    old = [l.split("\t") for l in (out / "words_a1.tsv").read_text(encoding="utf-8").splitlines() if l and not l.startswith("#")]
    old = old[:300]
    taken = {same_word(row[2]) for row in old}
    units = [l.split("\t") for l in (out / "units.tsv").read_text(encoding="utf-8").splitlines() if l and not l.startswith("#")][:30]
    units = [[u[0], u[1], u[2], OLD_UNIT_AR[i]] for i, u in enumerate(units)]
    index = 30
    report = {}
    for level in LEVELS:
        lv = level.lower()
        topics, cur = [], None
        for line in source_rows(src / f"vocab_{level}.tsv"):
            if line.startswith("#"):
                zh, ar = (line[1:].split("|") + [""])[:2]
                cur = {"zh": zh.strip(), "ar": ar.strip(), "w": []}
                topics.append(cur)
                continue
            p = [x.strip() for x in line.split("|")]
            if len(p) != 8:
                raise SystemExit(f"{level}: bad row {line[:60]}")
            key = same_word(p[0])
            if key in taken or p[0] in SOURCE_DOUBLES:
                continue
            taken.add(key)
            cur["w"].append(p)
        # one unit per topic; topics thinned by words the course already teaches are joined (5–14 words)
        buckets, bucket = [], []
        for topic in topics:
            if not topic["w"]:
                continue
            size = sum(len(t["w"]) for t in bucket)
            if bucket and size >= 5 and size + len(topic["w"]) > 14:
                buckets.append(bucket)
                bucket = []
            bucket.append(topic)
            if sum(len(t["w"]) for t in bucket) >= 8:
                buckets.append(bucket)
                bucket = []
        if bucket:
            if sum(len(t["w"]) for t in bucket) < 5 and buckets:
                buckets[-1] += bucket
            else:
                buckets.append(bucket)
        rows = list(old) if level == "A1" else []
        number = 300 if level == "A1" else 0
        unit_no = 30 if level == "A1" else 0
        for bucket in buckets:
            unit_no += 1
            index += 1
            unit_id = f"ar-{lv}-u{unit_no:02d}" if level == "A1" else f"ar-{lv}-u{unit_no:03d}"
            main = sorted(bucket, key=lambda t: -len(t["w"]))[:2]
            main = [t for t in bucket if t in main and (len(t["w"]) >= 3 or t is max(bucket, key=lambda x: len(x["w"])))]
            units.append([unit_id, str(index), " · ".join(t["zh"] for t in main), " · ".join(t["ar"] for t in main)])
            for topic in bucket:
                for w, pos, g, pl, ro, zh, ex, exzh in topic["w"]:
                    number += 1
                    word_id = f"ar-{lv}-{number:03d}" if level == "A1" else f"ar-{lv}-{number:04d}"
                    rows.append([word_id, unit_id, w, B.unvowelled(w), translit(ro) if ro else "—", zh, POS[pos],
                                 GENDER.get(g, "不适用") if pos == "n" else "不适用", pl if pl and pl != "-" else "—", "—", ex, exzh])
        tsv(out / f"words_{lv}.tsv", B.FORMATS["words_a1"], rows)
        report[level] = (len(rows), unit_no)
    tsv(out / "units.tsv", ["id", "index", "titleZh", "titleAr"], units)
    return report


def import_grammar(src, out):
    """Line format kept (see content/ar/grammar/README.md); keys get this app's prefix."""
    total = 0
    for level in LEVELS:
        lines = [f"// 阿拉伯语语法 {level}（中文讲解）。格式见 README.md；key 为稳定 ID，不可改名。"]
        for line in source_rows(src / f"gram_{level}.tsv"):
            if line.startswith("#"):
                key, rest = line[1:].split("|", 1)
                total += 1
                if key in GRAMMAR_MERGE:
                    lines.append(f"+{GRAMMAR_MERGE[key]}|{rest}")
                else:
                    lines.append(f"#ar-g-{level.lower()}-{re.sub(r'^ar[0-9]?-', '', key)}|{rest}")
            else:
                lines.append(translit(line))  # romanised forms inside the explanations (aš-šams → ash-shams)
        (out / "grammar").mkdir(exist_ok=True)
        (out / "grammar" / f"{level.lower()}.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return total


def import_talks(src, out):
    """Everyday dialogues and short workplace dialogues: one file, level in the header."""
    lines = ["// 对话：#key|级别或 work:领域|图标|标题|地点 · B: 对方 · A: 我 · M: 我（正确答案|中文|错误选项;错误选项）"]
    count = 0
    for name in [f"talk_{l}.tsv" for l in LEVELS] + ["talk_work.tsv", "talk_work_x.tsv"]:
        level = name[5:7] if name[5:7] in LEVELS else None
        for line in source_rows(src / name):
            if line.startswith("#"):
                p = line[1:].split("|")
                count += 1
                tag = level or "work:" + p[4]
                lines.append(f"#ar-t-{p[0]}|{tag}|{p[1]}|{p[2]}|{p[3]}")
            else:
                lines.append(line)
    (out / "talk").mkdir(exist_ok=True)
    (out / "talk" / "dialogues.tsv").write_text("\n".join(lines) + "\n", encoding="utf-8")
    scenes = ["// 职场情景对话：@领域|中文|阿拉伯语|图标 · #key|标题|阿语标题|对方|对方（阿语）|我的角色|情景|级别",
              "// P 对方 · A 最佳回答 · B 可以但较弱（附说明）· X 不合适（附说明）：阿拉伯语|拉丁转写|中文[|说明]"]
    field, n = None, 0
    for line in source_rows(src / "workplace.tsv"):
        if line.startswith("@"):
            field = line[1:].split("|")[0]
        elif line.startswith("#"):
            key, rest = line[1:].split("|", 1)
            line = f"#ar-w-{field}-{key}|{rest}"
            n += 1
        elif line[:2] in ("P|", "A|", "B|", "X|"):
            p = line.split("|")
            p[2] = translit(p[2])
            line = "|".join(p)
        scenes.append(line)
    (out / "talk" / "workplace.tsv").write_text("\n".join(scenes) + "\n", encoding="utf-8")
    return count, n


def import_sectors(src, out):
    """Merge the three source files as the source app does: a later @key extends the field.
    A term the course already teaches (same word, overlapping meaning) becomes a reference line
    `=<word id>`, so it is one dictionary entry with one review record; other terms get ar-s-… IDs."""
    core = {}
    for level in LEVELS:
        for line in (out / f"words_{level.lower()}.tsv").read_text(encoding="utf-8").splitlines():
            if line and not line.startswith("#"):
                r = line.split("\t")
                core.setdefault(same_word(r[2]), []).append((r[0], set(re.split(r"[；;，,、（）()]+", r[5])) - {""}))
    fields = []
    for name in ["sectors.tsv", "sectors_x.tsv", "sectors_zh.tsv"]:
        cur = None
        for line in source_rows(src / name):
            if line.startswith("@"):
                p = [x.strip() for x in line[1:].split("|")]
                cur = next((f for f in fields if f["k"] == p[0]), None)
                if not cur:
                    cur = {"k": p[0], "head": p, "topics": []}
                    fields.append(cur)
                elif name == "sectors_x.tsv":
                    cur["head"] = p  # the fully vowelled name and the wider description
            elif line.startswith("#"):
                cur["topics"].append({"head": line, "w": []})
            else:
                p = [x.strip() for x in line.split("|")]
                p[4] = translit(p[4])
                p[3] = p[3] if p[3] and p[3] != "-" else "—"
                p[1] = POS[p[1]]
                p[2] = GENDER.get(p[2], "不适用") if p[1] == "名词" else "不适用"
                cur["topics"][-1]["w"].append(p)
    lines = ["// 职业词汇：@key|图标|中文|阿拉伯语|简介 · #主题|阿语主题",
             "// 词条：id|阿拉伯语|词性|性|复数|转写|中文|例句|例句中文 · “=id” 表示课程里已有的词（只引用，不重复收录）"]
    terms, refs = 0, 0
    for f in fields:
        lines.append("@" + "|".join(f["head"]))
        n = 0
        for t in f["topics"]:
            lines.append(t["head"])
            for p in t["w"]:
                key = same_word(p[0])
                gloss = set(re.split(r"[；;，,、（）()]+", p[5])) - {""}
                hit = next((i for i, g in core.get(key, []) if g & gloss), None)
                if hit:
                    refs += 1
                    lines.append("=" + hit)
                else:
                    n += 1
                    terms += 1
                    term_id = f"ar-s-{f['k']}-{n:03d}"
                    core.setdefault(key, []).append((term_id, gloss))  # a later field refers to it too
                    lines.append("|".join([term_id] + p))
    (out / "sectors.tsv").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return len(fields), sum(len(f["topics"]) for f in fields), terms, refs


# Spellings corrected while importing (the source left these few words partly unvowelled).
FIXES = {
    "units.tsv": [("التسوّق", "التَّسَوُّق"), ("التعلّم", "التَّعَلُّم"), ("التنقّل", "التَّنَقُّل")],
    "talk/dialogues.tsv": [("شَاءَ اللهُ", "شَاءَ اللّٰهُ")],
    "talk/workplace.tsv": [("عَبْدُ الله", "عَبْدُ اللّٰه"), ("عَمْرو", "عَمْرٌو")],
}


def apply_fixes(out):
    for name, pairs in FIXES.items():
        path = out / name
        text = path.read_text(encoding="utf-8")
        for a, b in pairs:
            text = text.replace(a, b)
        path.write_text(text, encoding="utf-8")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        raise SystemExit(__doc__)
    src, out = Path(args[0]).resolve(), ROOT / "content/ar"
    if (out / "words_a2.tsv").exists() and "--force" not in sys.argv:
        raise SystemExit("The course is already imported; IDs are append-only. Edit content/ar instead.")
    print("words/units per level", import_words(src, out))
    print("grammar points", import_grammar(src, out))
    print("dialogues, workplace scenes", import_talks(src, out))
    print("fields, topics, own terms, references to course words", import_sectors(src, out))
    apply_fixes(out)
