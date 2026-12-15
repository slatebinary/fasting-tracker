// Application classification: a completed interval must last at least eight hours
// to contribute to fasting totals and qualifying-fast statistics. Original records
// are never changed or deleted by this policy.
const MIN_QUALIFYING_FAST_MS = 8 * 60 * 60 * 1000;
function isQualifyingFastRecord(record) {
  if (!record || typeof record !== 'object') return false;
  const start = Date.parse(record.start), end = Date.parse(record.end);
  return Number.isFinite(start) && Number.isFinite(end) && end > start && end - start >= MIN_QUALIFYING_FAST_MS;
}
function filterQualifyingFastRecords(records) {
  return (Array.isArray(records) ? records : []).filter(isQualifyingFastRecord);
}
