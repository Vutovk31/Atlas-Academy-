# Atlas Academy TAS v1.0 — RPG Real × Applied Learning (deferred integration contract)
Date: 2026-11-17
Status: SPECIFICATION ONLY / NOT IMPLEMENTED / OWNER VERIFIED: NO
Repository: Vutovk31/Atlas-Academy-
Branch: feat/functional-discovery-20261116
Baseline HEAD at inspection: 7dc1f49d1ae6d9a140922f94fe422f3933cab41a

## Scope and non-goals
User requested consideration of https://rpgreal.org/welcome and six supplied learning-prompt images. Preserve ONE PRODUCT / ONE SSOT. No second RPG application, second radar, new auth, new progress engine, or new automation. The owner's later structural-only instruction (50 HTML/CSS items S01–S50) remains the implementation gate. This document reserves the concept for AFTER structural acceptance. Do not alter production, Beta, routes, JS business logic, Progress v24, payment or UI during this intake.

## Evidence
- Six images supplied in conversation describe: accelerated practical learning under a timebox; error simulation with retries; minimal core explanation + three questions; seven-day goal-based plan; five diagnostic questions; Feynman explanation with feedback.
- https://rpgreal.org/welcome was opened 2026-11-17, but the page did not expose readable text to the web extraction tool. No claim is made about its features, API, licensing, accounts, or interoperability.
- Uploaded video was not established as an RPG Real technical specification. Do not infer integration endpoints.
- No permission to copy RPG Real branding, assets or proprietary content is established.

## Proposed mapping to existing Atlas Academy (future only)
1. First Win -> timeboxed real-world mission with measurable artifact; no automatic XP for viewing.
2. 100 practices -> real-error simulations, at least two attempts before hints, deterministic rubric.
3. 10 levels -> skill mastery thresholds backed by evidence, not a parallel level database.
4. Existing courses -> one-concept explanation, analogy, three comprehension questions.
5. Existing progress v24 -> seven-day plan with 45-minute task, criterion, and skip list, via existing progress interface only.
6. Existing skills -> five diagnostic questions and Feynman teach-back with user-controlled corrections.

## Acceptance criteria for future functional phase
A. One canonical skill ID shared with existing course/progress identifiers; no duplicate progression ledger.
B. Every mission has outcome, evidence, rubric, retry, and accessibility alternative.
C. XP/levels, if implemented, must be derived from existing Progress v24 without changing its schema without explicit approval.
D. AI feedback is marked provisional until independently verifiable or user-confirmed.
E. Existing navigation, First Win, 100 practices, 10 levels, Codex, and progress regression tests PASS.
F. Keyboard, 320–1920px responsive, zoom 125–200%, reduced motion and browser E2E PASS before release.
G. RPG Real integration only after verification of actual API, permission and terms; otherwise use independent learning-design inspiration, not a claimed service integration.
H. First pilot = one skill and six distinct teaching techniques, not a wholesale content migration.

## Prompt VN
RESTORE: inspected existing feature-branch HEAD.
AUDIT: six source images; RPG Real web page returned no extractable text.
HYPOTHESIS: skills become more useful when tied to verified action and mastery rather than passive content.
CHANGE BATCH: one documentation-only integration contract; ZERO runtime changes.
VERIFY: GitHub write verification required; browser and API integration NOT RUN.
EVIDENCE: this document; GitHub commit SHA on successful write.
NEXT ACTION: finish and browser-verify structural backlog S01–S50 before implementing a one-skill RPG learning pilot.
ROLLBACK: revert this documentation-only commit on feature branch.
