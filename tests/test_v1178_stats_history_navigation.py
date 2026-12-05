#!/usr/bin/env python3
"""v1.17.9 chronological Statistics history navigation regression."""
import sys, json
from datetime import datetime, timezone, timedelta
from pathlib import Path
from browser_perf_common import STORAGE_SHIM, inlined_html, build_data
try:
    from playwright.sync_api import sync_playwright
except Exception as exc:
    print(f'SKIP: Playwright unavailable: {exc}'); sys.exit(0)

VERSION=json.loads((Path(__file__).resolve().parents[1]/'version.json').read_text())['version']
data=build_data(800)
# Add a current-day fast so the latest Timeline column always has a selectable
# fasting segment, independent of the wall-clock hour when CI runs.
now=datetime.now(timezone.utc)
recent_end=now-timedelta(minutes=1)
recent_start=recent_end-timedelta(hours=2)
data['records'].append({
    'id':'timeline-return-check',
    'start':recent_start.isoformat(timespec='milliseconds').replace('+00:00','Z'),
    'end':recent_end.isoformat(timespec='milliseconds').replace('+00:00','Z'),
    'goalHours':16,'timeZone':'UTC','createdAt':None,'modifiedAt':None
})
current_day_start=recent_end.replace(hour=0,minute=0,second=0,microsecond=0)
visible_start=max(recent_start,current_day_start)
selection_time=visible_start+(recent_end-visible_start)/2
selection_hour=selection_time.hour+selection_time.minute/60+selection_time.second/3600
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':390,'height':844},timezone_id='UTC')
    errors=[]; page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.evaluate(STORAGE_SHIM)
    page.evaluate("d=>{__seedFastingDbV2(d,[]);localStorage.setItem('fastingTracker.appMeta',JSON.stringify({lastAppVersion:'1.17.9'}));}",data)
    page.set_content(inlined_html(),wait_until='domcontentloaded')
    page.wait_for_function(f"document.querySelector('#appVersionLabel')?.textContent==='v{VERSION}'",timeout=20000)
    page.locator('.tab[data-screen="stats"]').click();page.wait_for_timeout(300)

    nav=page.locator('#statsHistoryNavigator')
    if nav.is_hidden():
        print('FAIL: Timeline history navigator is not visible');sys.exit(1)
    slider=page.locator('#statsHistoryRange')
    if int(slider.get_attribute('max') or 0)<100:
        print('FAIL: Timeline navigator does not span the complete history');sys.exit(1)

    def assert_boundaries(view, range_name=None, minimum=1):
        page.locator('#statsVizSelect').select_option(view);page.wait_for_timeout(120)
        if range_name:
            page.locator('#statsRangeSelect').select_option(range_name);page.wait_for_timeout(140)
        if nav.is_hidden():
            raise AssertionError(f'{view}: chronological navigator hidden')
        max_index=int(slider.get_attribute('max') or 0)
        if max_index<minimum:
            raise AssertionError(f'{view}: expected at least {minimum+1} navigation positions, got {max_index+1}')
        slider.fill('0');page.wait_for_timeout(50)
        if not page.locator('#statsHistoryOlderBtn').is_disabled() or page.locator('#statsHistoryNewerBtn').is_disabled():
            raise AssertionError(f'{view}: oldest boundary buttons are incorrect')
        page.locator('#statsHistoryNewerBtn').click();page.wait_for_timeout(40)
        if slider.input_value()!='1':
            raise AssertionError(f'{view}: Newer did not advance exactly one data point')
        page.locator('#statsHistoryOlderBtn').click();page.wait_for_timeout(40)
        if slider.input_value()!='0':
            raise AssertionError(f'{view}: Older did not return exactly one data point')
        slider.fill(str(max_index));page.wait_for_timeout(50)
        if page.locator('#statsHistoryOlderBtn').is_disabled() or not page.locator('#statsHistoryNewerBtn').is_disabled():
            raise AssertionError(f'{view}: newest boundary buttons are incorrect')
        page.locator('#statsHistoryOlderBtn').click();page.wait_for_timeout(40)
        if int(slider.input_value())!=max_index-1:
            raise AssertionError(f'{view}: Older did not move from newest to previous data point')

    assert_boundaries('timeline',minimum=100)
    assert_boundaries('trend','all',minimum=100)
    # Weekly navigation must traverse the complete data series, regardless
    # of whether the next week is currently inside the horizontally visible chart.
    page.locator('#statsVizSelect').select_option('weeks');page.wait_for_timeout(180)
    weekly_scroller=page.locator('#weeklyChartScroller')
    chart=page.locator('#fastWeeksChart')
    older_button=page.locator('#statsWeeksOlderBtn')
    newer_button=page.locator('#statsWeeksNewerBtn')
    week_range=page.locator('#statsWeeksRange')
    if weekly_scroller.is_hidden() or chart.is_hidden() or older_button.is_hidden() or newer_button.is_hidden() or week_range.is_hidden():
        raise AssertionError('Weekly chart or its navigation controls are missing')
    if week_range.get_attribute('type')!='range' or int(week_range.get_attribute('max') or 0)<100:
        raise AssertionError('Weekly range slider must cover the complete history')
    if int(week_range.input_value())!=int(week_range.get_attribute('max')):
        raise AssertionError('Weekly range slider must initially select the newest week')
    dimensions=weekly_scroller.evaluate("(e)=>({client:e.clientWidth,scroll:e.scrollWidth,chart:e.querySelector('#fastWeeksChart')?.getBoundingClientRect().width||0})")
    if dimensions['scroll']<=dimensions['client'] or dimensions['chart']<=dimensions['client']:
        raise AssertionError(f'Weekly history does not overflow its viewport: {dimensions}')

    # Navigation state is tied to the selected week, not to manual scroll position.
    weekly_scroller.evaluate("e=>{e.scrollLeft=0;}")
    page.wait_for_timeout(60)
    if older_button.is_disabled() or not newer_button.is_disabled():
        raise AssertionError('At the initial newest selection, Older/Newer boundary states are incorrect')

    # Direct slider selection must reach both history boundaries and keep the chart selection in view.
    newest_index=int(week_range.get_attribute('max'))
    newest_title=page.locator('#chartDetailTitle').inner_text().strip()
    week_range.evaluate("(e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));}",0)
    page.wait_for_timeout(70)
    oldest_title=page.locator('#chartDetailTitle').inner_text().strip()
    if int(week_range.input_value())!=0 or not older_button.is_disabled() or newer_button.is_disabled() or oldest_title==newest_title:
        raise AssertionError('Weekly range slider did not select the oldest week and update navigation boundaries')
    if weekly_scroller.evaluate("(e)=>e.scrollLeft")>weekly_scroller.evaluate("(e)=>e.clientWidth"):
        raise AssertionError('Selecting the oldest week with the slider did not bring it into view')
    week_range.evaluate("(e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));}",newest_index)
    page.wait_for_timeout(70)
    if int(week_range.input_value())!=newest_index or older_button.is_disabled() or not newer_button.is_disabled():
        raise AssertionError('Weekly range slider did not return to the newest week')

    def move_one_week(button, opposite, direction):
        previous=page.locator('#chartDetailTitle').inner_text().strip()
        previous_index=int(week_range.input_value())
        button.click()
        page.wait_for_function(
            "(old)=>{const title=document.querySelector('#chartDetailTitle')?.textContent?.trim()||'';return title.length>0&&title!==old}",
            arg=previous,timeout=3000
        )
        current=page.locator('#chartDetailTitle').inner_text().strip()
        detail=page.locator('#chartDetailText').inner_text().strip()
        label=chart.get_attribute('aria-label') or ''
        current_index=int(week_range.input_value())
        expected_index=previous_index+(-1 if direction=='Older' else 1)
        if current_index!=expected_index:
            raise AssertionError(f'{direction}: range slider did not track the exact one-week selection')
        if not current or not detail or current not in label:
            raise AssertionError(f'{direction}: selected-week details or accessible label did not update')
        return current

    # Reach the oldest week by repeatedly pressing Older, including weeks
    # that lie beyond the visible chart window.
    oldest_steps=0
    last_title=''
    while not older_button.is_disabled():
        last_title=move_one_week(older_button,newer_button,'Older')
        oldest_steps+=1
        if oldest_steps>200:
            raise AssertionError('Older navigation did not stop at the actual oldest week')
        page.wait_for_timeout(35)
    if oldest_steps<100:
        raise AssertionError(f'Older stopped too early; only {oldest_steps} weeks were reachable')
    if newer_button.is_disabled():
        raise AssertionError('Newer should be enabled at the oldest history boundary')
    oldest_bar_visible=weekly_scroller.evaluate("""(e,count)=>{
        const c=e.querySelector('#fastWeeksChart'),r=e.getBoundingClientRect(),cr=c.getBoundingClientRect();
        const slot=Math.max(0,c.clientWidth-46)/count;
        const center=cr.left+38+slot/2;
        return center>=r.left&&center<=r.right;
    }""",oldest_steps+1)
    if not oldest_bar_visible:
        raise AssertionError('Selecting the oldest week did not bring its bar into the visible chart viewport')

    # Newer must reverse the selection by exactly one week and remain usable
    # until the true newest week, even when the viewport has been scrolled.
    first_newer=move_one_week(newer_button,older_button,'Newer')
    if first_newer==last_title or older_button.is_disabled():
        raise AssertionError('Newer did not advance from the oldest week by one week')
    newer_steps=1
    while not newer_button.is_disabled():
        last_title=move_one_week(newer_button,older_button,'Newer')
        newer_steps+=1
        if newer_steps>200:
            raise AssertionError('Newer navigation did not stop at the actual newest week')
        page.wait_for_timeout(35)
    if newer_steps<100 or older_button.is_disabled():
        raise AssertionError('Newer did not reach the true newest week through consecutive steps')
    if not (chart.get_attribute('aria-label') or '').strip():
        raise AssertionError('Newest selected week is missing its accessible chart label')

    # A final Older/Newer pair verifies exact one-week selection in both directions.
    newest_title=page.locator('#chartDetailTitle').inner_text().strip()
    previous_title=move_one_week(older_button,newer_button,'Older')
    if previous_title==newest_title:
        raise AssertionError('Older did not select a different week')
    returned_title=move_one_week(newer_button,older_button,'Newer')
    if returned_title!=newest_title:
        raise AssertionError('Newer did not return to the previously selected newest week')

    # The selected-week outline must use the active theme's text colour, not a hard-coded white stroke.
    has_theme_border=chart.evaluate("""c=>{
        const raw=getComputedStyle(document.documentElement).getPropertyValue('--text').trim();
        const match=raw.match(/^#([0-9a-f]{6})$/i);if(!match)return false;
        const rgb=[0,2,4].map(i=>parseInt(match[1].slice(i,i+2),16));
        const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        for(let i=0;i<pixels.length;i+=4)if(pixels[i]===rgb[0]&&pixels[i+1]===rgb[1]&&pixels[i+2]===rgb[2]&&pixels[i+3]>240)return true;
        return false;
    }""")
    if not has_theme_border:
        raise AssertionError('Selected weekly bar is missing its theme-aware high-contrast outline')
    if not nav.is_hidden():
        raise AssertionError('Weekly chart still exposes the obsolete generic Older/Newer navigator')
    assert_boundaries('months','all',minimum=2)
    assert_boundaries('success','all',minimum=2)
    assert_boundaries('cumulative','all',minimum=100)

    # Calendar keeps its dedicated month controls; category charts do not get chronological controls.
    page.locator('#statsVizSelect').select_option('calendar');page.wait_for_timeout(100)
    if not nav.is_hidden() or page.locator('#calendarPrevBtn').is_hidden() or page.locator('#calendarNextBtn').is_hidden():
        print('FAIL: Calendar month navigation was not preserved independently');sys.exit(1)
    for view in ('distribution','startpattern'):
        page.locator('#statsVizSelect').select_option(view);page.wait_for_timeout(100)
        if not nav.is_hidden():
            print(f'FAIL: category-based {view} view incorrectly shows chronological navigation');sys.exit(1)

    # A selected Timeline segment must retain its details after leaving
    # Statistics for Weight and returning to Statistics.
    page.locator('#statsVizSelect').select_option('timeline');page.wait_for_timeout(180)
    scroller=page.locator('#timelineScroller')
    scroller.evaluate("e=>{e.scrollLeft=Math.max(0,e.scrollWidth-e.clientWidth)}")
    page.wait_for_timeout(80)
    point=page.locator('#chart').evaluate("""(c,hour)=>{
        const r=c.getBoundingClientRect();
        const y=18+(hour/24)*(c.clientHeight-18-38);
        return {x:r.left+c.clientWidth-10,y:r.top+y};
    }""",selection_hour)
    page.locator('#chart').evaluate("""(c,p)=>{
        const common={bubbles:true,cancelable:true,pointerId:91,pointerType:'touch',button:0};
        c.dispatchEvent(new PointerEvent('pointerdown',{...common,clientX:p.x,clientY:p.y}));
        c.dispatchEvent(new PointerEvent('pointerup',{...common,clientX:p.x,clientY:p.y}));
    }""",point)
    page.wait_for_function("""()=>{
        const title=document.querySelector('#chartDetailTitle')?.textContent?.trim()||'';
        const detail=document.querySelector('#chartDetailText')?.textContent?.trim()||'';
        return title.length>0 && detail.length>0 && /fast/i.test(detail);
    }""",timeout=5000)
    selected_title=page.locator('#chartDetailTitle').inner_text()
    selected_detail=page.locator('#chartDetailText').inner_text()
    page.locator('.tab[data-screen="weight"]').click();page.wait_for_timeout(120)
    page.locator('.tab[data-screen="stats"]').click()
    page.wait_for_function("""expected=>(
        document.querySelector('#chartDetailTitle')?.textContent?.trim()===expected.title &&
        document.querySelector('#chartDetailText')?.textContent?.trim()===expected.detail
    )""",arg={'title':selected_title,'detail':selected_detail},timeout=5000)
    if page.locator('#chartDetailText').inner_text()!=selected_detail:
        raise AssertionError('Timeline details were not restored after returning from Weight')

    # Older/Newer labels should not enter the text selection on touch or mouse,
    # while the controls remain ordinary, keyboard-operable buttons.
    for selector in ('#statsHistoryOlderBtn','#statsHistoryNewerBtn','#weightChartOlderBtn','#weightChartNewerBtn'):
        style=page.locator(selector).evaluate("(e)=>getComputedStyle(e).userSelect")
        if style!='none':
            raise AssertionError(f'{selector}: text selection is not disabled (user-select={style})')
        if page.locator(selector).evaluate("(e)=>e.tagName")!='BUTTON':
            raise AssertionError(f'{selector}: navigation control is no longer a native button')
    page.locator('#statsHistoryNewerBtn').focus()
    page.keyboard.press('Enter')
    page.wait_for_timeout(50)
    if not page.locator('#statsHistoryNewerBtn').is_visible():
        raise AssertionError('Statistics Newer control lost keyboard operability')

    if errors:
        print('FAIL: browser errors: '+' | '.join(errors[:5]));sys.exit(1)
    browser.close()
print('PASS: v1.17.9 Statistics history navigation across chronological views, exact stepping, boundaries, and Calendar/category exclusions')
