# Prompt VN — Cycle 004 — 2026-11-16

## RESTORE
Branch HEAD before changes: `64a5fb919f9568a4548e315939feff0538d26ab1`, tree `0ccc92dac72e9152ca25d346bf51b75d3a781ea0`. Read GitHub tree, manifest, Cycle 003, and all three existing discovery domain modules. The only existing `preview/index.html` is 1,686,607 bytes per recovery manifest and is not confirmed to be the current deployed runtime. MAESTRO V126 source is missing.

## AUDIT
Cycles 001–003 delivered pure data contracts but no UI wiring. No real Node test execution or browser E2E was evidenced. Avoid reimplementing domain operations; introduce a scoped UI controller that uses them.

## HYPOTHESIS
A standalone DOM controller mounting into a caller-supplied element can provide working interactions in an existing Academy shell without touching native Progress v24. It does NOT by itself connect to the deployed site.

## CHANGE BATCH — five distinct user interactions
1. **Scoped navigation:** five sections (library, skills, routes, inbox, notes), `aria-current`, no replacement of existing Atlas shell. Acceptance: controller switches section and renders it.
2. **Library/skills discovery:** search by catalog text using existing `filterResources`; open external sources only via HTTPS links with `noopener noreferrer`. Acceptance: query filters and links remain safe.
3. **Five-item ROAD pilot:** route section calls `selectRoadPilot`, capped at five valid records. Acceptance: stable IDs and no claim of approval.
4. **Social Inbox manual intake:** URL form uses existing `createCandidate`, HTTPS-only, dedup, always pending/unverified. Acceptance: duplicate/unsafe links rejected.
5. **Notes/favorites/completion:** existing `updateLearningState` applied only to isolated preview storage. Acceptance: persists after remount, no native progress writes.

Supporting changes: `loadPreview/savePreview` with invalid JSON fallback and size limit; 6 Node test cases; feature-branch CI workflow to run syntax and all discovery suites. Fixed input re-render on every keystroke (now change event).

## IMPLEMENTATION / COMMITS
- `4f2ca1eacf3c7ca2871639d3a5c399c3e024f3d1` new `src/discovery/ui-controller.mjs`.
- `24074b8f8888814853a96088c7cb535754790f4a` new `tests/discovery-ui-controller.test.mjs`.
- `80e9a5fe3ff5b9d4a1685c846241451235ff1cbd` search focus and link guard fix.
- `2e7eba22a6940d76a92d6c2747f70d196b102e9c` new `.github/workflows/discovery-tests.yml`.

## VERIFY
- GitHub commits / file creation: PASS.
- Node syntax / unit tests: NOT RUN in this session (local container tool failed). Tests are authored, not proven green.
- GitHub Actions: workflow committed, but no run observed in branch query at report time. NOT VERIFIED.
- Browser E2E, responsive, keyboard navigation, reduced-motion: NOT RUN. `aria` markup exists, not an accessibility certification.
- Live Atlas UI integration, API ingestion, Google Drive sync: NOT RUN.
- No production deployment; no main, native Progress v24, payments or First Win changes.

## RISKS
- Controller is a feature module, not yet imported by existing Atlas runtime; owner still cannot click these sections on the live site.
- Local preview storage is not multi-device sync or a substitute for native progress.
- Catalog input is untrusted; this module uses textContent but still needs full threat-model and CSP review.
- `savePreview` can throw on storage quota; needs UX error handling.
- Test suite does not yet mount real DOM, so five interactions are implemented but NOT browser verified.

## ROLLBACK
Revert commits listed above on feature branch or leave `createDiscoveryController` unimported. No database migration, production config or native data changes.

## ONE NEXT ACTION
Restore canonical deployed Atlas HEAD and import `createDiscoveryController` into existing navigation under disabled feature flag; add DOM/browser E2E and execute Node tests. Then source and validate real ROAD 5 before enabling.
OWNER VERIFIED: NO. Gate: development GO; release HOLD.
