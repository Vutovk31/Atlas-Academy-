# Prompt VN Structural Cycle 006 — 2026-11-17
Status: LOCAL CANDIDATE; RELEASE HOLD; OWNER VERIFIED NO

RESTORE: source Cycle005 local HTML SHA256 3dd3ec884ad70e166f6d155f2bb8d2f4e0a396e334a7c0e79c938632db65bfc5; feature branch previously at 6c0cabb79eb52f9b6dd70c588af385c3a6e5c2b0. Canonical runtime HTML in GitHub NOT VERIFIED.

AUDIT: S01–S25 previously documented as local hypotheses, browser acceptance NOT RUN. S26–S30 are unique next IDs. Actual source has .panel, .setup-step, .launch-stephead and #view-home .hero-* selectors.

HYPOTHESIS: scoped spacing and width constraints may improve consistency without changing JS or markup.

CHANGE BATCH: local candidate only, five distinct CSS changes:
- S26: responsive padding for existing .panel cards; acceptance computed padding in [16,26]px, card within parent.
- S27: spacing between adjacent .panel siblings; acceptance consistent block gap 12–24px.
- S28: align-self:stretch for .panel at desktop; acceptance panels sharing a grid row align in height, without forced height.
- S29: constrain existing .setup-step and .launch-stephead content widths; acceptance no overflow from their descendants.
- S30: constrain home hero text/art widths and heading wrapping; acceptance hero readable at six target widths.

VERIFY: exact source SHA PASS; source and candidate script elements identical PASS; 12 style blocks unchanged count PASS; five unique CSS ID markers PASS; Chromium attempted and blocked with ERR_BLOCKED_BY_ADMINISTRATOR, so browser/scrollWidth/dropdown/screenshot/keyboard/zoom/regressions NOT RUN. Impact UNKNOWN, NOT DONE. No CSS overflow clipping mask added.

EVIDENCE: candidate local SHA256 8451fdd03b61ee1be42bfd974bf1355af4927a3a0cc936b2cc5c9e1b03c3a30f; local PATCH.diff and MANIFEST.json. Candidate HTML is NOT in GitHub. This report is documentation only.

RISKS: .panel + .panel may affect stacked cards; stretch only applies when parent supports it; selectors may not cover dynamic runtime components. No acceptance without browser.

ROLLBACK: restore Cycle005 candidate SHA256 3dd3ec884ad70e166f6d155f2bb8d2f4e0a396e334a7c0e79c938632db65bfc5. Main, Beta, production, JS, routes, auth, progress and payments untouched.

LESSON: static presence of selectors is not evidence of layout correctness; Chromium policy is a hard QA gate.

ONE NEXT ACTION: verify canonical runtime HTML and run permitted browser geometry tests at 320/390/768/1024/1440/1920, including zoom and dropdown, before accepting S01–S30.
