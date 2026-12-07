#!/usr/bin/env python3
"""Browser regression for adding, reading, editing and persisting event notes."""
import csv
import io
import sys
import time
from pathlib import Path
from browser_perf_common import build_data, inlined_html, STORAGE_SHIM, CURRENT_VERSION

try:
    from playwright.sync_api import sync_playwright
except Exception as exc:
    print(f"SKIP: Playwright unavailable: {exc}")
    sys.exit(0)


def read_primary(page):
    return page.evaluate("""() => new Promise((resolve,reject) => {
      const req=indexedDB.open('FastingTrackerDB',2);
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>{
        const db=req.result, names=['records','deletedFasts','weights','deletedWeights'];
        const tx=db.transaction(['state',...names],'readonly');
        const sreq=tx.objectStore('state').get('settings');
        const result={}; let pending=names.length+1;
        const done=()=>{if(--pending===0)resolve({...sreq.result?.data,...result});};
        sreq.onerror=()=>reject(sreq.error);sreq.onsuccess=done;
        for(const name of names){const r=tx.objectStore(name).getAll();r.onerror=()=>reject(r.error);r.onsuccess=()=>{result[name]=r.result;done();};}
      };
    })""")

def normalized_text(value):
    return ' '.join((value or '').split())


def wait_primary(page, predicate, timeout=10):
    deadline = time.monotonic() + timeout
    latest = None
    while time.monotonic() < deadline:
        latest = read_primary(page)
        if predicate(latest):
            return latest
        time.sleep(0.1)
    raise AssertionError(f"IndexedDB did not persist event-note state; latest state: {latest}")


start_note = ("Started after a quiet evening. " + ("Water only; no snacks or caloric drinks. " * 3)).strip()
finish_note = ("Finished because the planned meal was ready. " + ("A deliberate, comfortable finish. " * 3)).strip()
edited_start_note = 'Edited start context: previous meal, "hydration" noted.'
edited_finish_note = "Edited finish context: meal timing,\nand how I felt."
weight_note = ("Morning weigh-in after waking. " + ("Same scale, same location. " * 3)).strip()
edited_weight_note = "Updated note: morning weigh-in, before breakfast."

