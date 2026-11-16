# Prompt VN — Cycle 002 / 2026-11-16
Branch: feat/functional-discovery-20261116. Prior HEAD: f2e7fa110854a4b7236644ecae928c1e2baa52db.
RESTORE: fetched tree (SHA 44072fc4e2f2fa3272ae46660976a50338329b8d), domain.mjs, six previous tests, cycle 001 evidence and existing roadmap. Verified previous changes to avoid duplicates.
AUDIT: Existing source is historical preview, not proven deployed runtime; domain primitives exist but no catalog validation, safe bulk inbox merge, explicit verified skill paths, review transition or portable export.
HYPOTHESIS: add isolated data-plane functions with restrictive defaults, without touching auth, payments, Radar or Progress v24.
CHANGE BATCH (five separate contracts):
1. validateRoadCatalog: stable ROAD IDs, duplicate/unsafe URL rejection, initial pending/unverified/unknown; criterion malformed input is quarantined.
2. transitionCandidate: explicit editorial state transition and rights/evidence gate; criterion unverified material cannot be approved.
3. buildSkillPath: recommendations limited to approved, verified, rights-cleared resources; criterion pending resources never enter learning route.
4. mergeInbox: batch source import with URL deduplication and removal of incoming claimed approvals; criterion duplicate tracked and imported record pending.
5. exportDiscoveryData: versioned JSON export of scoped discovery progress/metadata; criterion no native Atlas state or API credentials touched.
Commits: d3d063138990d19dcbeb60d11449b325736ee9a5 (implementation), 7bbe87e55e447b476e21af17fb6812da4e146f20 (five new test cases).
VERIFY: GitHub create_file PASS. Node runtime execution NOT RUN (runtime unavailable during this run). New test cases committed but NOT EXECUTED. Browser E2E NOT RUN. Responsive/keyboard/reduced-motion NOT RUN (no UI changed). Canonical live Atlas HEAD UNKNOWN. No platform API connected.
EVIDENCE: src/discovery/extension.mjs; tests/discovery-extension.test.mjs; commit SHAs. Do not represent this as production integration.
RISK: Preview is monolithic and cannot safely be assumed to match deployed Atlas; editor role must be enforced by authenticated server, not by client-side helper. URL validation is not SSRF protection for server fetch.
ROLLBACK: revert the two commits on feature branch; no database migrations, no live user data touched.
ONE NEXT ACTION: execute Node 20+ test suites and recover actual deployed Academy runtime before binding the new five contracts to native routes and Progress v24.
GO: isolated feature-branch development. HOLD: merge/deployment/owner acceptance.
