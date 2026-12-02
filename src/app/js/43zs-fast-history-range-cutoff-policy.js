// Pure local-calendar cutoff calculation for Fast History ranges.
function resolveFastHistoryRangeCutoff(range, nowMs = Date.now()) {
  const months = ({month:1,halfyear:6,year:12})[range];
  if (!months) return null;
  const now = new Date(nowMs);
  const cutoff = new Date(now.getFullYear(), now.getMonth(), 1);
  cutoff.setMonth(cutoff.getMonth() - months);
  const day = Math.min(now.getDate(), new Date(cutoff.getFullYear(), cutoff.getMonth() + 1, 0).getDate());
  cutoff.setDate(day);
  cutoff.setHours(0, 0, 0, 0);
  return cutoff.getTime();
}
