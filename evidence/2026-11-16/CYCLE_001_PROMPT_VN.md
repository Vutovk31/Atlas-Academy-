# Atlas Academy Prompt VN — Cycle 001 (2026-11-16)
Branch: `feat/functional-discovery-20261116`
Base reviewed: `27bc06798dd045d7356d1c2a5cbbb33ceb46ffe3`
Code commit: `33d95dcd31faab3548c042e4e6cc9d6e690d2b0c`
Test commit: `fea528b06ead3ecfc48062d3bfa15673dd1f9aee`
Owner verified: NO; production modified: NO.

## RESTORE / AUDIT
Read existing GitHub recovery tree and owner P0 roadmap. Repository contains `preview/index.html` (historical monolithic HTML), archived snapshots, manifest and recovery status; no verified deployed canonical HEAD, no native auth or Progress v24 schema available. Prior branch only documented roadmap; this cycle adds actual isolated code. No duplicate Radar or auth created.

## HYPOTHESIS
Implement reusable, side-effect-free domain primitives before touching legacy HTML. Five different feature contracts are independently testable and reversible.

## CHANGE BATCH — five functional improvements
1. **Source intake and platform identification:** HTTPS URL normalization, tracker stripping, platform identification with hostname boundaries, duplicate rejection, candidate created unverified/pending/unknown.
2. **Unified content search:** combined full-text, topic, language, format and status filters.
3. **Skill routes:** approved-only, relevant skill route selection with level priority and deterministic ordering.
4. **Editorial gate:** reject approval unless editor, source verification, rights review and acceptable license status are present.
5. **Learning state:** immutable start/favorite/unfavorite/note/complete transitions keyed by resource ID, without touching native Progress v24.

Files: `src/discovery/domain.mjs` and `tests/discovery-domain.test.mjs`. No CSS changes; no root HTML replacement.

## VERIFY
GitHub file creation: PASS (two commits returned).
Test suite: **NOT RUN** (this execution environment did not provide a working Node runtime). Six Node built-in test cases committed but not executed. Browser E2E: NOT RUN. Native Atlas integration: NOT RUN. API integrations: NOT CONNECTED. Security review: preliminary only; domain helpers must never be treated as an API security boundary. All candidate data untrusted.

Run in a Node 20+ checkout:
```sh
node --check src/discovery/domain.mjs
node --test tests/discovery-domain.test.mjs
```

## EVIDENCE
Commit SHAs above, source and test paths. No fabricated PASS count. Real user-facing buttons not yet wired. Actual deployed target SHA UNKNOWN.

## ROLLBACK
Revert commits `fea528b` and `33d95dc` from feature branch, or remove two new files. No database migrations, no external calls, no user state mutated.

## NEXT ACTION
Verify tests with Node in permitted environment; recover canonical live Atlas HEAD and wire the new intake/search into native navigation behind a disabled-by-default feature flag. Do not integrate Progress v24 without schema audit.
