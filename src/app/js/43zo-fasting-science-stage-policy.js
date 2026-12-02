// Pure mapping from elapsed fasting hours to the existing science-card stage index.
function resolveFastingScienceStageIndex(elapsedHours) {
  const hours = Math.max(0, elapsedHours);
  if (hours < 8) return 0;
  if (hours < 12) return 1;
  if (hours < 24) return 2;
  if (hours < 36) return 3;
  if (hours < 48) return 4;
  return 5;
}
