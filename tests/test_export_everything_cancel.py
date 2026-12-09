#!/usr/bin/env python3
"""Regression: cancelling the Export everything fallback must not confirm or mark a backup current."""
import json
from pathlib import Path
from browser_perf_common import STORAGE_SHIM, build_data, inlined_html
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CURRENT_VERSION = json.loads((ROOT / "version.json").read_text(encoding="utf-8"))["version"]
HTML = inlined_html()
DATA = build_data(1)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", headless=True,
                                args=["--no-sandbox", "--disable-dev-shm-usage"])
    page = browser.new_page(viewport={"width": 390, "height": 844}, accept_downloads=True)
    dialogs = []
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))

    def handle_dialog(dialog):
        dialogs.append(dialog.message)
        dialog.dismiss()

    page.on("dialog", handle_dialog)
    page.evaluate(STORAGE_SHIM)
    page.evaluate("""data => {
      __seedFastingDbV2(data, []);
      localStorage.setItem('fastingTracker.appMeta', JSON.stringify({
        lastAppVersion: '""" + CURRENT_VERSION + """', seenAt: new Date().toISOString()
      }));
      localStorage.removeItem('fastingTracker.backupMeta');
    }""", DATA)
    page.set_content(HTML, wait_until="domcontentloaded")
    page.wait_for_function(
        f"document.querySelector('#appVersionLabel')?.textContent === 'v{CURRENT_VERSION}'",
        timeout=20000
    )
    page.wait_for_function(
        "document.querySelector('#fastingBackupStatusBtn')?.dataset.state === 'never'",
        timeout=10000
    )

    # The three-file share is unavailable. The single JSON bundle fallback is
    # offered, but the user cancels that native share operation.
    page.evaluate("""() => {
      window.__exportEverythingShareCalls = 0;
      window.__exportEverythingCanShareCalls = 0;
      Object.defineProperty(navigator, 'canShare', {
        configurable: true,
        value: ({files} = {}) => {
          window.__exportEverythingCanShareCalls++;
          return Array.isArray(files) && files.length === 1;
        }
      });
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: async () => {
          window.__exportEverythingShareCalls++;
          throw new DOMException('User cancelled the share sheet', 'AbortError');
        }
      });
    }""")

    page.locator('#navTabSettings').click()
    page.locator('#settingsGroupData > summary').click()
    page.locator('#exportEverythingBtn').wait_for(state="visible", timeout=5000)
    page.locator('#exportEverythingBtn').click()
    page.wait_for_function("window.__exportEverythingShareCalls === 1", timeout=5000)
    page.wait_for_timeout(250)

    assert page.evaluate("window.__exportEverythingCanShareCalls") == 2, (
        "Expected the three-file share check and one-file bundle fallback check"
    )
    assert dialogs == [], f"Cancellation must not trigger a completion confirmation: {dialogs}"
    assert page.locator("#fastingBackupStatusBtn").get_attribute("data-state") == "never", (
        "A cancelled export must not mark the external backup current"
    )
    assert not errors, f"Unexpected browser errors: {errors[:5]}"
    browser.close()

print("PASS: cancelling Export everything fallback produces no completion confirmation and does not mark backup current")
