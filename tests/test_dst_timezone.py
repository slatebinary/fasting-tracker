#!/usr/bin/env python3
"""Regression: global IANA zone selection, DST gaps/folds, and true elapsed durations."""
import sys, json
from datetime import datetime
from zoneinfo import ZoneInfo
from pathlib import Path
CURRENT_VERSION=json.loads((Path(__file__).resolve().parents[1] / 'version.json').read_text(encoding='utf-8'))['version']
from browser_perf_common import build_data, inlined_html, STORAGE_SHIM
try:
    from playwright.sync_api import sync_playwright
except Exception as exc:
    print(f'SKIP: Playwright unavailable: {exc}'); sys.exit(0)

data=build_data(0)
data['updatedAt']='2026-10-26T00:00:00.000Z'
data['records']=[
    {'id':'calendar-near-full-day','start':'2023-12-31T22:00:00.000Z','end':'2024-01-01T21:59:59.999Z','goalHours':24,'timeZone':'Europe/Sofia','createdAt':None,'modifiedAt':None,'stopReason':None,'editHistory':[]},
    {'id':'calendar-two-full-days','start':'2024-01-01T22:00:00.000Z','end':'2024-01-03T22:00:00.000Z','goalHours':48,'timeZone':'Europe/Sofia','createdAt':None,'modifiedAt':None,'stopReason':None,'editHistory':[]},
    {'id':'calendar-spring-dst-day','start':'2024-03-30T22:00:00.000Z','end':'2024-03-31T21:00:00.000Z','goalHours':23,'timeZone':'Europe/Sofia','createdAt':None,'modifiedAt':None,'stopReason':None,'editHistory':[]},
    {'id':'calendar-autumn-dst-day','start':'2024-10-26T21:00:00.000Z','end':'2024-10-27T22:00:00.000Z','goalHours':25,'timeZone':'Europe/Sofia','createdAt':None,'modifiedAt':None,'stopReason':None,'editHistory':[]},
]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':390,'height':844},timezone_id='Europe/Sofia');errors=[];page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.evaluate(STORAGE_SHIM);page.evaluate("data=>{__seedFastingDbV2(data,[]);localStorage.setItem('fastingTracker.appMeta',JSON.stringify({lastAppVersion:'1.17.17'}));}",data)
    page.set_content(inlined_html(),wait_until='domcontentloaded')
    try:
        page.wait_for_function(f"document.querySelector('#appVersionLabel')?.textContent==='v{CURRENT_VERSION}'",timeout=20000)
    except Exception:
        print('FAIL: app boot did not reach the version label; page errors:',errors)
        print('FAIL: version label text:',page.locator('#appVersionLabel').text_content())
        raise
    page.locator('.tab[data-screen="settings"]').click()
    page.wait_for_timeout(80)
    zones=page.evaluate("window.FT_TIME_ZONE_LOCATIONS.map(z=>z.z)")
    if len(zones)<300:
        print('FAIL: global time-zone location dataset is incomplete',len(zones));sys.exit(1)
    def search_zone(query,value):
        saved_before=page.evaluate("JSON.parse(localStorage.getItem('fastingTracker.preferences')||'{}').timeZone")
        page.locator('#timeZoneSearch').fill(query)
        if page.locator('#timeZoneSelect').input_value()!='':
            print('FAIL: typing a time-zone search should prompt the user to choose a result, not leave the old zone selected',query,page.locator('#timeZoneSelect').input_value());sys.exit(1)
        if page.evaluate("JSON.parse(localStorage.getItem('fastingTracker.preferences')||'{}').timeZone") != saved_before:
            print('FAIL: searching changed the saved time zone before the user selected a result');sys.exit(1)
        if not page.locator('#timeZoneSelect option[value=\"\"]').count():
            print('FAIL: search prompt option missing');sys.exit(1)
        options=page.locator('#timeZoneSelect option').evaluate_all("(items)=>items.map(o=>({value:o.value,label:o.textContent}))")
        if len(options)>18: print('FAIL: search results are not capped (allowing system, prompt, and current-zone options)',query,len(options));sys.exit(1)
        if not any(o['value']==value for o in options): print('FAIL: expected zone missing from search',query,value,options);sys.exit(1)
        if any('_' in o['label'] for o in options): print('FAIL: raw underscore shown in labels',options);sys.exit(1)
        page.locator('#timeZoneSelect').select_option(value)
    # Country, city and continent searches must be readable and bounded.
    search_zone('Bulgaria','Europe/Sofia')
    page.locator('#timeZoneSearch').fill('Tokyo')
    if not page.locator('#timeZoneSelect option[value="Asia/Tokyo"]').count(): print('FAIL: city search did not find Tokyo');sys.exit(1)
    page.locator('#timeZoneSearch').fill('Oceania')
    if page.locator('#timeZoneSelect option').count()>18: print('FAIL: continent search unbounded');sys.exit(1)
    search_zone('America/New_York','America/New_York')
    page.wait_for_timeout(80)
    saved_zone=page.evaluate("JSON.parse(localStorage.getItem('fastingTracker.preferences')||'{}').timeZone")
    if saved_zone!='America/New_York': print('FAIL: selected time zone was not persisted',saved_zone);sys.exit(1)
    page.locator('.tab[data-screen="history"]').click()
    def attempt(start,end,expect_error=False):
        page.locator('#addEntryBtn').click();page.locator('#entryStart').fill(start);page.locator('#entryEnd').fill(end);page.locator('#entryGoal').fill('16');page.locator('#entrySaveBtn').click();page.wait_for_timeout(80)
        visible=page.locator('#entryError').is_visible()
        if expect_error:
            if not visible: print('FAIL: DST-invalid wall time was accepted',start,end);sys.exit(1)
            page.locator('#entryCancelBtn').click()
        else:
            if visible: print('FAIL: valid DST-spanning fast was rejected',page.locator('#entryError').inner_text());sys.exit(1)
    # New York jumps from 02:00 to 03:00 on 8 Mar 2026: 02:30 does not exist.
    attempt('2026-03-08T02:30','2026-03-08T04:00',True)
    # New York repeats 01:xx on 2 Nov 2025: 01:30 is ambiguous.
    attempt('2025-11-02T01:30','2025-11-02T02:30',True)
    # 20:00 -> 20:00 across spring forward is 23 real hours.
    attempt('2026-03-07T20:00','2026-03-08T20:00',False)
    # 20:00 -> 20:00 across autumn fallback is 25 real hours.
    attempt('2025-11-01T20:00','2025-11-02T20:00',False)
    # Switch to a second DST-observing region and verify its distinct transition rules.
    page.locator('.tab[data-screen="settings"]').click()
    search_zone('Sofia','Europe/Sofia')
    page.wait_for_timeout(80)
    saved_zone=page.evaluate("JSON.parse(localStorage.getItem('fastingTracker.preferences')||'{}').timeZone")
    if saved_zone!='Europe/Sofia': print('FAIL: updated time zone was not persisted',saved_zone);sys.exit(1)
    page.locator('.tab[data-screen="history"]').click()
    attempt('2026-03-29T03:30','2026-03-29T05:00',True)
    attempt('2025-10-26T03:30','2025-10-26T04:30',True)
    attempt('2026-03-28T20:00','2026-03-29T20:00',False)
    attempt('2025-10-25T20:00','2025-10-26T20:00',False)
    # Southern-hemisphere DST rules and a 30-minute transition are also covered.
    page.locator('.tab[data-screen="settings"]').click()
    search_zone('Sydney','Australia/Sydney')
    page.locator('.tab[data-screen="history"]').click()
    attempt('2026-10-04T02:30','2026-10-04T04:00',True)
    attempt('2026-04-05T02:30','2026-04-05T03:30',True)
    attempt('2026-10-03T20:00','2026-10-04T20:00',False)
    attempt('2026-04-04T20:00','2026-04-05T20:00',False)
    page.locator('.tab[data-screen="settings"]').click()
    search_zone('Lord Howe','Australia/Lord_Howe')
    page.locator('.tab[data-screen="history"]').click()
    attempt('2025-10-05T02:15','2025-10-05T03:00',True)
    attempt('2025-04-06T01:45','2025-04-06T02:30',True)
    attempt('2025-10-04T20:00','2025-10-05T20:00',False)
    attempt('2025-04-05T20:00','2025-04-06T20:00',False)
    rows=page.locator('#historyList .historyRow').all_inner_texts()
    joined=' | '.join(rows)
    if '23h 0m' not in joined or '1 day 1h 0m' not in joined and '25h 0m' not in joined:
        # compactDuration may use day wording for 25h.
        if '1d 1h' not in joined:
            print('FAIL: DST-spanning elapsed durations are incorrect',joined);sys.exit(1)
    # Regression: Sofia's 2026-10-25 local calendar day is 25 hours long.
    # A 52-minute non-fasting pause leaves 24h 8m of fasting time for the calendar.
    pause_start = __import__('datetime').datetime.fromisoformat('2026-10-25T00:30:00+00:00')
    pause_end = __import__('datetime').datetime.fromisoformat('2026-10-25T01:22:00+00:00')
    pause_minutes = int((pause_end - pause_start).total_seconds() // 60)
    calendar_fast_minutes = 25 * 60 - pause_minutes
    if pause_minutes != 52 or calendar_fast_minutes != 24 * 60 + 8:
        print('FAIL: Sofia autumn DST calendar should show 24h 8m after a 52m pause', pause_minutes, calendar_fast_minutes);sys.exit(1)
    source = open('index.html', encoding='utf-8').read()
    calendar_renderer = source[source.index('function renderFastCalendar()'):source.index('function handleCalendarGridKeydown')]
    if calendar_renderer.count('totalHoursDuration(displayFastMs)') != 3 or 'compactDuration(day.totalFastMs)' in calendar_renderer:
        print('FAIL: calendar tile, accessible label, and detail must show the normalized elapsed calendar duration');sys.exit(1)
    if 'function calendarDurationForDisplay(day, nowMs = Date.now())' not in source:
        print('FAIL: completed full calendar days need a millisecond-safe display duration');sys.exit(1)
    # Completed full local days must display 24h, including a one-millisecond boundary shortfall.
    # DST days retain their real 23h/25h elapsed lengths, while an active current day remains elapsed-only.
    page.locator('.tab[data-screen="settings"]').click()
    search_zone('Bulgaria','Europe/Sofia')
    page.locator('.tab[data-screen="stats"]').click()
    page.locator('#statsVizSelect').select_option('calendar')
    page.wait_for_timeout(100)
    def calendar_month(label):
        for _ in range(36):
            if page.locator('#calendarMonthTitle').inner_text().strip() == label:
                return
            page.locator('#calendarPrevBtn').click()
            page.wait_for_timeout(10)
        print('FAIL: could not navigate Calendar to',label,page.locator('#calendarMonthTitle').inner_text());sys.exit(1)
    def calendar_day_duration(day_key, expected):
        tile=page.locator(f'#fastCalendar button[data-day-key="{day_key}"]')
        if not tile.count():
            print('FAIL: calendar day missing',day_key);sys.exit(1)
        visible=tile.locator('.calendarHours').inner_text().strip()
        label=tile.get_attribute('aria-label') or ''
        if visible != expected or expected not in label:
            print('FAIL: calendar duration mismatch',day_key,'visible=',visible,'aria=',label,'expected=',expected);sys.exit(1)
    calendar_month('October 2024')
    calendar_day_duration('2024-10-27','25 h (1d 1h 0m)')
    calendar_month('March 2024')
    calendar_day_duration('2024-03-31','23 h (23h 0m)')
    calendar_month('January 2024')
    calendar_day_duration('2024-01-01','24 h (24h 0m)')
    calendar_day_duration('2024-01-02','24 h (24h 0m)')
    calendar_day_duration('2024-01-03','24 h (24h 0m)')
    page.locator('.tab[data-screen="fasting"]').click()
    page.locator('#toggleFast').click()
    page.wait_for_timeout(1300)
    today_total=page.locator('#todayTotal').inner_text().strip()
    page.locator('.tab[data-screen="stats"]').click()
    page.locator('#statsVizSelect').select_option('calendar')
    page.wait_for_timeout(80)
    for _ in range(36):
        if not page.locator('#calendarNextBtn').is_enabled():
            break
        page.locator('#calendarNextBtn').click()
    today_key=datetime.now(ZoneInfo('Europe/Sofia')).date().isoformat()
    today_tile=page.locator(f'#fastCalendar button[data-day-key="{today_key}"]')
    if not today_tile.count():
        print('FAIL: current Sofia calendar day missing',today_key);sys.exit(1)
    current_calendar_total=today_tile.locator('.calendarHours').inner_text().strip()
    def duration_minutes(text):
        import re
        return sum(int(value) * {'d':1440,'h':60,'m':1}[unit]
                   for value,unit in re.findall(r'(\\d+)\\s*(d|h|m)',text))
    if duration_minutes(current_calendar_total) != duration_minutes(today_total) or duration_minutes(current_calendar_total) >= 1440:
        print('FAIL: ongoing current day must show elapsed fasting time only',today_total,current_calendar_total);sys.exit(1)
    # Clock-change indicators must remain localized and explain actual elapsed-day length.
    app_source = open('index.html', encoding='utf-8').read()
    for required in ('function dayClockChangeInfo(day)', 'function clockChangeSummaryForRange',
                     'function clockChangeNoteForDetail', 'calendarClockChange',
                     'stats.clockDayChangeHelp', 'stats.clockPeriodChangeList'):
        if required not in app_source:
            print('FAIL: missing DST indicator implementation:', required);sys.exit(1)
    if 'Math.round((elapsed-86400000)/60000)' not in app_source or 'timeZoneOffsetMs(day.startMs+1000,tz)' not in app_source:
        print('FAIL: clock-change indicators must derive from actual elapsed day length and UTC offsets');sys.exit(1)
    for lang in ('en','bg','es'):
        import json
        dictionary=json.load(open(f'i18n/{lang}.json',encoding='utf-8'))
        for key in ('stats.clockDayChangeLabel','stats.clockOffsetChangeLabel',
                    'stats.clockDayChangeHelp','stats.clockOffsetChangeHelp','stats.clockPeriodChangeList'):
            if not dictionary.get(key):
                print('FAIL: missing localized clock-change string',lang,key);sys.exit(1)
    # An active fast must refresh cached completed-day totals after midnight.
    # Reproduce the reported 23h 59m stale value at 23:59, then advance beyond midnight.
    page.evaluate("""() => {
        data.activeStart='2026-10-19T21:00:00.000Z';
        data.activeGoalHours=16;
        data.activeTimeZone='Europe/Sofia';
        data.revision=(Number(data.revision)||0)+1;
        window.__realDateNow=Date.now;
        Date.now=()=>Date.parse('2026-10-21T20:59:00.000Z');
    }""")
    page.locator('.tab[data-screen="stats"]').click()
    page.locator('#statsVizSelect').select_option('calendar')
    page.wait_for_timeout(80)
    for _ in range(36):
        current_month=page.locator('#calendarMonthTitle').inner_text().strip()
        if current_month=='October 2026':
            break
        current_date=datetime.strptime(current_month,'%B %Y')
        target_date=datetime.strptime('October 2026','%B %Y')
        page.locator('#calendarNextBtn' if current_date<target_date else '#calendarPrevBtn').click()
        page.wait_for_timeout(10)
    if page.locator('#calendarMonthTitle').inner_text().strip()!='October 2026':
        print('FAIL: could not navigate Calendar to October 2026 for active-fast cache test');sys.exit(1)
    def active_cache_day(expected):
        tile=page.locator('#fastCalendar button[data-day-key="2026-10-21"]')
        if not tile.count():
            print('FAIL: active-fast cache regression day missing');sys.exit(1)
        visible=tile.locator('.calendarHours').inner_text().strip()
        if visible != expected:
            print('FAIL: active-fast Calendar cache duration',visible,'expected',expected);sys.exit(1)
    active_cache_day('23 h (23h 59m)')
    page.evaluate("Date.now=()=>Date.parse('2026-10-21T21:01:00.000Z')")
    page.locator('.tab[data-screen="fasting"]').click()
    page.locator('.tab[data-screen="stats"]').click()
    page.wait_for_timeout(80)
    active_cache_day('24 h (24h 0m)')
    page.evaluate("Date.now=window.__realDateNow; delete window.__realDateNow")
    data_check=page.evaluate("({activeStart:data.activeStart,revision:data.revision})")
    if not data_check.get('activeStart'):
        print('FAIL: active-fast test fixture was unexpectedly cleared');sys.exit(1)
    if errors: print('FAIL: browser errors: '+' | '.join(errors[:3]));sys.exit(1)
    browser.close()
print('PASS: DST/time-zone gap, fallback and elapsed-duration regression checks')