data = build_data(0)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True, args=['--no-sandbox','--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width':390,'height':844}, timezone_id='Europe/Sofia', locale='en-GB')
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    dialog_messages = []
    def handle_dialog(dialog):
        dialog_messages.append(dialog.message)
        dialog.accept()
    page.on('dialog', handle_dialog)
    page.evaluate(STORAGE_SHIM)
    page.evaluate(f"data => {{ __seedFastingDbV2(data, []); localStorage.setItem('fastingTracker.appMeta', JSON.stringify({{lastAppVersion:'{CURRENT_VERSION}',seenAt:new Date().toISOString()}})); }}", data)
    page.set_content(inlined_html(), wait_until='domcontentloaded')
    page.wait_for_function(f"document.querySelector('#appVersionLabel')?.textContent === 'v{CURRENT_VERSION}'", timeout=20000)

    # Starting a fast must be immediate and must not require a note.
    if page.locator('#startNoteDetails').count() or page.locator('#startFastNote').count():
        print('FAIL: the pre-start note editor is still visible'); sys.exit(1)
    page.locator('#toggleFast').click()
    page.wait_for_function("document.querySelector('#editActiveFastBtn')?.hidden === false", timeout=5000)
    active = wait_primary(page, lambda state: bool(state.get('activeStart')) and not state.get('activeStartNote'))
    if active.get('activeStartNote'):
        print('FAIL: a new fast unexpectedly inherited a start note'); sys.exit(1)

    # Add the start note after starting, through Edit fast, without changing the timer.
    original_start = active['activeStart']
    page.locator('#editActiveFastBtn').click()
    page.locator('#editActiveFastStartNote').fill(start_note)
    counter = page.locator('#noteCount-editActiveFastStartNote')
    if counter.inner_text() != f"{len(start_note)} / 500":
        print('FAIL: active start-note character counter is incorrect', counter.inner_text()); sys.exit(1)
    page.locator('#editActiveFastSave').click()
    page.locator('#editActiveFastModal').wait_for(state='hidden', timeout=5000)
    active = wait_primary(page, lambda state: normalized_text(state.get('activeStartNote')) == normalized_text(start_note))
    if normalized_text(active.get('activeStartNote')) != normalized_text(start_note) or active.get('activeStart') != original_start:
        print('FAIL: start note was not saved independently of the active fast start time', active); sys.exit(1)
    page.wait_for_function("document.querySelector('#activeStartNoteDisplay')?.hidden === false", timeout=5000)
    start_preview = page.locator('#activeStartNoteSummary').inner_text()
    if start_note[:80] not in start_preview or not start_preview.endswith('…'):
        print('FAIL: active fast does not show the 80-character note preview', start_preview); sys.exit(1)
    page.locator('#activeStartNoteSummary').click()
    if normalized_text(start_note) != normalized_text(page.locator('#activeStartNoteFull').inner_text()):
        print('FAIL: active fast disclosure does not show the complete start note'); sys.exit(1)

    # Correct the active start to two minutes ago so the completed record is eligible for History editing.
    page.locator('#editActiveFastBtn').click()
    page.locator('#editFastStartMinutePresets button[data-edit-start-minutes="2"]').click()
    page.locator('#editActiveFastSave').click()
    page.locator('#editActiveFastModal').wait_for(state='hidden', timeout=5000)
    active = wait_primary(page, lambda state: normalized_text(state.get('activeStartNote')) == normalized_text(start_note))
    if normalized_text(active.get('activeStartNote')) != normalized_text(start_note):
        print('FAIL: correcting the active fast start discarded its note'); sys.exit(1)

    # Finish note is saved with the completed record and expanded in History.
    page.locator('#toggleFast').click()
    page.locator('#stopFastModal').wait_for(state='visible', timeout=5000)
    page.locator('#stopFastNote').fill(finish_note)
    page.locator('#stopAndSaveBtn').click()
    page.locator('#stopFastModal').wait_for(state='hidden', timeout=5000)
    page.locator('.tab[data-screen="history"]').click()
    row = page.locator('#historyList .historyRow').first
    row.wait_for(state='visible', timeout=5000)
    summaries = row.locator('details.historyNote summary')
    if summaries.count() != 2:
        print('FAIL: Fast History does not show separate start and finish note disclosures'); sys.exit(1)
    if start_note[:80] not in summaries.nth(0).inner_text() or finish_note[:80] not in summaries.nth(1).inner_text():
        print('FAIL: Fast History note previews are missing or incorrectly truncated'); sys.exit(1)
    row.locator('details.historyNote').nth(0).locator('summary').click()
    if normalized_text(start_note) != normalized_text(row.locator('.historyNoteFull').nth(0).inner_text()):
        print('FAIL: expanded start note does not show the complete text'); sys.exit(1)
    row.locator('details.historyNote').nth(1).locator('summary').click()
    if normalized_text(finish_note) != normalized_text(row.locator('.historyNoteFull').nth(1).inner_text()):
        print('FAIL: expanded finish note does not show the complete text'); sys.exit(1)

    # Notes remain editable independently of the recorded interval and their prior values are audited.
    row.locator('.historyActions button').filter(has_text='Edit').first.click()
    page.locator('#entryStartNote').fill(edited_start_note)
    page.locator('#entryEndNote').fill(edited_finish_note)
    page.locator('#entrySaveBtn').click()
    page.wait_for_function("document.querySelector('#entryModal').hidden === true", timeout=5000)
    primary = wait_primary(page, lambda state: bool(state.get('records')) and state['records'][0].get('startNote') == edited_start_note and state['records'][0].get('endNote') == edited_finish_note)
    record = primary['records'][0]
    if record.get('startNote') != edited_start_note or record.get('endNote') != edited_finish_note:
        print('FAIL: edited fast notes were not persisted', record); sys.exit(1)
    if not record.get('editHistory') or normalized_text(record['editHistory'][-1].get('startNote')) != normalized_text(start_note) or normalized_text(record['editHistory'][-1].get('endNote')) != normalized_text(finish_note):
        print('FAIL: previous fast notes were not retained in edit audit history', record.get('editHistory')); sys.exit(1)

    # Bulk-delete and bulk-restore must preserve both event notes.
    page.locator('#historyList .historyRow').first.locator('.historyActions button').filter(has_text='Delete').click()
    page.wait_for_function("document.querySelector('#deletedFastsList .historyRow') !== null", timeout=5000)
    history_tools = page.locator('#historyTools')
    if history_tools.get_attribute('open') is None:
        history_tools.locator('summary').click()
    page.locator('#historyBulkModeBtn').click()
    deleted_checkbox = page.locator('#deletedFastsList input[type="checkbox"]').first
    deleted_checkbox.check()
    page.locator('#deletedFastBulkRestoreBtn').click()
    restored = wait_primary(page, lambda state: len(state.get('records', [])) == 1 and len(state.get('deletedFasts', [])) == 0)
    restored_record = restored['records'][0]
    if restored_record.get('startNote') != edited_start_note or restored_record.get('endNote') != edited_finish_note:
        print('FAIL: bulk restore discarded fasting event notes', restored_record); sys.exit(1)

    # Selected-record CSV export must include both event notes and preserve CSV quoting.
    history_tools = page.locator('#historyTools')
    if history_tools.get_attribute('open') is None:
        history_tools.locator('summary').click()
    history_bulk_mode = page.locator('#historyBulkModeBtn')
    if history_bulk_mode.get_attribute('aria-pressed') != 'true':
        history_bulk_mode.click()
    page.locator('#historyList input[type="checkbox"]').first.check()
    page.evaluate("""() => {
      Object.defineProperty(navigator, 'share', {configurable:true, value:undefined});
      Object.defineProperty(navigator, 'canShare', {configurable:true, value:undefined});
    }""")
    with page.expect_download() as fast_download_info:
        page.locator('#historyBulkExportBtn').click()
    fast_download = fast_download_info.value
    fast_csv = list(csv.DictReader(io.StringIO(Path(fast_download.path()).read_text(encoding='utf-8-sig'))))
    if len(fast_csv) != 1 or fast_csv[0].get('start_note') != edited_start_note or fast_csv[0].get('end_note') != edited_finish_note:
        print('FAIL: selected fasting CSV export omitted or altered event notes', fast_csv); sys.exit(1)

    # Weight note is saved, shown as a preview, expanded in place and editable.
    page.locator('.tab[data-screen="weight"]').click()
    page.locator('#addWeightBtn').click()
    page.locator('#weightValueInput').fill('80.5')
    page.locator('#weightNote').fill(weight_note)
    if (page.locator('#noteCount-weightNote').inner_text() != f"{len(weight_note)} / 500"):
        print('FAIL: weight-note character counter is incorrect'); sys.exit(1)
    page.locator('#weightSaveBtn').click()
    page.wait_for_function("document.querySelector('#weightModal').hidden === true", timeout=5000)
    weight_row = page.locator('#weightHistoryList .historyRow').first
    weight_row.wait_for(state='visible', timeout=5000)
    weight_summary = weight_row.locator('details.historyNote summary')
    if weight_summary.count() != 1 or weight_note[:80] not in weight_summary.inner_text():
        print('FAIL: Weight History note preview is missing or incorrect'); sys.exit(1)
    weight_row.locator('details.historyNote summary').click()
    if normalized_text(weight_note) != normalized_text(weight_row.locator('.historyNoteFull').inner_text()):
        print('FAIL: expanded weight note does not show the complete text'); sys.exit(1)
    before_edit = wait_primary(page, lambda state: len(state.get('weights', [])) == 1)
    original_weight_id = before_edit['weights'][0]['id']
    weight_row.locator('.historyActions button').filter(has_text='Edit').first.click()
    page.locator('#weightNote').fill(edited_weight_note)
    dialogs_before_save = len(dialog_messages)
    # Reproduce a mobile pointer-up followed by a detail=0 synthetic click.
    # The trailing click must not run a second save after the modal has closed.
    page.locator('#weightSaveBtn').evaluate("""node => {
      const r = node.getBoundingClientRect();
      const event = {bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true,button:0,buttons:1,clientX:r.left+r.width/2,clientY:r.top+r.height/2};
      node.dispatchEvent(new PointerEvent('pointerdown', event));
      node.dispatchEvent(new PointerEvent('pointerup', {...event, buttons:0}));
      node.dispatchEvent(new MouseEvent('click', {bubbles:true,cancelable:true,detail:0}));
    }""")
    page.wait_for_function("document.querySelector('#weightModal').hidden === true", timeout=5000)
    primary = wait_primary(page, lambda state: len(state.get('weights', [])) == 1 and state['weights'][0].get('note') == edited_weight_note)
    if len(primary['weights']) != 1 or primary['weights'][0].get('id') != original_weight_id or primary['weights'][0].get('note') != edited_weight_note:
        print('FAIL: note edit created/replaced a weight entry instead of updating the original', primary['weights']); sys.exit(1)
    if len(dialog_messages) != dialogs_before_save:
        print('FAIL: a duplicate-save confirmation appeared after a single weight-note save', dialog_messages[dialogs_before_save:]); sys.exit(1)

    # Selected Weight CSV export must include the note, including commas.
    weight_tools = page.locator('#weightTools')
    if weight_tools.get_attribute('open') is None:
        weight_tools.locator('summary').click()
    page.locator('#weightBulkModeBtn').click()
    page.locator('#weightHistoryList input[type="checkbox"]').first.check()
    with page.expect_download() as weight_download_info:
        page.locator('#weightBulkExportBtn').click()
    weight_download = weight_download_info.value
    weight_csv = list(csv.DictReader(io.StringIO(Path(weight_download.path()).read_text(encoding='utf-8-sig'))))
    if len(weight_csv) != 1 or weight_csv[0].get('note') != edited_weight_note:
        print('FAIL: selected Weight CSV export omitted or altered the note', weight_csv); sys.exit(1)

    if errors:
        print('FAIL: browser errors: ' + ' | '.join(errors[:5])); sys.exit(1)
    browser.close()

print('PASS: start, finish and weight notes are captured, previewed, expanded, edited and persisted with edit history')
