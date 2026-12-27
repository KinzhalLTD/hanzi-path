#!/usr/bin/env python3
"""Validate the source files; emit the offline JSON, never runtime-generated lessons.

Sources (content/ar): letters, phonics, units, words_<level> and grammar_a1 are TSV with a
fixed header; grammar/<level>.txt, talk/*.tsv and sectors.tsv are line formats described in
content/ar/README.md. Two payloads are written:

  content/ar.generated.json       letters, phonics, units, words, grammar (opened with the course)
  content/ar.plus.generated.json  dialogues, workplace scenes, professional vocabulary (opened on demand)
"""
import csv
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AR_LETTER = re.compile(r"[\u0621-\u063a\u0641-\u064a\u0671]")
MARKS = set("\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670")
VOWELS = MARKS - {"\u0651"}
LEVELS = ["A1", "A2", "B1", "B2", "C1"]
WORD_FIELDS = ["id", "unit", "ar", "bare", "translit", "zh", "pos", "gender", "plural", "root", "example", "exampleZh"]
FORMATS = {
    "letters": ["id", "letter", "name", "hint", "isolated", "initial", "medial", "final", "sound", "example", "meaning"],
    **{f"words_{level.lower()}": WORD_FIELDS for level in LEVELS},
    "grammar_a1": ["key", "titleZh", "pattern", "explanationZh", "ar1", "zh1", "ar2", "zh2", "ar3", "zh3", "wrong", "right"],
    "phonics": ["id", "titleZh", "titleAr", "explanationZh", "ar1", "zh1", "ar2", "zh2", "ar3", "zh3"],
    "units": ["id", "index", "titleZh", "titleAr"],
}
WORD_FILES = [f"words_{level.lower()}" for level in LEVELS]
CHINESE = {
    "letters": ["hint", "sound", "meaning"],
    **{name: ["zh", "pos", "gender", "exampleZh"] for name in WORD_FILES},
    "grammar_a1": ["titleZh", "explanationZh", "zh1", "zh2", "zh3"],
    "phonics": ["titleZh", "explanationZh", "zh1", "zh2", "zh3"],
    "units": ["titleZh"],
}
VOWELLED = {
    "letters": ["name", "example"],
    **{name: ["ar", "plural", "example"] for name in WORD_FILES},
    "grammar_a1": ["pattern", "ar1", "ar2", "ar3", "wrong", "right"],
    "phonics": ["titleAr", "ar1", "ar2", "ar3"],
    "units": ["titleAr"],
}
# The 300 words, 30 units and 20 grammar points of the first release never change place.
ORIGINAL = {"words_a1": 300, "units": 30, "grammar_a1": 20, "letters": 28}
PROCLITICS = "وفبكل"
UNVOWELLED_BY_CONVENTION = {"إلخ"}  # abbreviations taught as they are written


def unvowelled(text):
    return "".join(c for c in unicodedata.normalize("NFC", text) if c not in MARKS)


def harakat_errors(text):
    """Check consonants, allowing what fully vowelled Arabic really leaves unmarked.

    - long vowels (ا ى after fatha, و after damma, ي after kasra);
    - the connecting alif (hamzat al-wasl): the article and words such as اسْم، اسْتِقْبَال،
      also after a one-letter proclitic (بِالْبَيْت، وَاسْتَمَعَ) or after the article (الِاسْتِقْبَال);
    - the silent lam of the article before a sun letter (الشَّمْس، لِلطَّالِب);
    - the last letter of a word read in pause (مَدْرَسَة، الْبَيْت), the citation form used
      for headwords from the second release on.
    Do not add fictitious vowels to matres lectionis merely to satisfy a regex.
    Bare letter forms/roots are deliberately validated separately.
    """
    errors = []
    for word in re.findall(r"[\u0621-\u0652\u0670\u0671]+", text):
        clusters = []
        for char in unicodedata.normalize("NFC", word):
            if AR_LETTER.fullmatch(char):
                clusters.append([char, set()])
            elif char in MARKS and clusters:
                clusters[-1][1].add(char)
        if len(clusters) == 1 or word in UNVOWELLED_BY_CONVENTION:
            continue  # a single letter: an abbreviation or a level tag (م، ب١)
        if not any(marks or char == "آ" for char, marks in clusters):
            errors.append(word)  # a wholly unvowelled word is never a pausal form
            continue
        for i, (char, marks) in enumerate(clusters):
            if marks & VOWELS or char == "آ":
                continue
            previous = clusters[i - 1][1] if i else set()
            if char in "اى" and previous & {"َ", "ً"}:
                continue
            if char == "و" and "ُ" in previous:
                continue
            if char == "ي" and "ِ" in previous:
                continue
            last = i == len(clusters) - 1
            if last and len(clusters) > 1:
                continue  # pausal ending
            lead = clusters[:i]
            proclitic = all(c in PROCLITICS and m & VOWELS for c, m in lead) and len(lead) <= 2
            if char in "اٱ" and not last and (proclitic or (clusters[i - 1][0] == "ل" and "ِ" in previous)):
                continue  # hamzat al-wasl
            if char == "ل" and not last and "ّ" in clusters[i + 1][1] and lead and (
                    lead[-1][0] in "اٱ" or (lead[-1][0] == "ل" and len(lead) <= 2)):
                continue  # assimilated lam of the article
            errors.append(word)
            break
    return errors


