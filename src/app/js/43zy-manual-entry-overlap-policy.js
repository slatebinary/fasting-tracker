// Pure interval-overlap detection for manual Fast History entries.
// Intervals use strict overlap comparisons, so touching endpoints remain valid.
function manualEntryIntervalOverlapsPolicy(startMs, endMs, records, activeStartMs, nowMs, excludeId = null) {
  for (const record of Array.isArray(records) ? records : []) {
    if (record?.id === excludeId) continue;
    if (startMs < record?.endMs && endMs > record?.startMs) return true;
  }
  if (activeStartMs != null && startMs < nowMs && endMs > activeStartMs) return true;
  return false;
}
