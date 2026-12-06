// Pure material-change detection for manual fasting-record edits.
function substantialFastEditPolicy(change = {}) {
  const values = [change.oldStartMs, change.oldEndMs, change.newStartMs, change.newEndMs, change.oldGoalHours, change.newGoalHours];
  if (!values.every(value => typeof value === 'number' && Number.isFinite(value))) return true;
  const [oldStartMs, oldEndMs, newStartMs, newEndMs, oldGoalHours, newGoalHours] = values;

  const threshold = 30 * 60 * 1000;
  const startShift = Math.abs(newStartMs - oldStartMs);
  const endShift = Math.abs(newEndMs - oldEndMs);
  const durationShift = Math.abs((newEndMs - newStartMs) - (oldEndMs - oldStartMs));
  const goalShift = Math.abs(newGoalHours - oldGoalHours);
  return startShift >= threshold || endShift >= threshold || durationShift >= threshold || goalShift >= 1 ||
    change.oldStartDay !== change.newStartDay || change.oldEndDay !== change.newEndDay ||
    change.oldMetGoal !== change.newMetGoal;
}
