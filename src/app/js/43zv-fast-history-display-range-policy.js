// Pure selection of Fast History records for the currently selected display range.
function selectFastHistoryRecordsForDisplay(sortedDesc, range, cutoff) {
  if (!Array.isArray(sortedDesc)) return [];
  if (range === 'recent7') return sortedDesc.slice(0, 7);
  if (range === 'all') return sortedDesc;
  if (!Number.isFinite(cutoff)) return sortedDesc.slice(0, 7);
  return sortedDesc.filter(record => {
    const timestamp = Date.parse(record?.end);
    return Number.isFinite(timestamp) && timestamp >= cutoff;
  });
}
