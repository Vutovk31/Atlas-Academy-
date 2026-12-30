# Atlas Academy Unified — local integration candidate (2026-12-29)
**Not a production release. Browser acceptance is BLOCKED in the build environment.**

## Start (Windows)
1. Extract this archive to a folder. Open `candidate/START_WINDOWS.bat`.
2. Python 3 is required. If the launcher cannot find Python, install it from the official distribution on your personal PC or use an existing Python 3 installation.
3. Open http://127.0.0.1:8765/ if the browser does not start automatically. Leave the terminal open.
4. Use the same origin and port to keep browser-local data. Different origin/browser profiles have separate storage. Do not overwrite or delete the previous browser profile. Export Academy and KEEP GOING progress before moving.
5. Close the terminal to stop the server. It listens only on loopback, not LAN/Internet. No authentication or server sync is implemented.

## Navigation
- Atlas Academy: original Academy study/practice, First Win, built-in demos and skill course map remain.
- Atlas Core: personally editable nodes and parent relationships, existing 100-practice tree kept below. Personal link counts are manually assigned in the material detail.
- KEEP GOING 5000: one section, served by a derivative of the preserved original RC3 Warm Beta, with the exact 911-row staging data. The 887-row Warm Beta and earlier 306-row native source are preserved in originals; three older shared-link lecture entries are retained as archive identities, not added to 911.
- Projects / Prompt VN: recovered original workspace, graph, version pages, source methodology, skill, 50-direction roadmap and Golden center. Original educational project demos remain below. Real MCP connection is not enabled, private runtime artifacts are archived outside the served preview.
- New personal materials: separate owner-added data, allowed HTTPS only, with format (book/audiobook/video), search and progress in Warm Beta. Personal material data and links export separately from the original Warm Beta progress/daily/editorial backup; import personal Core before associations. Local data is not a cloud account.

## QA
`node --test tests/discovery*.test.mjs tests/unified_domain.test.mjs` and `python tests/unified_static.py` from candidate. Browser: `python tests/unified_browser.py` with Python Playwright and actual Chromium installed at the executable path configured in the test (adjust path for Windows). This test was attempted but did not start due to missing Chromium binary. Original native 306 browser test is retained for old UI, not a passing unified test.

## Scope
Local Git branch is a verified PR7 file snapshot imported into a local repository, not a clone of remote history. No pushes, merges or production deployments performed. The four source snapshots are separate from candidate. No historical quality or guest playback status is upgraded. Browser UAT, security review of historic scripts, live MCP, access-controlled remote deployment and durable cloud sync are outstanding.
