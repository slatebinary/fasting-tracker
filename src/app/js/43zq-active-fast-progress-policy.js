// Resolve the timer's scheduled-start, elapsed-time and target-progress values.
function resolveActiveFastProgress(startMs, nowMs, targetMs) {
  const pendingStart = startMs > nowMs;
  const remainingToStart = Math.max(0, startMs - nowMs);
  const elapsedMs = Math.max(0, nowMs - startMs);
  const progressPercent = targetMs > 0 ? (elapsedMs / targetMs) * 100 : 0;
  const visualPercent = Math.min(100, Math.max(0, progressPercent));
  return {pendingStart, remainingToStart, elapsedMs, progressPercent, visualPercent};
}
