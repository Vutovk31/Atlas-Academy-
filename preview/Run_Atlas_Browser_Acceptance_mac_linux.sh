#!/usr/bin/env bash
# Atlas Academy — local browser acceptance launcher (functional replacement, 2026-11-20).
# Source: https://github.com/Vutovk31/Atlas-Academy-
# Run from a checked-out repository with: bash preview/Run_Atlas_Browser_Acceptance_mac_linux.sh
# This script never publishes or merges code. Requires Node.js >=20 and npm.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "ERROR: Node.js and npm are required. Install Node.js 20+ first." >&2
  exit 2
fi
if ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 20 ? 0 : 1)'; then
  echo "ERROR: Node.js 20+ required." >&2
  exit 2
fi
if [ ! -f preview/index.html ] || [ ! -f tests/structural-browser.mjs ] || [ ! -f tests/road5000-browser.mjs ]; then
  echo "ERROR: Run this script from a complete Atlas Academy checkout." >&2
  exit 2
fi
if [ ! -d node_modules/playwright ]; then
  echo "Installing local Playwright dependency (no global install)..."
  npm install --no-save --no-package-lock --ignore-scripts playwright
fi
if ! node -e 'import("playwright").then(()=>process.exit(0)).catch(()=>process.exit(1))'; then
  echo "ERROR: Playwright dependency is unavailable." >&2
  exit 2
fi
echo "Ensuring Chromium browser is available..."
npx playwright install chromium
echo "Running Atlas structural QA..."
node tests/structural-browser.mjs
echo "Running ROAD 5000 functional QA..."
node tests/road5000-browser.mjs
echo "PASS: Both browser QA scripts completed. Inspect artifacts/ for evidence."
