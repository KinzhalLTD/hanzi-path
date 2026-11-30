#!/usr/bin/env python3
"""Validate the source TSVs; emit the offline JSON, never runtime-generated lessons."""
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
FORMATS = {
    "letters": ["id", "letter", "name", "hint", "isolated", "initial", "medial", "final", "sound", "example", "meaning"],
    "words_a1": ["id", "unit", "ar", "bare", "translit", "zh", "pos", "gender", "plural", "root", "example", "exampleZh"],
    "grammar_a1": ["key", "titleZh", "pattern", "explanationZh", "ar1", "zh1", "ar2", "zh2", "ar3", "zh3", "wrong", "right"],
    "phonics": ["id", "titleZh", "titleAr", "explanationZh", "ar1", "zh1", "ar2", "zh2", "ar3", "zh3"],
    "units": ["id", "index", "titleZh"],
}
CHINESE = {
    "letters": ["hint", "sound", "meaning"],
    "words_a1": ["zh", "pos", "gender", "exampleZh"],
    "grammar_a1": ["titleZh", "explanationZh", "zh1", "zh2", "zh3"],
    "phonics": ["titleZh", "explanationZh", "zh1", "zh2", "zh3"],
    "units": ["titleZh"],
}
VOWELLED = {
    "letters": ["name", "example"],
    "words_a1": ["ar", "plural", "example"],
    "grammar_a1": ["pattern", "ar1", "ar2", "ar3", "wrong", "right"],
    "phonics": ["titleAr", "ar1", "ar2", "ar3"],
    "units": [],
}

def unvowelled(text):
    return "".join(c for c in unicodedata.normalize("NFC", text) if c not in MARKS)

def harakat_errors(text):
    """Check consonants, allowing real Arabic long vowels and silent article lam.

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
            if i == 0 and char in "اٱ" and len(clusters) > 1 and clusters[1][0] == "ل":
                continue
            if char == "ل" and i == 1 and clusters[0][0] in "اٱ" and i + 1 < len(clusters) and "ّ" in clusters[i + 1][1]:
                continue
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
    for number, fields in enumerate(csv.reader((line for line in lines if line and not line.startswith("#")), delimiter="\t"), 2):
        if len(fields) != len(FORMATS[name]) or any(not field.strip() for field in fields):
            errors.append(f"{file.name}:{number}: expected {len(FORMATS[name])} nonempty fields")
            continue
        result.append(dict(zip(FORMATS[name], fields)))
    return result

def build(root=ROOT):
    root = Path(root).resolve()
    errors = []
    data = {name: rows(root, name, errors) for name in FORMATS}
    dictionary = root / "content/ar/validation/TSCharacters.txt"
    traditional = {}
    for line in dictionary.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#") or "\t" not in line:
            continue
        source, targets = line.split("\t", 1)
        target = targets.split(" ")[0]
        if source != target:
            traditional[source] = target
    for name, entries in data.items():
        seen = set()
        for entry in entries:
            identity = entry.get("id", entry.get("key"))
            if identity in seen:
                errors.append(f"{name}: duplicate {identity}")
            seen.add(identity)
            for field in CHINESE[name]:
                if any(c in traditional for c in entry[field]):
                    errors.append(f"{identity}.{field}: Traditional Chinese")
            for field in VOWELLED[name]:
                if harakat_errors(entry[field]):
                    errors.append(f"{identity}.{field}: missing harakat in {' '.join(harakat_errors(entry[field]))}")
    for name, count in [("letters", 28), ("words_a1", 300), ("grammar_a1", 20), ("units", 30)]:
        if len(data[name]) != count:
            errors.append(f"{name}: expected {count}, found {len(data[name])}")
    if len({entry["letter"] for entry in data["letters"]}) != 28:
        errors.append("alphabet: expected 28 distinct letters")
    unit_ids = [entry["id"] for entry in data["units"]]
    for unit in unit_ids:
        if sum(word["unit"] == unit for word in data["words_a1"]) != 10:
            errors.append(f"{unit}: expected 10 words")
    for word in data["words_a1"]:
        if word["unit"] not in unit_ids:
            errors.append(f"{word['id']}: unknown unit")
        if unvowelled(word["ar"]) != word["bare"]:
            errors.append(f"{word['id']}: bare spelling does not match")
        if word["root"] != "—" and (len(word["root"]) != 3 or not all(AR_LETTER.fullmatch(c) for c in word["root"])):
            errors.append(f"{word['id']}: root must be three letters or explicit — for non-root words")
    ids_path = root / "content/ar_ids.json"
    if not ids_path.exists():
        errors.append("missing append-only content/ar_ids.json")
    else:
        identities = json.loads(ids_path.read_text(encoding="utf-8"))
        for name in FORMATS:
            actual = [row.get("id", row.get("key")) for row in data[name]]
            if identities.get(name) != actual:
                errors.append(f"{name}: stable ID manifest mismatch")
    if errors:
        return None, errors
    for name in ["grammar_a1", "phonics"]:
        for row in data[name]:
            row["examples"] = [{"ar": row.pop(f"ar{i}"), "zh": row.pop(f"zh{i}")} for i in range(1, 4)]
    data["words"] = data.pop("words_a1")
    data["grammar"] = data.pop("grammar_a1")
    for unit in data["units"]:
        unit["index"] = int(unit["index"])
    return data, []

if __name__ == "__main__":
    args = [arg for arg in sys.argv[1:] if not arg.startswith("--")]
    root = Path(args[0]).resolve() if args else ROOT
    if "--init-ids" in sys.argv:
        path = root / "content/ar_ids.json"
        if path.exists():
            raise SystemExit("Refusing to overwrite the stable ID manifest")
        format_errors = []
        initial = {name: [row.get("id", row.get("key")) for row in rows(root, name, format_errors)] for name in FORMATS}
        if format_errors:
            raise SystemExit("\n".join(format_errors))
        with path.open("x", encoding="utf-8") as stream:
            json.dump(initial, stream, ensure_ascii=False, indent=2)
            stream.write("\n")
    data, errors = build(root)
    for error in errors:
        print(error)
    print(f"errors {len(errors)}")
    if errors:
        sys.exit(1)
    target = root / "content/ar.generated.json"
    target.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    inputs = [root / "content/ar" / f"{name}.tsv" for name in FORMATS]
    inputs += [root / "content/ar_ids.json", root / "content/ar/validation/TSCharacters.txt", Path(__file__).resolve()]
    hashes = {str(file.relative_to(root)): hashlib.sha256(file.read_bytes()).hexdigest() for file in inputs}
    (root / "content/ar.generated.sources.json").write_text(json.dumps(hashes, indent=2) + "\n", encoding="utf-8")
