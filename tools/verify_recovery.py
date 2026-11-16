#!/usr/bin/env python3
"""Verify recovered Atlas Academy source bytes and archival ZIP integrity."""
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
data = json.loads((root / "MANIFEST.json").read_text(encoding="utf-8"))
for entry in data["files"]:
    path = root / entry["path"]
    blob = path.read_bytes()
    assert len(blob) == entry["bytes"], f"Size mismatch: {path}"
    assert hashlib.sha256(blob).hexdigest() == entry["sha256"], f"SHA mismatch: {path}"
    print("PASS", entry["path"])
with ZipFile(root / "archive/2026-10-30/Atlas_Academy_SHOWCASE_20261030.zip") as z:
    assert z.testzip() is None, "ZIP CRC failure"
    assert z.read("index.html") == (root / "preview/index.html").read_bytes()
print("PASS ZIP CRC + embedded HTML matches")
