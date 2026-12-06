// Pure Weight History date-range matching. Date-key resolution remains in the app adapter.
function weightHistoryRecordPassesFilter(record, spec = {}) {
  if (!record) return false;
  const key = record.dayKey;
  return !(spec.from && key < spec.from) && !(spec.to && key > spec.to);
}
