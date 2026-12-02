// Convert a completed fast duration into the existing whole-minute 24-hour cycle basis.
function resolveNextFastCycleBasisMinutes(durationMs) {
  const fastMinutes = Math.max(0, Math.min(1439, Math.floor(durationMs / 60000)));
  return {fastMinutes, nonFastMinutes:1440 - fastMinutes};
}
