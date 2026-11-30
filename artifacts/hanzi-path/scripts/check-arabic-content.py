#!/usr/bin/env python3
"""Negative fixtures prove validation rejects broken curriculum, not just our data."""
import importlib.util
import shutil
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("ar_build", ROOT / "scripts/ar_build.py")
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)
_, errors = build.build(ROOT)
assert not errors, errors
def empty_chinese(lines):
    fields = lines[1].split("\t")
    fields[5] = ""
    lines[1] = "\t".join(fields)

cases = [
    ("missing harakat", lambda lines: lines.__setitem__(1, lines[1].replace("مَرْحَبًا", "مرحبا", 1))),
    ("Traditional Chinese", lambda lines: lines.__setitem__(1, lines[1].replace("你好", "學習", 1))),
    ("duplicate ID", lambda lines: lines.__setitem__(2, lines[2].replace("ar-a1-002", "ar-a1-001", 1))),
    ("empty Chinese", empty_chinese),
]
for name, change in cases:
    with tempfile.TemporaryDirectory() as folder:
        root = Path(folder)
        shutil.copytree(ROOT / "content", root / "content")
        file = root / "content/ar/words_a1.tsv"
        lines = file.read_text(encoding="utf-8").splitlines()
        original = list(lines)
        change(lines)
        assert lines != original, f"Fixture did not change its input: {name}"
        file.write_text("\n".join(lines) + "\n", encoding="utf-8")
        _, errors = build.build(root)
        assert errors, f"Validator accepted {name}"
        print(f"PASS: rejected {name}")
print("PASS: production curriculum errors 0")
review_spec = importlib.util.spec_from_file_location("ar_review", ROOT / "scripts/ar_review_export.py")
review = importlib.util.module_from_spec(review_spec)
review_spec.loader.exec_module(review)
with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    shutil.copytree(ROOT / "content", root / "content")
    assert review.export(root) == 0
    file = root / "docs/review/arabic_course.csv"
    import csv
    with file.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream)
        columns, entries = reader.fieldnames, list(reader)
    entries[0]["Arabic_reviewer"] = "fixture"
    with file.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=columns)
        writer.writeheader()
        writer.writerows(entries)
    before = file.read_bytes()
    assert review.export(root) == 1
    assert file.read_bytes() == before
print("PASS: reviewer annotations are not overwritten")
