#!/usr/bin/env python3
"""Atlas Academy: offline verification of a proof manifest, without network access.
Usage: python verify_proof_v59.py proof.json [--root DIR]
Manifest example:
{"artifacts":[{"path":"output/index.html","sha256":"<64 hex chars>"}]}
The paths must be inside --root. Missing files, mismatches, unsafe paths fail closed.
"""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path


def verify(manifest: Path, root: Path) -> dict:
    base = root.resolve(strict=True)
    payload = json.loads(manifest.read_text(encoding="utf-8"))
    artifacts = payload.get("artifacts")
    if not isinstance(artifacts, list) or not artifacts:
        raise ValueError("artifacts must be a nonempty list")
    results = []
    seen = set()
    for entry in artifacts:
        if not isinstance(entry, dict):
            raise ValueError("each artifact must be an object")
        relative, expected = entry.get("path"), entry.get("sha256")
        if not isinstance(relative, str) or not relative or not isinstance(expected, str):
            raise ValueError("each artifact needs path and sha256 strings")
        if not re.fullmatch(r"[a-fA-F0-9]{64}", expected):
            raise ValueError("sha256 must contain 64 hexadecimal characters")
        if relative in seen:
            raise ValueError("duplicate artifact path: " + relative)
        seen.add(relative)
        target = (base / relative).resolve()
        if not target.is_relative_to(base) or target == base:
            raise ValueError("artifact path escapes root: " + relative)
        if not target.is_file():
            results.append({"path": relative, "pass": False, "reason": "missing-file"})
            continue
        digest = hashlib.sha256()
        with target.open("rb") as stream:
            for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                digest.update(chunk)
        actual = digest.hexdigest()
        results.append({"path": relative, "pass": actual.lower() == expected.lower(),
                        "expected": expected.lower(), "actual": actual})
    return {"passed": all(row["pass"] for row in results),
            "checked": len(results), "results": results}


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify local artifact SHA-256 evidence")
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    args = parser.parse_args()
    try:
        report = verify(args.manifest, args.root)
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return 0 if report["passed"] else 1
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        print(json.dumps({"passed": False, "error": str(exc)}, ensure_ascii=False))
        return 2


if __name__ == "__main__":
    sys.exit(main())
