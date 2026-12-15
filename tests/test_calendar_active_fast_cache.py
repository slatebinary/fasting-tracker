#!/usr/bin/env python3
"""Regression: Calendar Overview refreshes an active fast's totals after local midnight."""
import json, sys
from datetime import datetime
from pathlib import Path
from browser_perf_common import build_data, inlined_html, STORAGE_SHIM
try:
    from playwright.sync_api import sync_playwright
except Exception as exc:
    print(f"SKIP: Playwright unavailable: {exc}")
    sys.exit(0)

CURRENT_VERSION=json.loads((Path(__file__).resolve().parents[1] / 'version.json').read_text(encoding='utf-8'))['version']
data=build_data(0)
data['updatedAt']='2026-10-21T20:59:00.000Z'
data['activeStart']='2026-10-18T21:00:00.000Z'  # 19 Oct 00:00 in Europe/Sofia
data['activeGoalHours']=16
data['activeTimeZone']='Europe/Sofia'
data['records']=[
    {'id':'short-oct17','start':'2026-10-17T07:00:00.000Z','end':'2026-10-17T10:00:00.000Z','goalHours':16,'timeZone':'Europe/Sofia','createdAt':None,'modifiedAt':None},
    {'id':'qualifying-oct18','start':'2026-10-17T21:00:00.000Z','end':'2026-10-18T05:00:00.000Z','goalHours':16,'timeZone':'Europe/Sofia','createdAt':None,'modifiedAt':None}
]

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':390,'height':844},timezone_id='Europe/Sofia')
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.evaluate(STORAGE_SHIM)
    page.evaluate("data=>{__seedFastingDbV2(data,[]);localStorage.setItem('fastingTracker.appMeta',JSON.stringify({lastAppVersion:'1.17.17'}));}",data)
    page.set_content(inlined_html(),wait_until='domcontentloaded')
    page.wait_for_function(f"document.querySelector('#appVersionLabel')?.textContent==='v{CURRENT_VERSION}'",timeout=20000)

    # Freeze the active interval at 23:59 local on 21 October, after the
    # calendar has been booted but before its first summary is calculated.
    page.evaluate("Date.now=()=>Date.parse('2026-10-21T20:59:00.000Z')")
    page.locator('.tab[data-screen="stats"]').click()
    page.locator('#statsVizSelect').select_option('calendar')
    page.wait_for_timeout(80)

    for _ in range(36):
        current=page.locator('#calendarMonthTitle').inner_text().strip()
        if current=='October 2026':
            break
        current_date=datetime.strptime(current,'%B %Y')
        target_date=datetime.strptime('October 2026','%B %Y')
        page.locator('#calendarNextBtn' if current_date<target_date else '#calendarPrevBtn').click()
        page.wait_for_timeout(10)
    if page.locator('#calendarMonthTitle').inner_text().strip()!='October 2026':
        print('FAIL: could not navigate Calendar to October 2026')
        sys.exit(1)

    def day_duration(expected):
        tile=page.locator('#fastCalendar button[data-day-key="2026-10-21"]')
        if not tile.count():
            print('FAIL: 21 October calendar tile missing')
            sys.exit(1)
        actual=tile.locator('.calendarHours').inner_text().strip()
        if actual!=expected:
            print('FAIL: active-fast Calendar duration',actual,'expected',expected)
            sys.exit(1)

    short_tile=page.locator('#fastCalendar button[data-day-key="2026-10-17"]')
    if short_tile.locator('.calendarHours').inner_text().strip()!='—':
        print('FAIL: a completed three-hour interval must not contribute to qualifying calendar totals')
        sys.exit(1)
    if short_tile.locator('.calendarShortFast').inner_text().strip()!='3h*':
        print('FAIL: Calendar must still show the actual duration of a non-qualifying short interval')
        sys.exit(1)
    if 'Below the 8-hour minimum' not in (short_tile.get_attribute('aria-label') or ''):
        print('FAIL: short calendar marker must explain its non-qualifying status accessibly')
        sys.exit(1)
    qualifying_tile=page.locator('#fastCalendar button[data-day-key="2026-10-18"]')
    if qualifying_tile.locator('.calendarHours').inner_text().strip()=='—':
        print('FAIL: an exactly eight-hour completed interval must contribute to calendar totals')
        sys.exit(1)

    day_duration('23.98 h (23h 59m)')

    # Move the active fast two minutes beyond local midnight. Re-entering the
    # screen forces the calendar renderer to consult both cache layers again.
    page.evaluate("Date.now=()=>Date.parse('2026-10-21T21:01:00.000Z')")
    page.locator('.tab[data-screen="fasting"]').click()
    page.locator('.tab[data-screen="stats"]').click()
    page.wait_for_timeout(80)
    day_duration('24 h (24h 0m)')

    if errors:
        print('FAIL: browser errors:', ' | '.join(errors[:3]))
        sys.exit(1)
    browser.close()
print('PASS: Calendar Overview refreshes active-fast totals after local midnight without stale 23h 59m values')
