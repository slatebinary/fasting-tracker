  function renderStats() {
    const summary = statsSummary();
    el('mTotal').textContent = formatNumber(summary.count);
    el('mAverage').textContent = summary.count ? statisticsDuration(summary.average) : `0${t('unit.h')}`;
    el('mLongest').textContent = summary.count ? statisticsDuration(summary.longest) : `0${t('unit.h')}`;
    el('mGoal').textContent = formatNumber(summary.goalCount);
    el('mStreak').textContent = formatNumber(summary.streak);
    el('mHighestStreak').textContent = formatNumber(highestTargetStreak(sortedRecordsAsc().filter(isQualifyingFastRecord), recordMetGoal, isExcusedStop));
    el('mHours').textContent = summary.total ? statisticsDuration(summary.total) : `0${t('unit.h')}`;
    renderGamificationSummary();
    renderStatsVisualizations();
    scheduleStatsGamificationDetail();
  }