def rows(root, name, errors):
    file = root / "content/ar" / f"{name}.tsv"
    if not file.exists():
        errors.append(f"missing {file.name}")
        return []
    lines = file.read_text(encoding="utf-8").splitlines()
    if not lines or not lines[0].startswith("# "):
        errors.append(f"{file.name}: missing format header")
    result = []
    for number, fields in enumerate(csv.reader((line for line in lines if line and not line.startswith("#")), delimiter="\t", quoting=csv.QUOTE_NONE), 2):
        if len(fields) != len(FORMATS[name]) or any(not field.strip() for field in fields):
            errors.append(f"{file.name}:{number}: expected {len(FORMATS[name])} nonempty fields")
            continue
        result.append(dict(zip(FORMATS[name], fields)))
    return result


def lines_of(root, relative, errors):
    file = root / "content/ar" / relative
    if not file.exists():
        errors.append(f"missing {relative}")
        return []
    return [(n, line) for n, line in enumerate(file.read_text(encoding="utf-8").splitlines(), 1)
            if line.strip() and not line.startswith("//")]


def traditional_map(root):
    traditional = {}
    for line in (root / "content/ar/validation/TSCharacters.txt").read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#") or "\t" not in line:
            continue
        source, targets = line.split("\t", 1)
        target = targets.split(" ")[0]
        if source != target:
            traditional[source] = target
    return traditional


