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
    # Weekly history uses its own continuous horizontal scroller, not the
    # generic Older/Newer navigator. Select the Weeks view before inspecting it.
    page.locator('#statsVizSelect').select_option('weeks');page.wait_for_timeout(180)
    # The full series must extend beyond the viewport and remain scrollable
    # in both directions.
    weekly_scroller=page.locator('#weeklyChartScroller')
    if weekly_scroller.is_hidden():
        raise AssertionError('Weekly chart horizontal scroller is not visible')
    chart=page.locator('#fastWeeksChart')
    if chart.is_hidden():
        raise AssertionError('Weekly chart is not visible')
    dimensions=weekly_scroller.evaluate("(e)=>({client:e.clientWidth,scroll:e.scrollWidth,chart:e.querySelector('#fastWeeksChart')?.getBoundingClientRect().width||0})")
    if dimensions['scroll']<=dimensions['client'] or dimensions['chart']<=dimensions['client']:
        raise AssertionError(f'Weekly history does not overflow its viewport for horizontal scrolling: {dimensions}')
    weekly_scroller.evaluate("e=>{e.scrollLeft=e.scrollWidth}")
    page.wait_for_timeout(60)
    if weekly_scroller.evaluate("(e)=>e.scrollLeft")<=0:
        raise AssertionError('Weekly chart cannot scroll to older history')
    weekly_scroller.evaluate("e=>{e.scrollLeft=0}")
    page.wait_for_timeout(60)
    if weekly_scroller.evaluate("(e)=>e.scrollLeft")!=0:
        raise AssertionError('Weekly chart cannot return to its leftmost history edge')
    # The chart is ordered oldest-to-newest from left to right; navigation
    # should initially be at the newest edge, with Older enabled.
    weekly_scroller.evaluate("(e)=>{e.scrollLeft=e.scrollWidth}")
    page.wait_for_timeout(80)
    older_button=page.locator('#statsWeeksOlderBtn')
    newer_button=page.locator('#statsWeeksNewerBtn')
    if older_button.is_hidden() or newer_button.is_hidden():
        raise AssertionError('Weekly chart Older/Newer controls are missing')
    if older_button.is_disabled() or not newer_button.is_disabled():
        raise AssertionError('Weekly chart navigation buttons have incorrect newest-edge states')
    newest_left=weekly_scroller.evaluate("(e)=>e.scrollLeft")
    older_button.click()
    page.wait_for_function("(x)=>{const s=document.querySelector('#weeklyChartScroller'),b=document.querySelector('#statsWeeksNewerBtn');return s.scrollLeft<x-2&&!b.disabled}",arg=newest_left,timeout=3000)
    # Wait for the smooth one-bar animation to finish; the first scroll event
    # only proves movement has started, not that the full bar step is complete.
    page.wait_for_timeout(350)
    older_left=weekly_scroller.evaluate("(e)=>e.scrollLeft")
    one_week_step=(weekly_scroller.evaluate("(e)=>e.clientWidth")-46)/12
    actual_step=newest_left-older_left
    if abs(actual_step-one_week_step)>2:
        raise AssertionError(f'Older button must move exactly one weekly bar: expected {one_week_step:.2f}px, moved {actual_step:.2f}px')
    older_title=page.locator('#chartDetailTitle').inner_text().strip()
    older_detail=page.locator('#chartDetailText').inner_text().strip()
    selected_label=chart.get_attribute('aria-label') or ''
    if not older_title or not older_detail or older_title not in selected_label:
        raise AssertionError('Older navigation did not select and highlight a week with accessible details')
    newer_button.click()
    page.wait_for_function("(x)=>{const s=document.querySelector('#weeklyChartScroller'),b=document.querySelector('#statsWeeksNewerBtn');return s.scrollLeft>=x-2&&b.disabled}",arg=newest_left,timeout=3000)
    if weekly_scroller.evaluate("(e)=>e.scrollLeft")<=older_left:
        raise AssertionError('Newer button did not return toward the newest weeks')
    newer_title=page.locator('#chartDetailTitle').inner_text().strip()
    if not newer_title or newer_title==older_title:
        raise AssertionError('Newer navigation did not move the selected week forward by one bar')
    if not (chart.get_attribute('aria-label') or '').startswith(newer_title):
        raise AssertionError('Selected week accessibility label was not updated after Newer navigation')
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
