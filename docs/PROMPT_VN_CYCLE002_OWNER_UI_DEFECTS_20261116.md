# Atlas Academy Cycle 002 — owner-reported UI defects

Date: 2026-11-16. Source: locally generated Cycle001 HTML, TAS109 historical preview; deployed Atlas SHA unknown.

## Owner observations
- Multiple lower-page sections appear too wide, off-center and clipped relative to the First Win section.
- `Ещё разделы` dropdown does not appear as expected.
- Owner wants existing Atlas Academy technical pages and buttons finished FIRST; do not currently develop Radar, Instagram/TikTok/Telegram crawlers, video recommendations, or general redesign.
- Design rated weak; deferred until functionality is accepted.

## Local Cycle002 HTML changes
C002-01 cap horizontal overflow at viewport. C002-02 normalize `.wrap` max-width and responsive padding. C002-03 ensure route and level grids use `minmax(0,1fr)` and collapse responsively. C002-04 ensure dropdown open state appears above content and scrolls. C002-05 keyboard Enter/Space, ARIA state, outside-click and navigation-close for dropdown.

## Evidence
Generated local HTML SHA256 `93af3b09931b7ce720cb9f8c77fc3f80029068ca8292efd289608e954ddbd813`. Node --check PASS; 4 structural assertions PASS. Browser E2E NOT RUN. These changes are not yet confirmed as fixes in owner's browser. Preview is a separate conversation artifact, not yet pushed to this GitHub branch.

## Prompt VN findings
Treat screenshot observations as regression test requirements. Do not conflate syntax checks with browser acceptance. Need actual deployed source baseline, route-by-route click testing, overflow measurements (`scrollWidth` vs `clientWidth`) at 390/768/1440, and screenshots. Batch of five code adjustments is not proof of five fixed bugs. Preserve core and rollback to Cycle001 HTML if regression.

## NEXT ACTION
Recover deployed Atlas source, reproduce overflow and dropdown on owner browser dimensions, run real E2E, then import tested fixes into existing Atlas branch without changing main/production.
