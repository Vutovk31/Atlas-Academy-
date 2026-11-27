"""KEEP GOING RC3 browser acceptance (NOT_RUN at creation).
Run from checkout: python -m pip install playwright
python -m playwright install chromium
python road5000/qa/test_keep_going_rc.py
Optional: set CHROMIUM_PATH to an installed Chromium executable.
Only synthetic local browser profile is modified; third-party network blocked.
Pinned RC commit bf0bdc2e1dc51771a68111b09b011e5be6377db6
Pinned RC blob ce3190e95895d2c41f496683f0e50d99d55ab032
"""
import hashlib
import json
import os
import tempfile
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FILE = ROOT / "KEEP_GOING.html"
BLOB = "ce3190e95895d2c41f496683f0e50d99d55ab032"

def run():
    raw = FILE.read_bytes()
    blob = hashlib.sha1(b"blob " + str(len(raw)).encode() + b"\0" + raw).hexdigest()
    assert blob == BLOB, f"Wrong release blob: {blob}"
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    url = f"http://127.0.0.1:{server.server_port}/KEEP_GOING.html"
    errors = []
    try:
        with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
            opts = {"headless": True}
            if os.environ.get("CHROMIUM_PATH"):
                opts["executable_path"] = os.environ["CHROMIUM_PATH"]
            browser = p.chromium.launch(**opts)
            context = browser.new_context(viewport={"width": 1280, "height": 900}, accept_downloads=True)
            context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url.rsplit("/", 1)[0] + "/") else route.abort())
            page = context.new_page()
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(url, wait_until="domcontentloaded")
            assert page.locator("#metric-total").inner_text() == "887"
            assert page.evaluate("filtered().length") == 887
            assert page.locator(".material-card").count() >= 1
            assert page.evaluate("new Set(library.map(x=>x.id)).size") == 887
            page.locator("#ru-only").check()
            assert 0 < page.evaluate("filtered().length") < 887
            page.locator("#clear-filters").click()
            assert page.evaluate("filtered().length") == 887
            page.locator(".material-open").first.click()
            assert page.locator("#modal-backdrop").is_visible()
            assert page.evaluate("Object.keys(progress).length") == 0
            page.locator('[data-action="done"]').click()
            page.locator('[data-action="save"]').click()
            assert page.evaluate("Object.values(progress).some(x=>x.done && x.saved)")
            page.locator("#note-field").fill("QA fixture only")
            page.locator("#modal-close").click()
            page.reload(wait_until="domcontentloaded")
            assert page.evaluate("Object.values(progress).some(x=>x.done && x.saved && x.note==='QA fixture only')")
            page.locator('.nav [data-page="routes"]').click()
            page.locator("#daily-minutes").fill("15")
            page.locator("#daily-log").click()
            assert page.evaluate("dailyStats(daily,dayKey(new Date())).minutes") == 15
            page.locator("#analytics-period").select_option("30")
            assert page.evaluate("analyticsSnapshot().minutes") == 15
            page.locator("#personal-mode").select_option("candidates")
            page.locator("#personal-build").click()
            assert "Предварительный маршрут" in page.locator("#personal-output").inner_text()
            with page.expect_download() as dl:
                page.locator("#backup-export").click()
            backup = Path(tmp) / "backup.json"
            dl.value.save_as(backup)
            payload = json.loads(backup.read_text(encoding="utf-8"))
            assert payload["schema"] == "keep-going-user-backup/v1"
            page.locator("#backup-file").set_input_files(str(backup))
            page.locator("#backup-preview").click()
            page.wait_for_function("!document.getElementById('backup-apply').disabled")
            assert page.locator("#backup-apply").is_enabled()
            page.locator("#backup-apply").click()
            assert "Объединение сохранено" in page.locator("#backup-status").inner_text()
            assert page.evaluate("daily.sessions.length") == 1
            # Two tabs: stale journal writes must not overwrite a newer snapshot.
            second = context.new_page()
            second.on("pageerror", lambda error: errors.append(str(error)))
            second.goto(url, wait_until="domcontentloaded")
            second.locator('.nav [data-page="routes"]').click()
            second.locator("#daily-minutes").fill("10")
            second.locator("#daily-log").click()
            assert second.evaluate("daily.sessions.length") == 2
            page.locator("#daily-minutes").fill("20")
            page.locator("#daily-log").click()
            assert "Не сохранено" in page.locator("#daily-msg").inner_text()
            assert page.evaluate("JSON.parse(localStorage.getItem(DAILY_STORAGE)).sessions.length") == 2
            page.reload(wait_until="domcontentloaded")
            assert page.evaluate("daily.sessions.length") == 2
            second.close()
            page.set_viewport_size({"width": 390, "height": 844})
            page.locator('.nav [data-page="library"]').click()
            assert page.locator("#search").is_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            assert not errors, errors
            context.close()
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
    print("PASS: Chromium smoke acceptance on pinned RC3 blob; external playback NOT_RUN")

if __name__ == "__main__":
    run()
