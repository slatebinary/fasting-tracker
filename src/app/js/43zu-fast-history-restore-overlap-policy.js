// Pure validation that a batch of restored fast intervals is valid and non-overlapping.
// Intervals are [startMs, endMs] pairs; touching endpoints are allowed.
function fastRestoreIntervalsAreDisjoint(existingIntervals, candidateIntervals) {
  if (!Array.isArray(candidateIntervals)) return false;
  const occupied = Array.isArray(existingIntervals)
    ? existingIntervals.map(interval => [Number(interval?.[0]), Number(interval?.[1])])
    : [];
  for (const candidate of candidateIntervals) {
    const start = Number(candidate?.[0]);
    const end = Number(candidate?.[1]);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return false;
    for (const [otherStart, otherEnd] of occupied) {
      if (start < otherEnd && end > otherStart) return false;
    }
    occupied.push([start, end]);
  }
  return true;
}
