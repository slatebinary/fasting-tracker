  function recordMs(r) { return fastingRecordDurationMs(r); }
  function goalMs(hours = data.goalHours) { return sanitizeGoal(hours, data.goalHours) * 3600000; }
  function recordMetGoal(r) { return fastingRecordMetGoal(r, data.goalHours, sanitizeGoal); }
  function activeTargetHours() { return data.activeStart ? sanitizeGoal(data.activeGoalHours, data.goalHours) : data.goalHours; }

  function updateGoalChips() {
    document.querySelectorAll('.chip[data-goal]').forEach(chip => {
      const active = Number(chip.dataset.goal) === data.goalHours; chip.classList.toggle('active', active); chip.setAttribute('aria-pressed', String(active));
    });
    updateCycleHelpers();
  }


  function cycleHelperText(hours) {
    const target = sanitizeGoal(hours, data.goalHours);
    if (target < 24) {
      const nonFastingMs = Math.max(0, (24 - target) * 3600000);
      return t('settings.cycleUnder24', {fast: formatGoal(target), nonfast: friendlyDuration(nonFastingMs)});
    }
    if (target === 24) return t('settings.cycle24');
    return t('settings.cycleExtended');
  }

  function updateCycleHelpers() {
    const goalHelp = el('goalCycleHelp');
    if (goalHelp) goalHelp.textContent = cycleHelperText(data.goalHours);
  }

  function latestCompletedFast() {
    if (latestCompletedFastCache !== undefined) return latestCompletedFastCache;
    let latest = null, latestEnd = -Infinity;
    for (const record of data.records) {
      const endMs = new Date(record.end).getTime();
      if (Number.isFinite(endMs) && endMs > latestEnd) { latest = record; latestEnd = endMs; }
    }
    latestCompletedFastCache = latest;
    return latest;
  }

  // The non-fasting period is derived from the latest completed record rather
  // than stored separately, so it survives reloads and follows record edits.
  function nonFastingPeriodInfo(nowMs = Date.now()) {
    if (data.activeStart) return null;
    return resolveNonFastingPeriodInfo(latestCompletedFast(), nowMs);
  }

  function updateNonFastingPeriodTimer(nowMs = Date.now()) {
    const card = el('nonFastingCard');
    if (!card) return;
    const info = nonFastingPeriodInfo(nowMs);
    card.hidden = !info;
    if (!info) return;
    el('nonFastingTimer').textContent = `${exactDuration(info.elapsedMs)} • ${friendlyDuration(info.elapsedMs)}`;
    el('nonFastingSince').textContent = t('fasting.nonFastingSince', {
      date: localDateTimeLabel(info.record.end, info.record.timeZone)
    });
  }

  function nextFastCycleInfo(nowMs = Date.now()) {
    return resolveNextFastCycleInfo({
      record:latestCompletedFast(),
      nowMs,
      active:!!data.activeStart,
      scheduled:!!data.scheduledStart
    });
  }

  function updateNextFastCountdown() {
    const card = el('nextFastCard');
    if (!card) return;
    const info = nextFastCycleInfo();
    card.hidden = !info;
    if (!info) return;
    el('nextFastCountdown').textContent = `${exactDuration(info.remainingMs)} • ${friendlyDuration(info.remainingMs)}`;
    el('nextFastAt').textContent = t('fasting.nextAt', {date: localDateTimeLabel(info.suggestedStartMs, info.record.timeZone)});
    // Derive both displayed parts from the same completed whole-minute value so
    // the visible arithmetic always adds up to exactly 24h. The countdown itself
    // remains second-accurate.
    const basis = resolveNextFastCycleBasisMinutes(info.durationMs);
    const {fastMinutes, nonFastMinutes} = basis;
    el('nextFastBasis').textContent = t('fasting.nextBasis', {
      fasted: totalHoursDuration(fastMinutes * 60000),
      nonfast: totalHoursDuration(nonFastMinutes * 60000)
    });
  }

  function updateScienceCard() {
    const stages = [...document.querySelectorAll('.scienceStage')];
    stages.forEach(x => x.classList.remove('current'));
    if (!data.activeStart || Date.now() < new Date(data.activeStart).getTime()) {
      el('scienceWindow').textContent = t('science.notFasting');
      el('scienceEvidence').textContent = t('science.limited');
      el('scienceText').textContent = t('science.idle');
      return;
    }
    const startMs = new Date(data.activeStart).getTime();
    const hours = Math.max(0, (Date.now() - startMs) / 3600000);
    const index = resolveFastingScienceStageIndex(hours);
    el('scienceWindow').textContent = t(`science.stage${index}`);
    el('scienceEvidence').textContent = t(`science.stage${index}e`);
    el('scienceText').textContent = t(`science.stage${index}t`);
    if (stages[index]) stages[index].classList.add('current');
  }

  function updateTimer() {
    if (data.scheduledStart && Date.now() >= new Date(data.scheduledStart.at).getTime()) {
      const scheduled = data.scheduledStart;
      data.scheduledStart = null;
      data.activeStart = scheduled.at;
      data.activeGoalHours = scheduled.goalHours;
      data.activeTimeZone = scheduled.timeZone;
      data.activeCreatedAt = scheduled.createdAt || new Date().toISOString();
      data.activeModifiedAt = null;
      data.activeStartNote = normalizeEventNote(scheduled.note);
      clearShorterGoalState();
      save();
    }
    const startEditor = el('startNoteDetails');
    if (startEditor) startEditor.hidden = !!(data.activeStart || data.scheduledStart);
    const activeNote = normalizeEventNote(data.activeStartNote);
    const activeNoteDisplay = el('activeStartNoteDisplay');
    if (activeNoteDisplay) {
      activeNoteDisplay.hidden = !data.activeStart || !activeNote;
      el('activeStartNoteSummary').textContent = activeNote ? `${t('notes.start')}: ${eventNotePreview(activeNote)}` : '';
      el('activeStartNoteFull').textContent = activeNote;
    }
    const targetHours = activeTargetHours();
    goalText.textContent = data.activeStart ? t('fasting.targetLocked', {goal: formatGoal(targetHours)}) : t('fasting.target', {goal: formatGoal(data.goalHours)});
    if (document.activeElement !== goalHours) goalHours.value = formatNumber(data.goalHours, 0, 3);
    updateGoalChips();

    if (data.activeStart) {
      updateNonFastingPeriodTimer();
      el('nextFastCard').hidden = true;
      const startMs = new Date(data.activeStart).getTime();
      const nowMs = Date.now();
      const targetMs = goalMs(targetHours);
      const progress = resolveActiveFastProgress(startMs, nowMs, targetMs);
      const {
        pendingStart,
        remainingToStart,
        elapsedMs: elapsed,
        progressPercent: pct,
        visualPercent: visualPct
      } = progress;
      timer.textContent = exactDuration(pendingStart ? remainingToStart : elapsed);
      friendlyTimer.textContent = friendlyDuration(pendingStart ? remainingToStart : elapsed);
      statusText.textContent = pendingStart
        ? t('fasting.startDelayedFor', {date: localDateTimeLabel(data.activeStart, data.activeTimeZone)})
        : t('fasting.started', {date: localDateTimeLabel(data.activeStart, data.activeTimeZone)});
      toggleFast.textContent = pendingStart ? t('fasting.cancelDelayedStart') : t('fasting.stop');
      toggleFast.classList.add('stop');
      startEarlierBtn.hidden = true;
      el('editActiveFastBtn').hidden = pendingStart;
      el('extendNonFastingBtn').hidden = !!recoveryMode || !resolvePostStartExtensionWindow(data.activeCreatedAt, nowMs).eligible;
      el('fastTimingBtn').hidden = true;
      fastProgressTrack.style.setProperty('--fast-progress-angle', `${visualPct * 3.6}deg`);
      fastProgressTrack.classList.toggle('reached', pct >= 100);
      fastProgressTrack.setAttribute('aria-valuenow', String(Math.round(visualPct)));
      fastProgressTrack.setAttribute('aria-valuetext', pendingStart ? t('fasting.scheduledCountdown', {duration:friendlyDuration(remainingToStart)}) : pct >= 100 ? t('fasting.targetReached', {duration:friendlyDuration(Math.max(0, elapsed - targetMs))}) : t('fasting.progress', {pct:formatNumber(Math.min(99.9, pct), pct < 10 ? 1 : 0, pct < 10 ? 1 : 0), duration:friendlyDuration(Math.max(0, targetMs - elapsed))}));
      const targetMoment = el('targetMoment');
      const targetAt = safeTargetDate(startMs, targetMs);
      targetMoment.hidden = !targetAt;
      if (targetAt) targetMoment.textContent = elapsed >= targetMs
        ? t('fasting.targetTimePassed', {date: localDateTimeLabel(targetAt, data.activeTimeZone)})
        : t('fasting.expectedTargetTime', {date: localDateTimeLabel(targetAt, data.activeTimeZone)});

      const encouragement = el('fastingEncouragement');
      const encouragementPolicy = resolveFastEncouragementPolicy(pendingStart, elapsed, targetMs);
      encouragement.hidden = encouragementPolicy.hidden;
      if (!encouragementPolicy.hidden) {
        const encouragementKeys = {early:'fasting.encourageEarly',middle:'fasting.encourageMiddle',near:'fasting.encourageNear',almost:'fasting.encourageAlmost',complete:'fasting.encourageComplete'};
        const encouragementKey = encouragementKeys[encouragementPolicy.stage];
        encouragement.textContent = encouragementPolicy.stage === 'complete'
          ? t(encouragementKey)
          : t(encouragementKey, {duration:friendlyDuration(encouragementPolicy.remainingMs)});
      }

      if (pendingStart) {
        progressDetail.textContent = t('fasting.scheduledCountdown', {duration:friendlyDuration(remainingToStart)});
        progressDetail.classList.remove('good');
      } else if (elapsed >= targetMs) {
        const beyond = elapsed - targetMs;
        progressDetail.textContent = t('fasting.targetReached', {duration: friendlyDuration(beyond)});
        progressDetail.classList.add('good');
      } else {
        const remaining = targetMs - elapsed;
        progressDetail.textContent = t('fasting.progress', {pct: formatNumber(Math.min(99.9, pct), pct < 10 ? 1 : 0, pct < 10 ? 1 : 0), duration: friendlyDuration(remaining)});
        progressDetail.classList.remove('good');
      }
    } else if (data.scheduledStart) {
      updateNonFastingPeriodTimer();
      const remaining = Math.max(0, new Date(data.scheduledStart.at).getTime() - Date.now());
      timer.textContent = exactDuration(remaining);
      friendlyTimer.textContent = friendlyDuration(remaining);
      statusText.textContent = t('fasting.scheduledFor', {date:localDateTimeLabel(data.scheduledStart.at,data.scheduledStart.timeZone)});
      toggleFast.textContent = t('fasting.cancelScheduled');
      toggleFast.classList.add('stop');
      startEarlierBtn.hidden = true;
      el('editActiveFastBtn').hidden = true;
      el('extendNonFastingBtn').hidden = !!recoveryMode || !resolvePostStartExtensionWindow(data.scheduledStart.createdAt, Date.now()).eligible;
      el('fastTimingBtn').hidden = true;
      fastProgressTrack.style.setProperty('--fast-progress-angle', '0deg');
      fastProgressTrack.classList.remove('reached');
      fastProgressTrack.setAttribute('aria-valuenow', '0');
      fastProgressTrack.setAttribute('aria-valuetext', t('fasting.zeroProgress'));
      progressDetail.textContent = t('fasting.scheduledCountdown', {duration:friendlyDuration(remaining)});
      progressDetail.classList.remove('good');
      el('fastingEncouragement').hidden = true;
      el('targetMoment').hidden = true;
      el('nextFastCard').hidden = true;
    } else {
      timer.textContent = '00:00:00';
      friendlyTimer.textContent = `0${t('unit.h')} 0${t('unit.m')}`;
      statusText.textContent = t('fasting.ready');
      toggleFast.textContent = t('fasting.start');
      toggleFast.classList.remove('stop');
      startEarlierBtn.hidden = false;
      el('editActiveFastBtn').hidden = true;
      el('extendNonFastingBtn').hidden = true;
      el('fastTimingBtn').hidden = false;
      fastProgressTrack.style.setProperty('--fast-progress-angle', '0deg');
      fastProgressTrack.classList.remove('reached');
      fastProgressTrack.setAttribute('aria-valuenow', '0');
      fastProgressTrack.setAttribute('aria-valuetext', t('fasting.zeroProgress'));
      progressDetail.textContent = t('fasting.zeroProgress');
      progressDetail.classList.remove('good');
      el('fastingEncouragement').hidden = true;
      el('fastingEncouragement').textContent = '';
      el('targetMoment').hidden = true;
      el('targetMoment').textContent = '';
      updateNonFastingPeriodTimer();
      updateNextFastCountdown();
    }

    updateScienceCard();
    updateToday();
  }

  function startFast() {
    data.scheduledStart = null;
    clearShorterGoalState();
    const createdAt = new Date().toISOString();
    data.activeStart = createdAt;
    data.activeGoalHours = data.goalHours;
    data.activeTimeZone = currentTimeZone();
    data.activeCreatedAt = createdAt;
    data.activeModifiedAt = null;
    data.activeStartNote = normalizeEventNote(el('startFastNote')?.value);
    if (!save()) { renderAll(); return; }
    if (el('startFastNote')) el('startFastNote').value = '';
    if (el('startNoteDetails')) el('startNoteDetails').open = false;
    renderAll();
  }

  function cancelDelayedFastStart() {
    if (!data.activeStart || Date.now() >= new Date(data.activeStart).getTime()) return false;
    const previous = {
      activeStart: data.activeStart,
      activeGoalHours: data.activeGoalHours,
      activeTimeZone: data.activeTimeZone,
      activeCreatedAt: data.activeCreatedAt,
      activeModifiedAt: data.activeModifiedAt,
      activeStartNote: data.activeStartNote,
      scheduledStart: data.scheduledStart
    };
    data.activeStart = null;
    data.activeGoalHours = null;
    data.activeTimeZone = null;
    data.activeCreatedAt = null;
    data.activeModifiedAt = null;
    data.activeStartNote = '';
    data.scheduledStart = null;
    if (!save()) { Object.assign(data, previous); renderAll(); return false; }
    clearShorterGoalState();
    renderAll();
    return true;
  }

  function clearStopUndo({ hide = true } = {}) {
    pendingStopUndo = null;
    if (stopUndoTimer) { clearTimeout(stopUndoTimer); stopUndoTimer = 0; }
    if (stopUndoCountdownTimer) { clearInterval(stopUndoCountdownTimer); stopUndoCountdownTimer = 0; }
    if (stopUndoMessageTimer) { clearTimeout(stopUndoMessageTimer); stopUndoMessageTimer = 0; }
    if (hide) el('stopUndoBar').hidden = true;
  }

  function updateStopUndoCountdown() {
    const badge = el('stopUndoCountdown');
    if (!badge || !pendingStopUndo) return;
    const seconds = Math.max(0, Math.ceil((pendingStopUndo.expiresAt - Date.now()) / 1000));
    badge.textContent = `${seconds}s`;
  }

  function showStopUndo(recordId, activeSnapshot) {
    clearStopUndo({hide:false});
    pendingStopUndo = { recordId, activeSnapshot, expiresAt: Date.now() + 10000 };
    el('stopUndoText').textContent = t('fasting.stoppedUndo');
    el('stopUndoBtn').hidden = false;
    el('stopUndoCountdown').hidden = false;
    el('stopUndoBar').hidden = false;
    updateStopUndoCountdown();
    stopUndoCountdownTimer = setInterval(updateStopUndoCountdown, 250);
    stopUndoTimer = setTimeout(() => clearStopUndo(), 10000);
  }

  let stopActivityPuzzle = null;
  let stopActivityCopyStatusTimer = null;

  function clearShorterGoalState() {
    try { localStorage.removeItem('fastingTracker.shorterGoal'); } catch {}
  }

  function updateStopActivityAvailability() {
    const safetyStop = normalizeStopReason(el('stopReasonSelect')?.value) === 'health-safety';
    const activity = el('stopActivity');
    if (activity) activity.hidden = safetyStop;
    if (safetyStop) {
      const content = el('stopActivityContent');
      if (content) content.hidden = true;
    }
  }

  function resetStopActivity() {
    stopActivityPuzzle = null;
    const content = el('stopActivityContent');
    if (content) content.hidden = true;
    const answer = el('stopActivityAnswer');
    if (answer) { answer.hidden = true; answer.textContent = ''; }
    const answerButton = el('stopActivityAnswerBtn');
    if (answerButton) answerButton.hidden = true;
    const nextButton = el('stopActivityNextBtn');
    if (nextButton) nextButton.hidden = true;
    const copyButton = el('stopActivityCopyBtn');
    if (copyButton) copyButton.hidden = true;
    const copyStatus = el('stopActivityCopyStatus');
    if (copyStatus) copyStatus.textContent = '';
    const prompt = el('stopActivityText');
    if (prompt) prompt.textContent = '';
    updateStopActivityAvailability();
  }

  function showStopActivity(kind) {
    if (normalizeStopReason(el('stopReasonSelect')?.value) === 'health-safety') return;
    const content = el('stopActivityContent');
    const prompt = el('stopActivityText');
    const answer = el('stopActivityAnswer');
    const answerButton = el('stopActivityAnswerBtn');
    const nextButton = el('stopActivityNextBtn');
    const copyButton = el('stopActivityCopyBtn');
    const copyStatus = el('stopActivityCopyStatus');
    if (!content || !prompt || !answer || !answerButton || !nextButton) return;
    content.hidden = false;
    answer.hidden = true;
    answerButton.hidden = true;
    nextButton.hidden = true;
    if (copyButton) copyButton.hidden = true;
    if (copyStatus) copyStatus.textContent = '';
    if (kind === 'puzzle') {
      if (!stopActivityPuzzle) stopActivityPuzzle = nextStopActivityPuzzle();
      prompt.textContent = stopRiddleText(stopActivityPuzzle, 'question');
      answer.textContent = stopRiddleText(stopActivityPuzzle, 'answer');
      answerButton.hidden = false;
      answerButton.textContent = t('fasting.stopActivityShowAnswer');
      nextButton.hidden = false;
      nextButton.textContent = t('fasting.stopActivityAnother');
      if (copyButton) copyButton.hidden = false;
      return;
    }
    prompt.textContent = kind === 'movement'
      ? t('fasting.stopActivityMovementText')
      : t('fasting.stopActivityRelaxText');
  }

  function showNextStopActivityPuzzle() {
    stopActivityPuzzle = nextStopActivityPuzzle();
    showStopActivity('puzzle');
  }

  async function copyStopActivityPuzzle() {
    if (!stopActivityPuzzle) return;
    const question = stopRiddleText(stopActivityPuzzle, 'question');
    const invitation = t('fasting.stopActivityCopyInvitation');
    const text = invitation + '\n\n' + question;
    const status = el('stopActivityCopyStatus');
    try {
      let copied = false;
      if (navigator.clipboard?.writeText && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch {}
      }
      if (!copied) {
        const field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        copied = document.execCommand('copy');
        field.remove();
      }
      if (!copied) throw new Error('Clipboard copy was not available');
      if (status) status.textContent = t('fasting.stopActivityCopied');
    } catch {
      if (status) status.textContent = t('fasting.stopActivityCopyFailed');
    }
  }

  function toggleStopActivityAnswer() {
    const answer = el('stopActivityAnswer');
    const button = el('stopActivityAnswerBtn');
    if (!answer || !button) return;
    answer.hidden = !answer.hidden;
    button.textContent = t(answer.hidden ? 'fasting.stopActivityShowAnswer' : 'fasting.stopActivityHideAnswer');
  }

  function closeStopFastModal() {
    // Do not expose the underlying Start/Stop control to the tail end of the
    // same touch sequence that dismissed this modal. Mobile Safari can
    // otherwise retarget a synthetic click after the overlay disappears.
    suppressFastToggleUntil = performance.now() + 350;
    hideModal('stopFastModal');
    resetStopActivity();
    el('stopFastModalTitle').textContent = t('fasting.stopModalTitle');
    el('keepFastingBtn').textContent = t('fasting.keepFasting');
    el('stopAndSaveBtn').textContent = t('fasting.stopAndSave');
  }

  function keepFastingAndReturnHome() {
    closeStopFastModal();
    activateScreen('fasting');
    requestAnimationFrame(() => { try { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); } catch { window.scrollTo(0, 0); } });
  }

  function stopFast() {
    const start = validDate(data.activeStart);
    if (!start) {
      data.activeStart = null;
      data.activeGoalHours = null;
      data.activeTimeZone = null;
      data.activeCreatedAt = null;
      data.activeModifiedAt = null;
      data.activeStartNote = '';
      if (!save()) { renderAll(); return; }
      renderAll();
      return;
    }
    const duration = Date.now() - start.getTime();
    if (duration <= 0) { alert(t('fasting.clockError')); return; }
    clearShorterGoalState();
    resetStopActivity();
    el('stopFastModalTitle').textContent = t('fasting.stopModalTitle');
    el('keepFastingBtn').textContent = t('fasting.keepFasting');
    el('stopAndSaveBtn').textContent = t('fasting.stopAndSave');
    const text = el('stopFastModalText');
    text.classList.toggle('warn', duration < 60000);
    text.textContent = duration < 60000
      ? t('fasting.stopModalShort')
      : t('fasting.stopModalText', {duration: friendlyDuration(duration)});
    const early = duration < goalMs(activeTargetHours());
    const reasonGroup = el('stopReasonGroup');
    if (reasonGroup) reasonGroup.hidden = !early;
    if (el('stopReasonSelect')) el('stopReasonSelect').value = 'personal';
    if (el('stopFastNote')) el('stopFastNote').value = '';
    updateStopActivityAvailability();
    showModal('stopFastModal', 'keepFastingBtn');
  }

  function confirmStopFast() {
    const start = validDate(data.activeStart);
    if (!start) { closeStopFastModal(); return; }
    const end = new Date();
    const duration = end - start;
    if (duration <= 0) { closeStopFastModal(); alert(t('fasting.clockError')); return; }
    const activeSnapshot = {
      activeStart: start.toISOString(),
      activeGoalHours: activeTargetHours(),
      previousGoalHours: data.goalHours,
      activeTimeZone: data.activeTimeZone || currentTimeZone(),
      activeCreatedAt: normalizeAuditTimestamp(data.activeCreatedAt),
      activeModifiedAt: normalizeAuditTimestamp(data.activeModifiedAt),
      activeStartNote: normalizeEventNote(data.activeStartNote)
    };
    const record = {
      id: makeId(),
      start: activeSnapshot.activeStart,
      end: end.toISOString(),
      goalHours: activeSnapshot.activeGoalHours,
      timeZone: activeSnapshot.activeTimeZone,
      createdAt: activeSnapshot.activeCreatedAt,
      modifiedAt: activeSnapshot.activeModifiedAt,
      stopReason: duration < goalMs(activeSnapshot.activeGoalHours) ? (normalizeStopReason(el('stopReasonSelect')?.value) || 'personal') : null,
      startNote: activeSnapshot.activeStartNote,
      endNote: normalizeEventNote(el('stopFastNote')?.value)
    };
    data.records.push(record);
    // The target used for the most recently completed fast becomes the default
    // for the next interval. Historical records still keep their own target.
    data.goalHours = activeSnapshot.activeGoalHours;
    data.activeStart = null;
    data.activeGoalHours = null;
    data.activeTimeZone = null;
    data.activeCreatedAt = null;
    data.activeModifiedAt = null;
    data.activeStartNote = '';
    if (!save()) {
      data.records = data.records.filter(r => r.id !== record.id);
      data.goalHours = activeSnapshot.previousGoalHours;
      data.activeStart = activeSnapshot.activeStart;
      data.activeGoalHours = activeSnapshot.activeGoalHours;
      data.activeTimeZone = activeSnapshot.activeTimeZone;
      data.activeCreatedAt = activeSnapshot.activeCreatedAt;
      data.activeModifiedAt = activeSnapshot.activeModifiedAt;
      data.activeStartNote = activeSnapshot.activeStartNote;
      closeStopFastModal();
      renderAll();
      return;
    }
    closeStopFastModal();
    renderAll();
    showStopUndo(record.id, activeSnapshot);
  }

  function undoStoppedFast() {
    const pending = pendingStopUndo;
    if (!pending || Date.now() > pending.expiresAt) { clearStopUndo(); return; }
    if (data.activeStart || !data.records.some(r => r.id === pending.recordId)) {
      clearStopUndo();
      alert(t('fasting.undoUnavailable'));
      return;
    }
    const removed = data.records.find(r => r.id === pending.recordId);
    data.records = data.records.filter(r => r.id !== pending.recordId);
    data.activeStart = pending.activeSnapshot.activeStart;
    data.activeGoalHours = pending.activeSnapshot.activeGoalHours;
    data.activeTimeZone = pending.activeSnapshot.activeTimeZone;
    data.activeCreatedAt = pending.activeSnapshot.activeCreatedAt;
    data.activeModifiedAt = pending.activeSnapshot.activeModifiedAt;
    data.activeStartNote = pending.activeSnapshot.activeStartNote;
    // Keep the last selected target as the next default even after Undo.
    data.goalHours = pending.activeSnapshot.activeGoalHours;
    if (!save()) {
      data.records.push(removed);
      data.activeStart = null;
      data.activeGoalHours = null;
      data.activeTimeZone = null;
      data.activeCreatedAt = null;
      data.activeModifiedAt = null;
      data.activeStartNote = '';
      renderAll();
      return;
    }
    clearStopUndo({hide:false});
    renderAll();
    el('stopUndoText').textContent = t('fasting.undoRestored');
    el('stopUndoBtn').hidden = true;
    el('stopUndoCountdown').hidden = true;
    el('stopUndoBar').hidden = false;
    stopUndoMessageTimer = setTimeout(() => { el('stopUndoBar').hidden = true; stopUndoMessageTimer = 0; }, 2200);
  }

  bindResponsiveAction(toggleFast, () => {
    if (performance.now() < suppressFastToggleUntil) return;
    if (fastActionLocked || recoveryMode) return;
    fastActionLocked = true;
    toggleFast.disabled = true;
    try {
      if (data.activeStart && Date.now() < new Date(data.activeStart).getTime()) cancelDelayedFastStart();
      else if (data.activeStart) stopFast();
      else if (data.scheduledStart) { data.scheduledStart = null; if (!save()) { renderAll(); return; } renderAll(); }
      else { clearStopUndo(); startFast(); }
    } finally {
      setTimeout(() => {
        fastActionLocked = false;
        toggleFast.disabled = !!recoveryMode;
      }, 300);
    }
  });

  function sortedRecordsDesc() {
    if (!sortedRecordsDescCache) sortedRecordsDescCache = [...data.records].sort((a,b)=>String(b.end).localeCompare(String(a.end)));
    return sortedRecordsDescCache;
  }

  function sortedRecordsAsc() {
    if (!sortedRecordsAscCache) sortedRecordsAscCache = [...data.records].sort((a,b)=>String(a.end).localeCompare(String(b.end)));
    return sortedRecordsAscCache;
  }

  function currentStreak() {
    if (currentStreakCache != null) return currentStreakCache;
    const sorted = sortedRecordsDesc();
    let streak = 0;
    for (const r of sorted) {
      if (recordMetGoal(r)) { streak++; continue; }
      if (isExcusedStop(r)) continue;
      break;
    }
    currentStreakCache = streak;
    return streak;
  }

  function updateToday() {
    const now = new Date();
    el('todayTotal').textContent = friendlyDuration(fastingMsForDay(now));
    const s = currentStreak();
    el('streakValue').textContent = t(pluralKey('fasting.fastCount', s), {n:s});
  }

  function clearUndoToast() {
    if (undoToastTimer) clearTimeout(undoToastTimer);
    undoToastTimer = 0; undoToastAction = null;
    const toast=el('undoToast'); if(toast) toast.hidden=true;
  }

  function showUndoToast(message, action) {
    clearUndoToast();
    const toast=el('undoToast'), text=el('undoToastText'); if(!toast||!text)return;
    text.textContent=message; undoToastAction=typeof action==='function'?action:null; toast.hidden=false;
    undoToastTimer=setTimeout(clearUndoToast,UNDO_WINDOW_MS);
  }

  function successfulFastCount() {
    return data.records.filter(recordMetGoal).length;
  }

  function distinctWeightLoggingDays() {
    return new Set(data.weights.map(weightCalendarDay).filter(Boolean)).size;
  }

  function gamificationXP() {
    return successfulFastCount() * 10 + distinctWeightLoggingDays() * 2;
  }

  function levelForXP(xp) {
    if (xp >= 350) return { number: 4, nameKey: 'game.level4', min: 350, next: null };
    if (xp >= 150) return { number: 3, nameKey: 'game.level3', min: 150, next: 350 };
    if (xp >= 50) return { number: 2, nameKey: 'game.level2', min: 50, next: 150 };
    return { number: 1, nameKey: 'game.level1', min: 0, next: 50 };
  }

  function weeklyTargetSuccessRate() {
    const currentWeek = weekKey(new Date(), currentTimeZone());
    let total=0, reached=0;
    // Only the current week matters. Scan newest-first and stop once records are
    // clearly older than the week rather than converting a lifetime of dates.
    const sorted=sortedRecordsDesc();
    for(const r of sorted){
      const day=dayKeyFast(r.end,r.timeZone||currentTimeZone());
      const wk=weekKeyFromDayString(day);
      if(wk===currentWeek){ total++; if(recordMetGoal(r)) reached++; continue; }
      // Records are newest-first. Once we are older than the current week,
      // no later record in this loop can belong to the current week.
      if(wk && wk<currentWeek) break;
    }
    return total ? Math.round((reached/total)*100) : null;
  }

