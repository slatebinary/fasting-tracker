// Pure selection of the latest completed fast by its end timestamp.
// Invalid timestamps are ignored; equal end timestamps retain the first record.
function selectLatestCompletedFastPolicy(records) {
  let latest = null;
  let latestEnd = -Infinity;
  for (const record of Array.isArray(records) ? records : []) {
    if (!isQualifyingFastRecord(record)) continue;
    const endMs = new Date(record?.end).getTime();
    if (Number.isFinite(endMs) && endMs > latestEnd) {
      latest = record;
      latestEnd = endMs;
    }
  }
  return latest;
}