def grammar_points(root, fixed, errors, check_zh, check_ar):
    """grammar/<level>.txt: `#key|title|pattern` starts a point, `+key|…` adds the richer
    explanation to one of the 20 original points. e: paragraph · |a;b;c table row ·
    >Arabic|Chinese example · !tip · x:wrong|right · ?question with ___|right|wrong|wrong."""
    by_key = {p["key"]: p for p in fixed}
    points = list(fixed)
    for point in fixed:
        point["level"] = "A1"
    for level in LEVELS:
        name = f"grammar/{level.lower()}.txt"
        cur = None
        for n, line in lines_of(root, name, errors):
            where = f"{name}:{n}"
            kind = line[0]
            if kind in "#+":
                p = line[1:].split("|")
                if len(p) != 3 or not all(x.strip() for x in p):
                    errors.append(f"{where}: point needs key|title|pattern")
                    cur = None
                    continue
                if kind == "+":
                    cur = by_key.get(p[0])
                    if not cur or cur not in fixed or "paras" in cur:
                        errors.append(f"{where}: + must name one original point once")
                        cur = None
                        continue
                    cur.update(paras=[], table=[], tips=[], mistakes=[], quiz=[], more=[])
                else:
                    if not re.fullmatch(r"ar-g-[a-c][12]-[a-z0-9-]+", p[0]) or p[0] in by_key or not p[0].startswith(f"ar-g-{level.lower()}-"):
                        errors.append(f"{where}: invalid or repeated key {p[0]}")
                        cur = None
                        continue
                    cur = {"key": p[0], "level": level, "titleZh": p[1], "pattern": p[2], "mixed": True, "examples": [],
                           "paras": [], "table": [], "tips": [], "mistakes": [], "quiz": []}
                    by_key[p[0]] = cur
                    points.append(cur)
                    check_zh(where, p[1])
                continue
            if cur is None:
                continue
            if line.startswith("e:"):
                cur["paras"].append(line[2:])
                check_zh(where, line[2:])
            elif kind == "|":
                cur["table"].append(line[1:].split(";"))
            elif kind == ">":
                p = line[1:].split("|")
                if len(p) != 2 or not all(x.strip() for x in p):
                    errors.append(f"{where}: example needs Arabic|Chinese")
                    continue
                check_ar(where, p[0])
                check_zh(where, p[1])
                (cur["more"] if "more" in cur else cur["examples"]).append({"ar": p[0], "zh": p[1]})
            elif kind == "!":
                cur["tips"].append(line[1:])
                check_zh(where, line[1:])
            elif line.startswith("x:"):
                p = line[2:].split("|")
                if len(p) != 2 or not all(x.strip() for x in p):
                    errors.append(f"{where}: mistake needs wrong|right")
                    continue
                check_ar(where, p[1])
                cur["mistakes"].append(p)
            elif kind in "?？":
                p = line[1:].split("|")
                if len(p) < 3 or not ("___" in p[0] or p[0].rstrip()[-1:] in "?？؟") or len(set(p[1:])) != len(p) - 1:
                    errors.append(f"{where}: quiz needs a ___ gap or a question, the answer and distinct wrong choices")
                    continue
                cur["quiz"].append({"q": p[0], "a": p[1], "w": p[2:]})
            else:
                errors.append(f"{where}: unknown line")
    for point in points:
        if "paras" not in point:
            continue
        if not point["paras"]:
            errors.append(f"{point['key']}: no explanation")
        if "more" not in point:
            if len(point["examples"]) < 2:
                errors.append(f"{point['key']}: needs at least two examples")
            point["explanationZh"] = re.sub(r"\*\*", "", point["paras"][0])
            if point["mistakes"]:
                point["wrong"], point["right"] = point["mistakes"][0]
        for name in ("table", "tips", "mistakes", "quiz", "more"):
            if name in point and not point[name]:
                del point[name]
    return points


def talk_data(root, errors, check_zh, check_ar, sector_keys):
    """talk/dialogues.tsv and talk/workplace.tsv (formats in their first lines)."""
    dialogues, cur, seen = [], None, set()
    for n, line in lines_of(root, "talk/dialogues.tsv", errors):
        where = f"talk/dialogues.tsv:{n}"
        if line.startswith("#"):
            p = line[1:].split("|")
            tag = p[1] if len(p) == 5 else ""
            sector = tag[5:] if tag.startswith("work:") else ""
            if len(p) != 5 or p[0] in seen or not re.fullmatch(r"ar-t-[a-z0-9-]+", p[0]) or not (tag in LEVELS or sector in sector_keys):
                errors.append(f"{where}: dialogue needs a new key|level or work:field|icon|title|place")
                cur = None
                continue
            seen.add(p[0])
            cur = {"id": p[0], "icon": p[2], "titleZh": p[3], "placeZh": p[4], "lines": []}
            cur.update({"sector": sector} if sector else {"level": tag})
            check_zh(where, p[3] + p[4])
            dialogues.append(cur)
            continue
        if cur is None or line[:2] not in ("B:", "A:", "M:"):
            errors.append(f"{where}: unknown line")
            continue
        p = line[2:].split("|")
        if len(p) != (3 if line[0] == "M" else 2) or not all(x.strip() for x in p):
            errors.append(f"{where}: {line[0]} line has the wrong number of fields")
            continue
        check_ar(where, p[0])
        check_zh(where, p[1])
        item = {"who": "me" if line[0] in "AM" else "partner", "ar": p[0], "zh": p[1]}
        if line[0] == "M":
            item["wrong"] = [x for x in p[2].split(";") if x.strip()]
            if not item["wrong"] or p[0] in item["wrong"]:
                errors.append(f"{where}: M needs wrong choices that differ from the answer")
        cur["lines"].append(item)
    for d in dialogues:
        if len(d["lines"]) < 4 or not any("wrong" in x for x in d["lines"]):
            errors.append(f"{d['id']}: a dialogue needs four lines and at least one choice")
    fields, scenes, field, cur, turn = [], [], None, None, None
    for n, line in lines_of(root, "talk/workplace.tsv", errors):
        where = f"talk/workplace.tsv:{n}"
        p = line.split("|")
        if line.startswith("@"):
            if len(p) != 4:
                errors.append(f"{where}: field needs @key|Chinese|Arabic|icon")
                continue
            field = {"k": p[0][1:], "zh": p[1], "ar": p[2], "icon": p[3]}
            check_ar(where, p[2])
            fields.append(field)
        elif line.startswith("#"):
            if len(p) != 8 or p[0][1:] in seen or not re.fullmatch(r"ar-w-[a-z0-9-]+", p[0][1:]) or p[7] not in LEVELS or not field:
                errors.append(f"{where}: scene needs #key|title|Arabic title|partner|partner (Arabic)|my role|situation|level")
                cur = None
                continue
            seen.add(p[0][1:])
            cur = {"id": p[0][1:], "field": field["k"], "titleZh": p[1], "titleAr": p[2], "partnerZh": p[3], "partnerAr": p[4],
                   "roleZh": p[5], "situationZh": p[6], "level": p[7], "turns": []}
            check_ar(where, p[2] + " " + p[4])
            check_zh(where, p[1] + p[3] + p[5] + p[6])
            scenes.append(cur)
        elif cur is not None and p[0] in ("P", "A", "B", "X") and len(p) == (4 if p[0] in "PA" else 5) and all(x.strip() for x in p):
            check_ar(where, p[1])
            check_zh(where, p[3] + (p[4] if len(p) == 5 else ""))
            if p[0] == "P":
                turn = {"partner": {"ar": p[1], "translit": p[2], "zh": p[3]}, "choices": []}
                cur["turns"].append(turn)
            elif turn is None:
                errors.append(f"{where}: answer before the partner's line")
            else:
                turn["choices"].append({"kind": {"A": "best", "B": "ok", "X": "bad"}[p[0]], "ar": p[1], "translit": p[2], "zh": p[3],
                                        **({"note": p[4]} if len(p) == 5 else {})})
        else:
            errors.append(f"{where}: unknown line")
    for s in scenes:
        if len(s["turns"]) < 3 or any([c["kind"] for c in t["choices"]] != ["best", "ok", "bad"] for t in s["turns"]):
            errors.append(f"{s['id']}: every turn needs P, A, B, X in this order (at least three turns)")
    return dialogues, fields, scenes


