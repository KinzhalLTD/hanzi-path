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
        for section, entries in data.items():
            for entry in entries:
                identity = entry.get("id", entry.get("key"))
                for key, value in entry.items():
                    if key == "examples":
                        for i, example in enumerate(value, 1):
                            writer.writerow([section, identity, f"example_{i}_ar", example["ar"], "", "", "", "PENDING"])
                            writer.writerow([section, identity, f"example_{i}_zh", example["zh"], "", "", "", "PENDING"])
                    else:
                        writer.writerow([section, identity, key, value, "", "", "", "PENDING"])
        stream.flush()
        os.fsync(stream.fileno())
    temporary.replace(path)
    print("review export: docs/review/arabic_course.csv (human review PENDING)")
    return 0

if __name__ == "__main__":
    sys.exit(export(Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT))
