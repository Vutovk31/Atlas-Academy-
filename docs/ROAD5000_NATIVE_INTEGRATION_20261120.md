# Atlas Academy / ROAD 5000 native integration
Date: 2026-11-20
Status: FEATURE REVIEW / NOT OWNER APPROVED

## One catalog / one Atlas interface
- Entry point: Atlas Academy navigation **#road5000** inside existing `preview/index.html`.
- Dataset: Original `preview/road5000.html`, `script#dataset` (306 unique IDs), `script#taxonomy` (53 topics). Browser retrieves this canonical dataset on demand; do not replace it with generated subsets or assume 5000 available.
- Integration: `road5000-integrated.js` renders a native Atlas view with original ROAD5000 source names, links, topics and metadata.
- Warm styling: `road5000-integrated.css` with original embedded warm hero asset extracted as `road-hero.webp`.
- Legacy `road5000.html` is kept as original reference, data SSOT and fallback; Atlas navigation routes to `#road5000`, not a second website.
- Progress storage: `localStorage['atlas_road5000_progress_v2']` is shared with the original ROAD5000 page; retains favorite/done/note fields, while Academy's separate 100-practice state remains unchanged. Progress is local, not server-synced.
- Catalog data retains editorial/verification status. Links only; third-party playback/login is not guaranteed. No paywalls bypassed.
- Features: native library, search, topics (including unfilled), route/category group browsing, Russian/source/format/level sorting filters, listening-mode, favorites, done, notes, local progress import/export, full catalog export, original source links.

## Acceptance
- `tests/road5000-browser.mjs`: 24 Chromium viewport×zoom cases plus genuine fetch, source checksum/count/uniqueness, search, listening, routes, topic navigation, notes, favorite, done after reload, core Atlas routes.
- `tests/structural-browser.mjs`: existing P0 responsive checks are preserved.
- CI workflow runs both browser tests on the feature branch when integration files change.

## Non-goals and open checks
- Do not claim all historical proposed 450 materials are integrated until evidenced/approved.
- Catalog includes 306 records, and not all third-party URLs are playback-verified.
- No shared server identity, cloud progress sync or user submission backend.
- Real owner design acceptance and manual mobile cross-browser QA are outstanding.
- No main merge/deploy without explicit owner sign-off; any direct deployment here is preview only.

## Rollback
- Previous feature branch HEAD: `4e7ac53eb6bd2f5d68ae1aeb383b666a38a1ff53`.
