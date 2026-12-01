// Pure resolution of a Weight record's calendar day. The application date resolver is injected.
  function isValidCalendarDayKey(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
    if (!match) return false;
    const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(year, month - 1, day);
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }

  function resolveWeightEntryCalendarDay(entry, fallbackTimeZone, dayKeyForInstant) {
    if (!entry || typeof entry !== 'object' || typeof dayKeyForInstant !== 'function') return null;
    const stored = isValidCalendarDayKey(entry.calendarDay) ? entry.calendarDay : null;
    return stored || dayKeyForInstant(entry.when, entry.timeZone || fallbackTimeZone);
  }
