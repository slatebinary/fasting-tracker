// Pure aggregation of fasting intervals into time-zone calendar-day totals.
  function buildCurrentZoneDaySummaries(intervals, timeZone, rangeStart, rangeEnd, dayKeyForTime, nextDayBoundary) {
    if (!Array.isArray(intervals) || typeof dayKeyForTime !== 'function' || typeof nextDayBoundary !== 'function') return new Map();
    const tz = String(timeZone || '').trim();
    if (!tz) return new Map();
    const map = new Map();
    for (const interval of intervals) {
      if (!interval || !Number.isFinite(interval.start) || !Number.isFinite(interval.end)) continue;
      // Ongoing fasts remain visible immediately; completed intervals under 8h
      // are retained in history but treated as non-fasting for calendar totals.
      if (interval.active !== true && interval.end - interval.start < MIN_QUALIFYING_FAST_MS) continue;
      let cursor = Math.max(interval.start, Number.isFinite(rangeStart) ? rangeStart : interval.start), guard = 0;
      const intervalEnd = Math.min(interval.end, Number.isFinite(rangeEnd) ? rangeEnd : interval.end);
      while (cursor < intervalEnd && guard++ < 10000) {
        const key = dayKeyForTime(cursor, tz);
        const boundary = Math.min(intervalEnd, nextDayBoundary(cursor, tz, key));
        if (typeof key === 'string' && key) {
          const item = map.get(key) || { totalFastMs:0, fastCount:0, nonQualifyingFastMs:0, nonQualifyingFastCount:0 };
          const sliceMs = Math.max(0, boundary - cursor);
          if (qualifies) { item.totalFastMs += sliceMs; item.fastCount += 1; }
          else { item.nonQualifyingFastMs += sliceMs; item.nonQualifyingFastCount += 1; }
          map.set(key, item);
        }
        cursor = Math.max(boundary, cursor + 1);
      }
    }
    return map;
  }
