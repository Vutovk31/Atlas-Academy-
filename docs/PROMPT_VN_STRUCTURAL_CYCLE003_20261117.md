# Prompt VN Structural Cycle 003 — 2026-11-17

RESTORE: local Cycle002 HTML SHA256 `f180f2a0120517fb12af679197e1c1cb928987213ea2628b7348a89b15ae57e4`. Verified GitHub feature HEAD before cycle `3443b6e2dc4cf060f433d9f36542fb4df899f694`; it contains documentation, not a verified deployed HTML baseline.

AUDIT: S01–S10 previously implemented locally and pending browser acceptance. No duplicate IDs in this batch. The desktop nav has `overflow-x:auto`, which can clip the dropdown despite z-index.

CHANGE BATCH (local candidate HTML):
- S11: flex regions preserve logo and navigation; criterion stable brand and remaining nav width at >=921px.
- S12: single-row desktop header with min-height 66px; criterion no header wrapping at >=921px.
- S13: anchored dropdown bounded to viewport; criterion dropdown rect stays within viewport.
- S14: remove scroll clipping from desktop nav and reduce link padding; criterion visible dropdown, no horizontal overflow at 1024/1440/1920.
- S15: header stacking isolation and open menu layer; criterion dropdown above page content without covering other dialogs.

VERIFY: 8/8 local static assertions PASS, inline JS unchanged PASS. Browser E2E, screenshots, keyboard, zoom, reduced-motion, computed scrollWidth: NOT RUN. Impact UNKNOWN; OWNER VERIFIED NO. Potential risk: 921–1050px header density may still overflow. No production/main/Beta modifications.

Output HTML SHA256: `139b55d22c976c69204b043f5342d6000b88d17a57617f89e629402469dad22e`. Patch SHA256: `e152c75cf67ef5614ae428725b2c696ed9d7f74e61b43888c99fcceeaa9a8118`. The actual HTML and patch are attached as conversation ZIP, **not committed to GitHub**. Rollback: restore Cycle002 HTML.

Prompt VN lesson: z-index alone does not fix clipping ancestors; do not close visual defects based on CSS static checks.

ONE NEXT ACTION: browser-verify at 390/768/921/1024/1440/1920 and zoom 125–200%; fix any actual overflow before S16–S20.