def sector_data(root, errors, check_zh, check_ar, words):
    """sectors.tsv: @key|icon|Chinese|Arabic|description · #topic|Arabic topic · term rows or =word id."""
    known = {w["id"] for w in words}
    fields, terms, cur, seen = [], [], None, set()
    for n, line in lines_of(root, "sectors.tsv", errors):
        where = f"sectors.tsv:{n}"
        if line.startswith("@"):
            p = line[1:].split("|")
            if len(p) != 5 or not re.fullmatch(r"[a-z]+", p[0]) or any(f["k"] == p[0] for f in fields) or not all(x.strip() for x in p):
                errors.append(f"{where}: field needs a new @key|icon|Chinese|Arabic|description")
                cur = None
                continue
            cur = {"k": p[0], "icon": p[1], "zh": p[2], "ar": p[3], "descZh": p[4], "topics": []}
            check_ar(where, p[3])
            check_zh(where, p[2] + p[4])
            fields.append(cur)
        elif cur is None:
            continue
        elif line.startswith("#"):
            p = line[1:].split("|")
            if len(p) != 2 or not all(x.strip() for x in p):
                errors.append(f"{where}: topic needs Chinese|Arabic")
                continue
            check_ar(where, p[1])
            check_zh(where, p[0])
            cur["topics"].append({"zh": p[0], "ar": p[1], "w": []})
        elif not cur["topics"]:
            errors.append(f"{where}: term before a topic")
        elif line.startswith("="):
            if line[1:] not in known:
                errors.append(f"{where}: unknown word {line[1:]}")
            cur["topics"][-1]["w"].append(line[1:])
        else:
            p = line.split("|")
            if len(p) != 9 or not all(x.strip() for x in p) or p[0] in known or not p[0].startswith(f"ar-s-{cur['k']}-"):
                errors.append(f"{where}: term needs a new id|Arabic|pos|gender|plural|translit|Chinese|example|example Chinese")
                continue
            known.add(p[0])
            term = dict(zip(["id", "ar", "pos", "gender", "plural", "translit", "zh", "example", "exampleZh"], p))
            term.update(bare=unvowelled(p[1]), root="—", sector=cur["k"])
            check_ar(where, p[1] + " " + p[4] + " " + p[7])
            check_zh(where, p[2] + p[3] + p[6] + p[8])
            if (term["ar"], term["pos"]) in seen:
                errors.append(f"{where}: repeated term {p[1]}")
            seen.add((term["ar"], term["pos"]))
            terms.append(term)
            cur["topics"][-1]["w"].append(p[0])
    for f in fields:
        if len(f["topics"]) < 3 or any(len(t["w"]) < 8 for t in f["topics"]):
            errors.append(f"sector {f['k']}: needs three topics with at least eight terms each")
    return fields, terms


