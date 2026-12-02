// Pure eligibility and elapsed-time calculation for the current non-fasting period.
function resolveNonFastingPeriodInfo(record, nowMs = Date.now()) {
  if (!record || typeof record !== 'object') return null;
  const startMs = new Date(record.start).getTime();
  const endMs = new Date(record.end).getTime();
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs || endMs > nowMs) return null;
  return { record, elapsedMs: Math.max(0, nowMs - endMs) };
}
