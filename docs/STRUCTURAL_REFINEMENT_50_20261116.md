# Atlas Academy — 50 structural refinements (owner direction, 2026-11-16)

Scope: **existing Atlas Academy** only. No new features, content, services, routes, accounts or progress changes. Screenshot observations: inconsistent section width, horizontal clipping, oversized whitespace, and 'Ещё разделы' dropdown not visible. These are reported defects, not proven root causes.

## P0: geometry and navigation (01–20)
1. One shared max-width container
2. Consistent section side gutters
3. Fix overflow at offending element, do not mask it
4. Align headings with cards
5. Consistent First Win and other section widths
6. Shared desktop 12-column grid
7. Tablet grid transitions
8. Readable text measure
9. Aligned section boundaries
10. Stable HTML preview dimensions
11. Stable header logo/menu
12. Consistent header height
13. Dropdown positioning — **DONE (browser PASS; owner acceptance pending)**. Underlying menu position defect exposed on high zoom by CI `44695063748` at 1024/1440/1920 px × 200%: dropdown bottom 1312/1112/1112 px versus 900px viewport; 1440 right 1531px versus 1440px viewport; lower links offscreen. Feature fix `ac6710f436003c8e7697b814d8e4d74dc33f6e4a` adds viewport-bound scrollable dropdown without clipping the document. Exact-SHA Chromium run `44695955508`: `MENU_CHECK` 12/12 PASS at zoom 100/125/150/200%, all 120/120 link hit-tests pass after scrolling, opened/closed, Tab/Shift-Tab/Enter/Escape PASS; menu bottom <=888px at 200%; 24/24 structural widths×zoom PASS, ROAD 5000 24/24 plus 9/9 functional smoke PASS, errors 0. Impact: better. Artifact screenshots not uploaded (GitHub Actions quota). Rollback parent: `4019f49d900f0a33d1645e7317fab27c9c23a3ce`. OWNER VERIFIED: NO.
14. Remove dropdown ancestor clipping — **DONE (browser PASS; owner acceptance pending)**. Feature commit `9fc3befe17f23e4d81a3c0c93b72f04545bff701`; exact-SHA Chromium Actions run `44671034512`: at 1024/1440/1920 px, `MENU_CHECK` pass 3/3, 30/30 links hit-test accessible, `occlusion.clipped=false`, `occlusion.occluded=false`; regression 24/24 width×zoom PASS, functional smoke PASS. Before fix: 3/3 menu widths FAIL, 30/30 links occluded. Impact: better. Screenshot evidence unavailable (Actions artifact quota). Rollback parent: `74ed05efb42e28b80b0bf366b426e8ee772881de`.
15. Dropdown stacking/z-index
16. Narrow viewport header layout
17. Consistent nav target dimensions
18. Active nav visual state
19. Progress indicator positioning
20. Primary/secondary navigation grouping

## P1: composition and component system (21–40)
21. Vertical spacing scale
22. Reduce unnecessary whitespace
23. Section heading top offsets
24. Eyebrow/subtitle rhythm
25. Heading/action alignment
26. Card inner padding
27. Card gutters
28. Equal height for comparable cards
29. Route card proportions
30. Hero visual hierarchy
31. Typography scale
32. Heading wraps
33. Line heights
34. Font weight hierarchy
35. Button/link dimensions
36. Corner radius tokens
37. Borders and dividers
38. Badges and labels
39. List/table row rhythm
40. Text contrast hierarchy

## P2: responsive and resilience (41–50)
41. 320px viewport
42. 390px viewport
43. 768px viewport
44. 1024px viewport
45. 1440px viewport
46. 1920px viewport
47. Fixed overlays avoid content
48. Touch target dimensions
49. Browser zoom 125–200%
50. Scoped shared CSS tokens, regression resistance

## Prompt VN contract
RESTORE → AUDIT → HYPOTHESIS → CHANGE BATCH → VERIFY → EVIDENCE → NEXT ACTION. Target five distinct changes per cycle **only if safely implementable**. Maintain unique IDs and statuses TODO/IN_PROGRESS/VERIFIED/BLOCKED. Verify screenshot before/after, measured scrollWidth/clientWidth, dropdown bounds, responsive and keyboard, regression on existing First Win/100 practices/10 levels/Codex/progress. Tests must show PASS/FAIL/NOT_RUN. Do not count CSS edits as verified until browser acceptance; avoid global overflow clipping as false fix. No production/main/Beta changes. Publish diff, preview, commit SHA, rollback and owner feedback. Design redesign is out of scope; structural consistency is in scope.
