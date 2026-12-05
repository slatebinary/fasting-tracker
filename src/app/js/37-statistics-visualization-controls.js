  function statsVizGroupForMode(mode) {
    for (const [group,modes] of Object.entries(STATS_VIZ_GROUPS)) if (modes.includes(mode)) return group;
    return 'overview';
  }

  function defaultStatsVizPrefs() {
    return { activeGroup:'overview', lastByGroup:{ overview:'timeline', timing:'startpattern', goals:'success', longterm:'cumulative' }, weeksVisible:12, weekStartsOn:1 };
  }

  function loadStatsVizPrefs() {
    const fallback=defaultStatsVizPrefs();
    try {
      const parsed=JSON.parse(localStorage.getItem(STATS_VIZ_PREF_KEY)||'null');
      if(!parsed||typeof parsed!=='object')return fallback;
      const activeGroup=Object.hasOwn(STATS_VIZ_GROUPS,parsed.activeGroup)?parsed.activeGroup:'overview';
      const lastByGroup={...fallback.lastByGroup};
      for(const [group,modes] of Object.entries(STATS_VIZ_GROUPS)){const candidate=parsed.lastByGroup?.[group];if(modes.includes(candidate))lastByGroup[group]=candidate;}
      const allowedRanges=[4,8,12,26,52,'all'];
      const weeksVisible=allowedRanges.includes(parsed.weeksVisible)?parsed.weeksVisible:12;
      const weekStartsOn=Number.isInteger(parsed.weekStartsOn)&&parsed.weekStartsOn>=0&&parsed.weekStartsOn<=6?parsed.weekStartsOn:1;
      return {activeGroup,lastByGroup,weeksVisible,weekStartsOn};
    } catch { return fallback; }
  }

  function saveStatsVizPrefs() {
    try { localStorage.setItem(STATS_VIZ_PREF_KEY,JSON.stringify(statsVizPrefs)); } catch {}
  }

  function syncWeeklyStatsControls() {
    const range=el('statsWeeksRangeSelect'),start=el('statsWeekStartSelect');
    if(range&&range.value!==String(statsVizPrefs.weeksVisible))range.value=String(statsVizPrefs.weeksVisible);
    if(start&&start.value!==String(statsVizPrefs.weekStartsOn))start.value=String(statsVizPrefs.weekStartsOn);
  }

  function syncWeeklyChartNavigation() {
    const older=el('statsWeeksOlderBtn'),newer=el('statsWeeksNewerBtn'),slider=el('statsWeeksRange');
    if(!older||!newer)return;
    const weeks=buildWeeklySummaries();
    if(!weeks.length){
      older.disabled=true;newer.disabled=true;
      if(slider){slider.min='0';slider.max='0';slider.value='0';slider.disabled=true;slider.setAttribute('aria-valuetext','');}
      return;
    }
    // Buttons and range slider follow the selected data point, never viewport edges.
    // With no explicit selection, navigation starts from the newest week.
    const selectedIndex=weeks.findIndex(week=>week.key===weekSelectedKey);
    const currentIndex=selectedIndex>=0?selectedIndex:weeks.length-1;
    older.disabled=currentIndex<=0;
    newer.disabled=currentIndex>=weeks.length-1;
    if(slider){
      slider.min='0';slider.max=String(weeks.length-1);slider.value=String(currentIndex);
      slider.disabled=weeks.length<2;
      slider.setAttribute('aria-valuetext',t('stats.weekOf',{date:weeks[currentIndex].label}));
    }
  }

  function shiftWeeklyChart(direction) {
    const scroller=el('weeklyChartScroller'),canvas=el('fastWeeksChart');
    if(!scroller||!canvas||!Number.isFinite(direction)||direction===0)return;
    const weeks=buildWeeklySummaries();
    if(!weeks.length)return;
    const selectedIndex=weeks.findIndex(week=>week.key===weekSelectedKey);
    const currentIndex=selectedIndex>=0?selectedIndex:weeks.length-1;
    const nextIndex=Math.max(0,Math.min(weeks.length-1,currentIndex+Math.sign(direction)));
    if(nextIndex===currentIndex)return;
    if(!selectWeeklySummary(weeks[nextIndex]))return;

    // Keep the selected bar visible even when it lies outside the 12-week
    // viewport. Manual scrolling remains independent of navigation state.
    // Use the chart's actual post-redraw bar geometry. The rendered slot can
    // differ from a simple width/count estimate because the chart applies gaps.
    // Assign scrollLeft directly so rapid consecutive taps cannot interrupt a
    // smooth-scroll animation and leave the selected bar off-screen.
    const bar=weekInteractiveLayout[nextIndex];
    if(bar){
      const barLeft=bar.x,barRight=bar.x+bar.w;
      const viewportLeft=scroller.scrollLeft,viewportRight=viewportLeft+scroller.clientWidth;
      let target=viewportLeft;
      if(barLeft<viewportLeft)target=barLeft;
      else if(barRight>viewportRight)target=barRight-scroller.clientWidth;
      const maxScroll=Math.max(0,scroller.scrollWidth-scroller.clientWidth);
      scroller.scrollLeft=Math.max(0,Math.min(maxScroll,target));
    }
    syncWeeklyChartNavigation();
  }

  function navigateWeeklyChartToIndex(index) {
    const scroller=el('weeklyChartScroller'),weeks=buildWeeklySummaries();
    if(!scroller||!weeks.length)return;
    const targetIndex=Math.max(0,Math.min(weeks.length-1,Math.round(Number(index)||0)));
    if(!selectWeeklySummary(weeks[targetIndex]))return;
    // Center direct slider selections in the chart viewport, matching Weight navigation.
    const bar=weekInteractiveLayout[targetIndex];
    if(bar){
      const pointX=bar.x+bar.w/2;
      const maxScroll=Math.max(0,scroller.scrollWidth-scroller.clientWidth);
      scroller.scrollLeft=Math.max(0,Math.min(maxScroll,pointX-scroller.clientWidth/2));
    }
    syncWeeklyChartNavigation();
  }

  function redrawWeeklyStats() {
    statsDetailOverride=null;
    if(statsWeeksRedrawFrame)cancelAnimationFrame(statsWeeksRedrawFrame);
    if(statsWeeksRedrawTimer)clearTimeout(statsWeeksRedrawTimer);
    statsWeeksRedrawFrame=0;statsWeeksRedrawTimer=0;
    if(statsVizMode!=='weeks')return;
    // Let iOS Safari commit the navigation/scroll layout before repainting the
    // horizontally scrollable canvas. Coalesce rapid range and period changes.
    statsWeeksRedrawFrame=requestAnimationFrame(()=>{
      statsWeeksRedrawFrame=0;
      statsWeeksRedrawTimer=setTimeout(()=>{
        statsWeeksRedrawTimer=0;
        if(statsVizMode!=='weeks')return;
        drawFastWeeksChart();
        if(el('statsChartData')&&!el('statsChartData').hidden)renderStatsChartData();
      },0);
    });
  }

  function setStatsWeeksRange(value) {
    const allowed=[4,8,12,26,52,'all'];
    const normalized=value==='all'?'all':Number(value);
    if(!allowed.includes(normalized))return;
    if(statsVizPrefs.weeksVisible===normalized)return;
    statsVizPrefs.weeksVisible=normalized;
    statsWeeksScrollInitialized=false;
    weekSelectedKey=null;
    saveStatsVizPrefs();
    syncWeeklyStatsControls();
    redrawWeeklyStats();
  }

  function setStatsWeekStart(value) {
    const day=Number(value);
    if(!Number.isInteger(day)||day<0||day>6||statsVizPrefs.weekStartsOn===day)return;
    statsVizPrefs.weekStartsOn=day;
    statsWeeksScrollInitialized=false;
    weekSelectedKey=null;
    weeklySummariesCache=null;
    saveStatsVizPrefs();
    redrawWeeklyStats();
  }

  function syncStatsVizNavigator() {
    const group=statsVizGroupForMode(statsVizMode);
    statsVizGroup=group;
    document.querySelectorAll('#statsVizGroupSwitcher [data-viz-group]').forEach(btn=>{
      const active=btn.dataset.vizGroup===group;
      btn.classList.toggle('active',active);
      btn.setAttribute('aria-selected',String(active));
      btn.tabIndex=active?0:-1;
    });
    const select=el('statsVizSelect');
    if(select&&select.value!==statsVizMode)select.value=statsVizMode;
  }

  function setStatsVizGroup(group) {
    if(!Object.hasOwn(STATS_VIZ_GROUPS,group))return;
    statsVizGroup=group;
    statsVizPrefs.activeGroup=group;
    const preferred=STATS_VIZ_GROUPS[group].includes(statsVizPrefs.lastByGroup?.[group])?statsVizPrefs.lastByGroup[group]:STATS_VIZ_GROUPS[group][0];
    saveStatsVizPrefs();
    setStatsVizMode(preferred);
  }

  function activateStatsVizGroupControl(target) {
    const button=target?.closest?.('#statsVizGroupSwitcher [data-viz-group]');
    if(!button)return false;
    button.classList.add('pressed');
    setTimeout(()=>button.classList.remove('pressed'),100);
    setStatsVizGroup(button.dataset.vizGroup);
    return true;
  }

  function handleStatsVizGroupPointerDown(event) {
    if(!activateStatsVizGroupControl(event.target))return;
    statsVizPointerStamp=performance.now();
    if(event.cancelable)event.preventDefault();
  }

  function handleStatsVizGroupClick(event) {
    if(event.detail!==0&&performance.now()-statsVizPointerStamp<700)return;
    activateStatsVizGroupControl(event.target);
  }

  function showStatsVizView(mode) {
    const map = { timeline:'statsTimelineView', calendar:'statsCalendarView', trend:'statsTrendView', weeks:'statsWeeksView', months:'statsMonthsView', distribution:'statsDistributionView', success:'statsSuccessView', startpattern:'statsStartPatternView', cumulative:'statsCumulativeView' };
    for (const [key,id] of Object.entries(map)) el(id).hidden = key !== mode;
  }

  function renderStatsVisualizationMode(mode = statsVizMode) {
    syncWeeklyStatsControls();
    if (mode === 'calendar') renderFastCalendar();
    else if (mode === 'trend') drawFastTrendChart();
    else if (mode === 'weeks') drawFastWeeksChart();
    else if (mode === 'months') drawFastMonthsChart();
    else if (mode === 'distribution') drawFastDistributionChart();
    else if (mode === 'success') drawFastSuccessChart();
    else if (mode === 'startpattern') drawFastStartPatternChart();
    else if (mode === 'cumulative') drawFastCumulativeChart();
    else drawChart();
    statsVizRendered.add(mode);
    if(el('statsChartData')&&!el('statsChartData').hidden)renderStatsChartData();
  }

  function scheduleStatsVizRender(mode) {
    const requestedMode = mode;
    const token = ++statsVizRenderFrame;
    if (statsVizRenderTimer) { clearTimeout(statsVizRenderTimer); statsVizRenderTimer = 0; }

    // A single requestAnimationFrame still runs before the browser paints, so
    // expensive chart work in that callback can hide the tab change. Schedule
    // the work as a timer from the frame callback: the browser gets one paint
    // with the newly selected tab/view before any chart calculation begins.
    requestAnimationFrame(() => {
      if (token !== statsVizRenderFrame || statsVizMode !== requestedMode) return;
      statsVizRenderTimer = setTimeout(() => {
        statsVizRenderTimer = 0;
        if (token !== statsVizRenderFrame || statsVizMode !== requestedMode) return;
        renderStatsVisualizationMode(requestedMode);
        renderChartDetailForMode();
      }, 0);
    });
  }

  function setStatsVizMode(mode) {
    const allowed=Object.values(STATS_VIZ_GROUPS).flat();
    const nextMode=allowed.includes(mode)?mode:'timeline';
    const nextGroup=statsVizGroupForMode(nextMode);
    const changed=statsVizMode!==nextMode;
    statsVizMode=nextMode;
    statsVizGroup=nextGroup;
    statsVizPrefs.activeGroup=nextGroup;
    statsVizPrefs.lastByGroup[nextGroup]=nextMode;
    saveStatsVizPrefs();
    syncStatsVizNavigator();
    showStatsVizView(statsVizMode);
    updateStatsRangeControl();
    if(!changed){
      if(el('stats').classList.contains('active')) verifyStatsVisualizationAfterLayout();
      return;
    }
    statsDetailOverride=null;
    genericChartSelectedKey=null;
    if(statsVizMode==='timeline')timelineScrollToLatestPending=true;

    // Switch the panel and explanatory copy immediately. If this mode was
    // already rendered for the current data revision, no chart work is needed
    // at all, making repeat switches effectively instantaneous.
    showStatsVizView(statsVizMode);
    updateStatsRangeControl();
    renderChartDetailForMode();
    if(!statsVizRendered.has(statsVizMode)||data.activeStart)scheduleStatsVizRender(statsVizMode);
  }

  function renderStatsVisualizations() {
    syncStatsVizNavigator();
    syncWeeklyStatsControls();
    // Always re-apply the remembered panel before drawing. A persisted non-default
    // view can otherwise remain hidden while its chart is rendered off-screen.
    showStatsVizView(statsVizMode);
    updateStatsRangeControl();
    // Let the Statistics screen paint its summary and controls before doing
    // chart aggregation. The active visualization is then rendered by the same
    // cancellable, post-paint scheduler used for subsequent mode changes.
    renderChartDetailForMode();
    if (!statsVizRendered.has(statsVizMode) || data.activeStart) scheduleStatsVizRender(statsVizMode);
  }

  function verifyStatsVisualizationAfterLayout() {
    // iOS can expose the Statistics screen before its final layout width is ready.
    // Verify the active panel on the next paint and redraw only that visualization.
    requestAnimationFrame(() => {
      if (!el('stats').classList.contains('active')) return;
      showStatsVizView(statsVizMode);
      syncStatsVizNavigator();
      updateStatsRangeControl();
      renderChartDetailForMode();
      // Re-render after the final layout through the post-paint scheduler;
      // never perform expensive chart aggregation inside this animation frame.
      scheduleStatsVizRender(statsVizMode);
      if (statsVizMode === 'timeline') scrollTimelineToLatest();
    });
  }

