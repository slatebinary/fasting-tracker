// Pure completed-fast duration and target-completion calculations.
function fastingRecordDurationMs(record) {
  if (!record || typeof record !== 'object') return NaN;
  return Math.max(0, new Date(record.end) - new Date(record.start));
}

function fastingRecordMetGoal(record, defaultGoalHours, sanitizeGoal) {
  if (!record || typeof record !== 'object' || typeof sanitizeGoal !== 'function') return false;
  const durationMs = fastingRecordDurationMs(record);
  const goalHours = sanitizeGoal(record.goalHours ?? defaultGoalHours, defaultGoalHours);
  return isQualifyingFastRecord(record) && durationMs >= goalHours * 3600000;
}
