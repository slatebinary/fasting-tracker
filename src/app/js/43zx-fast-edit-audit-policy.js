// Pure material-change detection for manual fasting-record edits.
function substantialFastEditPolicy(change = {}) {
  const oldStartMs = Number(change.oldStartMs);
  const oldEndMs = Number(change.oldEndMs);
  const newStartMs = Number(change.newStartMs);
  const newEndMs = Number(change.newEndMs);
  const oldGoalHours = Number(change.oldGoalHours);
  const newGoalHours = Number(change.newGoalHours);
  if (![oldStartMs, oldEndMs, newStartMs, newEndMs, oldGoalHours, newGoalHours].every(Number.isFinite)) return true;

  const threshold = 30 * 60 * 1000;
  const startShift = Math.abs(newStartMs - oldStartMs);
  const endShift = Math.abs(newEndMs - oldEndMs);
  const durationShift = Math.abs((newEndMs - newStartMs) - (oldEndMs - oldStartMs));
  const goalShift = Math.abs(newGoalHours - oldGoalHours);
  return startShift >= threshold || endShift >= threshold || durationShift >= threshold || goalShift >= 1 ||
    change.oldStartDay !== change.newStartDay || change.oldEndDay !== change.newEndDay ||
    change.oldMetGoal !== change.newMetGoal;
}
