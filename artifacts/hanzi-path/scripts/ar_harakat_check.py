#!/usr/bin/env python3
"""Check teaching fields, not deliberately unvowelled roots or letter shapes."""
import importlib.util
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("ar_build", ROOT / "scripts/ar_build.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
errors = []
for name in module.FORMATS:
    for row in module.rows(ROOT, name, errors):
        for field in module.VOWELLED[name]:
            missing = module.harakat_errors(row[field])
            if missing:
                errors.append(f"{name}:{row.get('id', row.get('key'))}:{field}: {' '.join(missing)}")
print("\n".join(errors) if errors else "Arabic teaching fields checked (letter shapes and roots excluded).")
print(f"errors {len(errors)}")
sys.exit(bool(errors))
