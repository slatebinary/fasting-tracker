// Pure chronological streak calculation; callers supply the record semantics.
function highestTargetStreak(records, goalGetter = () => false, excusedGetter = () => false) {
  // Reaching the saved target counts as a success; an excused stop that missed
  // its target remains neutral and neither breaks nor extends the streak.
  let current = 0, highest = 0;
  for (const record of Array.isArray(records) ? records : []) {
    if (!record || typeof record !== 'object') continue;
    if (goalGetter(record)) {
      current++;
      if (current > highest) highest = current;
      continue;
    }
    if (excusedGetter(record)) continue;
    current = 0;
  }
  return highest;
}
