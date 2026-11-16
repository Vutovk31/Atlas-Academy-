# Atlas Academy — Prompt VN Structural Cycle 004 (2026-11-17)

**Scope:** S16–S20, CSS only, local HTML candidate. **Not a production release.**

RESTORE: Existing feature branch HEAD at start: `7b41987babebc4758e0790da9c9b13373d27074a`. Local Cycle003 HTML SHA-256: `139b55d22c976c69204b043f5342d6000b88d17a57617f89e629402469dad22e` (matches prior report). This HTML is **not confirmed** as the canonical deployed GitHub runtime.

AUDIT: Previous S01–S15 represented in local source. No repeat IDs. Hypothesis: header layout and navigation need scoped rules for narrow screens, control sizes, selected states, progress and hierarchy.

CHANGE BATCH in local HTML candidate:
- **S16:** mobile header first-row brand/menu layout. Acceptance: brand and menu remain visible at <=920px.
- **S17:** consistent nav link/summary minimum heights. Acceptance: 38px desktop / 44px mobile computed min-height.
- **S18:** non-color-only active indicator on links and dropdown parent. Acceptance: selected route visually identifiable.
- **S19:** stable header progress track and numeric counter. Acceptance: existing progress value remains visible without overflow.
- **S20:** clear primary/secondary navigation separation. Acceptance: existing first-win link and secondary dropdown remain visually distinct.

VERIFY: six static assertions PASS: original script blocks unchanged, one scoped style, five unique IDs, no overflow-x clipping, nav HTML unchanged, input SHA match. Browser E2E/responsive/keyboard/zoom/screenshot **NOT RUN**; Chromium headless local attempt timed out, no policy bypass attempted. Impact UNKNOWN. No source HTML committed; only this evidence document is pushed.

Candidate SHA-256: `b9c347e52f07071916ba8e4bb5f8df9fec44e3a23b8fd63773d305556221ebea`. Source: local Cycle003. Candidate, PATCH.diff, MANIFEST.json and report provided as conversation ZIP. This commit does not update main/production/Beta, auth, JS, progress or payments.

Risk: existing mobile header and dropdown may still clip/overlap. No S16–S20 defect marked DONE until browser acceptance.

Rollback: replace candidate with Cycle003 HTML.

Prompt VN lesson: five independent scoped CSS hypotheses are not five verified fixes. **ONE NEXT ACTION:** run browser geometry/keyboard/zoom verification for S01–S20 against the actual canonical runtime, then commit tested HTML to feature branch only.

OWNER VERIFIED: NO. RELEASE: HOLD.