def build(root=ROOT):
    root = Path(root).resolve()
    errors = []
    data = {name: rows(root, name, errors) for name in FORMATS}
    traditional = traditional_map(root)

    def check_zh(where, text):
        if any(c in traditional for c in text):
            errors.append(f"{where}: Traditional Chinese")

    def check_ar(where, text):
        missing = harakat_errors(text)
        if missing:
            errors.append(f"{where}: missing harakat in {' '.join(missing)}")

    seen = set()
    for name, entries in data.items():
        for entry in entries:
            identity = entry.get("id", entry.get("key"))
            if identity in seen:
                errors.append(f"{name}: duplicate {identity}")
            seen.add(identity)
            for field in CHINESE[name]:
                check_zh(f"{identity}.{field}", entry[field])
            for field in VOWELLED[name]:
                check_ar(f"{identity}.{field}", entry[field])
    for name, count in ORIGINAL.items():
        if len(data[name]) < count:
            errors.append(f"{name}: expected at least {count}, found {len(data[name])}")
    if len(data["letters"]) != 28 or len({entry["letter"] for entry in data["letters"]}) != 28:
        errors.append("alphabet: expected 28 distinct letters")
    if len(data["grammar_a1"]) != ORIGINAL["grammar_a1"]:
        errors.append("grammar_a1: the 20 original points live here; add new points to grammar/<level>.txt")
    units = {entry["id"]: entry for entry in data["units"]}
    counts = dict.fromkeys(units, 0)
    words = []
    for level, name in zip(LEVELS, WORD_FILES):
        for word in data[name]:
            word["level"] = level
            if not re.fullmatch(rf"ar-{level.lower()}-\d{{3,4}}", word["id"]) or not word["unit"].startswith(f"ar-{level.lower()}-u"):
                errors.append(f"{word['id']}: id and unit must belong to {level}")
            if word["unit"] not in units:
                errors.append(f"{word['id']}: unknown unit")
            else:
                counts[word["unit"]] += 1
            if unvowelled(word["ar"]) != word["bare"]:
                errors.append(f"{word['id']}: bare spelling does not match")
            if word["root"] != "—" and (len(word["root"]) != 3 or not all(AR_LETTER.fullmatch(c) for c in word["root"])):
                errors.append(f"{word['id']}: root must be three letters or — (not applicable or not recorded)")
            words.append(word)
    numbers = {}
    for position, unit in enumerate(data["units"], 1):
        match = re.fullmatch(r"ar-(a1|a2|b1|b2|c1)-u\d{2,3}", unit["id"])
        if not match or unit["index"] != str(position):
            errors.append(f"{unit['id']}: units are numbered 1…n in course order")
            continue
        unit["level"] = match.group(1).upper()
        numbers[unit["level"]] = unit["n"] = numbers.get(unit["level"], 0) + 1
        size = counts[unit["id"]]
        if position <= ORIGINAL["units"] and size != 10:
            errors.append(f"{unit['id']}: expected 10 words")
        elif not 5 <= size <= 14:
            errors.append(f"{unit['id']}: a unit has 5–14 words, found {size}")
    if [u["level"] for u in data["units"] if "level" in u] != sorted((u["level"] for u in data["units"] if "level" in u), key=LEVELS.index):
        errors.append("units: levels must follow A1, A2, B1, B2, C1")
    grammar = grammar_points(root, data["grammar_a1"], errors, check_zh, check_ar)
    sectors, terms = sector_data(root, errors, check_zh, check_ar, words)
    dialogues, scene_fields, scenes = talk_data(root, errors, check_zh, check_ar, {f["k"] for f in sectors})
    ids_path = root / "content/ar_ids.json"
    actual = {name: [row.get("id", row.get("key")) for row in data[name]] for name in FORMATS}
    actual.update(grammar=[p["key"] for p in grammar[ORIGINAL["grammar_a1"]:]], sector_terms=[t["id"] for t in terms],
                  dialogues=[d["id"] for d in dialogues], scenes=[s["id"] for s in scenes])
    if not ids_path.exists():
        errors.append("missing append-only content/ar_ids.json")
    else:
        identities = json.loads(ids_path.read_text(encoding="utf-8"))
        for name, current in actual.items():
            recorded = identities.get(name, [])
            was = set(recorded)
            if was - set(current):
                errors.append(f"{name}: a recorded ID is missing; IDs are never removed or renamed")
            elif [i for i in current if i in was] != recorded:
                errors.append(f"{name}: recorded IDs changed order")
            elif len(recorded) != len(current) and "--add-ids" not in sys.argv:
                errors.append(f"{name}: {len(current) - len(recorded)} new IDs are not in content/ar_ids.json (review them, then run with --add-ids)")
    if errors:
        return None, errors
    for name in ["grammar_a1", "phonics"]:
        for row in data[name]:
            row["examples"] = [{"ar": row.pop(f"ar{i}"), "zh": row.pop(f"zh{i}")} for i in range(1, 4)]
    for unit in data["units"]:
        unit["index"] = int(unit["index"])
    core = {"letters": data["letters"], "phonics": data["phonics"], "units": data["units"], "words": words, "grammar": grammar}
    plus = {"dialogues": dialogues, "sceneFields": scene_fields, "scenes": scenes, "sectors": sectors, "terms": terms}
    # The home screen shows these counts without opening the second payload.
    core["plus"] = {"dialogues": len(dialogues), "scenes": len(scenes),
                    "sceneFields": len(scene_fields), "fields": len(sectors), "terms": sum(len(t["w"]) for f in sectors for t in f["topics"])}
    core["ids"] = actual
    return {"core": core, "plus": plus}, []


