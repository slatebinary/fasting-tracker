// Pure chronological comeback-achievement rule; callers supply record semantics.
function comebackAchievementUnlocked(records, goalGetter = () => false, excusedGetter = () => false) {
  // Excused stops are excluded from the comparison, matching the existing
  // achievement rule: a non-excused missed target followed by a reached target.
  let previousMissedTarget = false;
  for (const record of Array.isArray(records) ? records : []) {
    if (!record || typeof record !== 'object') continue;
    if (excusedGetter(record)) continue;
    const reachedTarget = !!goalGetter(record);
    if (previousMissedTarget && reachedTarget) return true;
    previousMissedTarget = !reachedTarget;
  }
  return false;
}
