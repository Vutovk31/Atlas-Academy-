# Atlas Academy — Functional Discovery P0 (2026-11-16)

**Owner review:** existing TAS109 UI is functionally incomplete; design scored 2/10. Prioritize working functionality; defer hero/visual redesign. This is an INCREMENTAL PLAN for the existing product, not a new Academy.

## Required navigation and capabilities
1. **Стань лучше / Совершенствование**: entry point for beginner and expert learning paths, skill discovery, recommendations, practical exercises and proof of learning.
2. **Библиотека знаний**: import ROAD105 preserving stable `road-001`…`road-105`, search/filter/topic/creator/language, notes, favorites, completion. Scale editorially toward ROAD1000 (target, not current verified count).
3. **Global Tool Radar**: one existing Radar, not a duplicate; intake, deduplication, provenance, scoring, review.
4. **Social research**: Instagram, Telegram, TikTok, YouTube and authorized sources; opt-in filters, manual URL intake first, platform-approved APIs later; do not claim access to private Saved or generic global search.
5. **Double Drive / Google Drive**: opt-in knowledge intake and permitted files, source links, provenance, rights, separate consent and quotas. Google Drive sync NOT CONNECTED.
6. **Useful skill search**: query by outcome/skill/role/level; route into lessons and hands-on practice.
7. **All navigation must open functional sections**; broken extra-section buttons are P0 usability defects.
8. **Existing knowledge**: preserve archived materials, references, evidence, original content rights and user data. No unauthorized media downloads.
9. **Sync**: native Atlas auth/Progress v24 only after target schema verification; do not create parallel production accounts or progress DB.
10. **Design**: P1 after functional acceptance. Target Spatial Midnight / Digital Matter / Obsidian Crystal; owner rated current design 2/10.

## Current available functional preview (LOCAL, not deployed)
Source: `Atlas_Academy_Review_20261116/index.html` (TAS109 review) plus a **scoped additive overlay** containing all 105 archived ROAD entries and sections:
- Library: 105 entries, live client-side search/filter by topic, language and status.
- Skills: task-oriented entry links into library search.
- Routes: first five `road-001`…`road-005` and guided workflows.
- Radar / Social Inbox: manual HTTPS URL intake with pending/unverified/unknown status and duplicate URL rejection.
- Notes: local notes, favorites, completion and JSON export.
- Integrations: explicit status of disconnected APIs and sync.

**Preview state uses `atlas-discovery-local-preview-v1` localStorage only. This is NOT native Progress v24 and is NOT production-ready.** The original application JS is left untouched. The preview HTML exists as a generated conversation artifact and MUST be imported as a verified source before merge; do not claim this branch contains the HTML unless it is actually uploaded.

## Evidence and limitations
- Original preview SHA-256: `cfba2ae5e3728a296142eab0ed9efad957e31e893e4880ef55de5b77d9139e1e` (review package)
- Functional preview SHA-256: `2d229bc1a43709141b018165941409cf4028d171204b751edb0f9d965a5d45dd`
- ROAD105: 105 records loaded from `ATLAS_SOCIAL_INTELLIGENCE_CORE_v1.0_2026-11-16.zip`.
- Node.js `--check` for additive module: PASS.
- Playwright Chromium launches but navigation to local file is blocked by `ERR_BLOCKED_BY_ADMINISTRATOR`. E2E: NOT RUN. No sandbox/policy bypass.
- Live social API, Google Drive sync, existing native Atlas auth/progress integration: NOT CONNECTED / NOT VERIFIED.
- Current canonical deployed Atlas HEAD: UNKNOWN. Repository recovery branch is historical, not verified production source.
- OWNER VERIFIED: NO. No changes to main, production, Beta or payments.

## Prompt VN cycle
RESTORE (source/manifest/hash) → AUDIT (architecture, routes, native persistence) → HYPOTHESIS (one gap) → ONE CHANGE (reversible scoped feature) → VERIFY (Node, unit, browser E2E if permitted, regression) → EVIDENCE (SHA, screenshots, logs, diff) → NEXT_ACTION.

## Implementation gates
- Gate 0: identify current deployed Atlas source SHA and release baseline; preserve donor ZIP.
- Gate 1: five genuine ROAD entries, real clickable module, manual source intake, tested search/filter/notes/favorites.
- Gate 2: native route, auth and Progress v24 integration, verified browser E2E; no regression to First Win, 100 practices, payments.
- Gate 3: connect authorized social APIs and existing Radar with editorial review; optional Drive sync.
- Gate 4: expand to 105 and then toward 1000 reviewed resources.
- Gate 5: owner functional acceptance, then premium design iteration.

## Rollback
Feature-flag `atlas_discovery_enabled=false`, remove scoped module, retain source archive, no schema migrations or production changes until explicit approval.

**ONE NEXT ACTION:** locate actual deployed Academy HEAD and integrate the five-record feature into native navigation and persistence with permitted browser E2E.
