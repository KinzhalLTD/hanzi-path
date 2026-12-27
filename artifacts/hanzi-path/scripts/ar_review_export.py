#!/usr/bin/env python3
"""Export the authored course for independent Arabic and Chinese reviewers."""
import csv
import importlib.util
import sys
import os
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("ar_build", ROOT / "scripts/ar_build.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

def leaves(value, path=""):
    """Every text of a record with a readable field path: examples_1_ar, turns_2_choices_1_note …"""
    if isinstance(value, dict):
        for key, item in value.items():
            yield from leaves(item, f"{path}_{key}" if path else key)
    elif isinstance(value, list):
        for number, item in enumerate(value, 1):
            yield from leaves(item, f"{path}_{number}")
    elif not isinstance(value, bool):
        yield path, value


def export(root=ROOT):
    data, errors = module.build(root)
    if errors:
        print("\n".join(errors))
        print(f"errors {len(errors)}")
        return 1
    path = Path(root) / "docs/review/arabic_course.csv"
    path.parent.mkdir(parents=True, exist_ok=True)
    columns = ["section", "stable_id", "field", "text", "Arabic_reviewer", "Chinese_reviewer", "correction", "approval"]
    if path.exists():
        with path.open(encoding="utf-8-sig", newline="") as stream:
            existing = csv.DictReader(stream)
            if existing.fieldnames != columns or any(
                row["Arabic_reviewer"] or row["Chinese_reviewer"] or row["correction"]
                or row["approval"] != "PENDING" for row in existing
            ):
                print("Refusing to overwrite annotated review. Preserve it and move it aside before exporting a new worksheet.")
                return 1
    with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, encoding="utf-8-sig", newline="", delete=False) as stream:
        temporary = Path(stream.name)
        writer = csv.writer(stream)
        writer.writerow(columns)
        sections = {**data["core"], **data["plus"]}
        for section, entries in sections.items():
            if not isinstance(entries, list):
                continue  # the ID lists and the count summary are not teaching text
            for entry in entries:
                identity = entry.get("id", entry.get("key", entry.get("k")))
                if not isinstance(entry, dict):
                    continue
                for key, value in leaves(entry):
                    writer.writerow([section, identity, key, value, "", "", "", "PENDING"])
        stream.flush()
        os.fsync(stream.fileno())
    temporary.replace(path)
    print("review export: docs/review/arabic_course.csv (human review PENDING)")
    return 0

if __name__ == "__main__":
    sys.exit(export(Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT))
