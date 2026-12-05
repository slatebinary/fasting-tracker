// Pure Fast History filter matching. Date-key and duration calculations remain in the app adapter.
function fastHistoryRecordPassesFilter(record, spec = {}) {
  if (!record) return false;
  const key = record.dayKey;
  if (spec.from && key < spec.from) return false;
  if (spec.to && key > spec.to) return false;
  const hours = Number(record.durationMs) / 3600000;
  if (spec.min != null && hours < spec.min) return false;
  if (spec.max != null && hours > spec.max) return false;
  const met = !!record.metGoal;
  if (spec.target === 'reached' && !met) return false;
  if (spec.target === 'missed' && met) return false;
  if (spec.target === 'excused' && !record.excused) return false;
  const edited = !!record.edited;
  if (spec.edited === 'edited' && !edited) return false;
  if (spec.edited === 'original' && edited) return false;
  return true;
}
