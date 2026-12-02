// Select the existing encouragement message from active-fast progress.
function resolveFastEncouragementPolicy(pendingStart, elapsedMs, targetMs) {
  if (pendingStart) return {hidden:true, stage:null, remainingMs:0};
  if (elapsedMs >= targetMs) return {hidden:false, stage:'complete', remainingMs:0};
  const remainingMs = targetMs - elapsedMs;
  const progress = targetMs > 0 ? elapsedMs / targetMs : 0;
  const stage = progress < 0.25 ? 'early' : progress < 0.75 ? 'middle' : progress < 0.95 ? 'near' : 'almost';
  return {hidden:false, stage, remainingMs};
}