def sources(root):
    files = [root / "content/ar" / f"{name}.tsv" for name in FORMATS]
    files += [root / "content/ar/grammar" / f"{level.lower()}.txt" for level in LEVELS]
    files += [root / "content/ar/talk/dialogues.tsv", root / "content/ar/talk/workplace.tsv", root / "content/ar/sectors.tsv"]
    return files + [root / "content/ar_ids.json", root / "content/ar/validation/TSCharacters.txt", Path(__file__).resolve()]


if __name__ == "__main__":
    args = [arg for arg in sys.argv[1:] if not arg.startswith("--")]
    root = Path(args[0]).resolve() if args else ROOT
    ids_path = root / "content/ar_ids.json"
    if "--init-ids" in sys.argv:
        if ids_path.exists():
            raise SystemExit("Refusing to overwrite the stable ID manifest")
        ids_path.write_text("{}\n", encoding="utf-8")
        sys.argv.append("--add-ids")
    built, errors = build(root)
    for error in errors[:200]:
        print(error)
    print(f"errors {len(errors)}")
    if errors:
        sys.exit(1)
    core, plus = built["core"], built["plus"]
    actual = core.pop("ids")
    if "--add-ids" in sys.argv:
        ids_path.write_text(json.dumps(actual, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    compact = {"ensure_ascii": False, "separators": (",", ":")}
    (root / "content/ar.generated.json").write_text(json.dumps(core, **compact) + "\n", encoding="utf-8")
    (root / "content/ar.plus.generated.json").write_text(json.dumps(plus, **compact) + "\n", encoding="utf-8")
    hashes = {file.relative_to(root).as_posix() if file.is_relative_to(root) else "scripts/ar_build.py":
              hashlib.sha256(file.read_bytes()).hexdigest() for file in sources(root)}
    (root / "content/ar.generated.sources.json").write_text(json.dumps(hashes, indent=2) + "\n", encoding="utf-8")
    print(f"words {len(core['words'])} · units {len(core['units'])} · grammar {len(core['grammar'])} · dialogues {len(plus['dialogues'])}"
          f" · workplace scenes {len(plus['scenes'])} · fields {len(plus['sectors'])} · field terms {len(plus['terms'])}")
