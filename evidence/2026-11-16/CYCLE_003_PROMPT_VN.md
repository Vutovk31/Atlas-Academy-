# Prompt VN — Cycle 003 / 2026-11-16

Branch: `feat/functional-discovery-20261116`
RESTORE: confirmed branch HEAD `4f2bee8d4a3f3bf1ff24109dde376fde96b3c65d`, tree `639032af75aa8fae7d4868885c556f7f287b0d6d`; read `domain.mjs`, `extension.mjs`, both previous test suites and Cycle 002 evidence. No existing contracts were reimplemented.
AUDIT: domain layer has source intake, filtering, recommendations, approval, progress operations, validation, import merge and export. Missing feature-safe route resolution, explicit opt-in preference schema, prioritized review queue, truthful connector readiness, non-destructive import preview, bounded ROAD pilot.
HYPOTHESIS: isolated orchestration layer can prepare safe UI wiring without changing native Atlas.
CHANGE BATCH — six independent contracts:
1. `resolveDiscoveryRoute`: disabled/unknown path always falls back to native; supports seven discovery routes.
2. `configureResearchPreferences`: explicit opt-in, source/topic/language dedup, remote fetch and autopublish disabled.
3. `prioritizeReviewQueue`: pending-only queue with evidence/rights gaps and risk flags.
4. `integrationReadiness`: only auth + healthcheck + scope allow a verified connector; otherwise not_connected.
5. `previewDiscoveryImport`: parse versioned JSON, quarantine invalid IDs, report conflicts without overwriting or writing.
6. `selectRoadPilot`: stable first five distinct ROAD IDs with valid HTTPS sources, no fabricated approval.
IMPLEMENTATION: `src/discovery/orchestration.mjs`, commit `f3cc8bc639d478599d40d389e299fa68ffa5300c`.
TEST CASES: `tests/discovery-orchestration.test.mjs`, commit `6dc7f47594047d7fe93251af99d10a36e79d66e8`, six Node test scenarios.
VERIFY: GitHub file writes PASS. Unit execution NOT RUN (local container execution unavailable); Node syntax NOT RUN; browser E2E NOT RUN; responsive/keyboard/reduced-motion NOT RUN (no UI changed). Existing Atlas live HEAD still UNKNOWN. No API or Google Drive integration claimed.
EVIDENCE: source and test files above; commit SHAs; test assertions in repository. Six tests are authored, NOT proven passing.
RISKS: client-side feature flags are not server authorization; imported progress must remain preview-only; connector readiness is a data contract, not real connectivity. `selectRoadPilot` needs real ROAD dataset and rights review before UI publication.
ROLLBACK: revert commits `6dc7f47` and `f3cc8bc` on feature branch. No DB migration, native progress mutation or production deployment.
NEXT_ACTION: run Node 20+ `node --test tests/discovery-*.test.mjs` in trusted environment, recover deployed Atlas HEAD, then wire the seven discovery routes behind disabled feature flag and run browser E2E.
OWNER VERIFIED: NO. Gate: development GO, deployment HOLD.
