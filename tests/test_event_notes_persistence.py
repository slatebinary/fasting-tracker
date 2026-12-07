#!/usr/bin/env python3
"""Regression checks for event-note UI, lifecycle persistence, history and exports."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
source = ROOT / "src" / "app"
template = (source / "index.template.html").read_text(encoding="utf-8")
bootstrap = (source / "js" / "00-bootstrap-and-preferences.js").read_text(encoding="utf-8")
validation = (source / "js" / "14-data-validation.js").read_text(encoding="utf-8")
start_workflows = (source / "js" / "15-backdated-fast-workflows.js").read_text(encoding="utf-8")
fast_workflows = (source / "js" / "20-time-fast-history.js").read_text(encoding="utf-8")
fast_history = (source / "js" / "21-fast-history-management.js").read_text(encoding="utf-8")
entry_workflows = (source / "js" / "41-record-entry-workflows.js").read_text(encoding="utf-8")
weight_history = (source / "js" / "42-weight-history-management.js").read_text(encoding="utf-8")
backup_export = (source / "js" / "40-backup-export.js").read_text(encoding="utf-8")
merge_policy = (source / "js" / "43s-import-merge-policy.js").read_text(encoding="utf-8")
signature_policy = (source / "js" / "43zi-backup-dataset-signature-policy.js").read_text(encoding="utf-8")
note_policy = (source / "js" / "43zzz-event-note-policy.js").read_text(encoding="utf-8")

assert "for (const character of Array.from(cleaned))" in note_policy
assert "result.length + character.length > 500" in note_policy
assert "function eventNotePreview(value, limit = 80)" in note_policy
assert "function appendEventNote" in bootstrap

for field in ("backdateStartNote", "editActiveFastStartNote", "entryStartNote", "entryEndNote", "weightNote", "stopFastNote"):
    assert f'id="{field}"' in template, f"Missing note input {field}"
    assert f'id="{field}" maxlength="500"' in template, f"{field} must enforce the 500-character limit"
assert 'id="startFastNote"' not in template, "Starting a fast must not require a pre-start note"
assert 'id="activeStartNoteDisplay"' in template
assert 'id="editActiveFastStartNote" maxlength="500" rows="3" aria-label="Start note (optional)" data-i18n-aria="fasting.editFastStartNote"' in template

assert "note: normalizeEventNote(w.note)" in bootstrap
assert "startNote: normalizeEventNote(entry.startNote)" in bootstrap
assert "endNote: normalizeEventNote(entry.endNote)" in bootstrap
assert "startNote: normalizeEventNote(r.startNote)" in validation
assert "endNote: normalizeEventNote(r.endNote)" in validation
assert "activeStartNote: activeValid ? normalizeEventNote(parsed.activeStartNote) : ''" in validation
assert "note:normalizeEventNote(parsed.scheduledStart.note)" in validation

assert "data.activeStartNote = normalizeEventNote(scheduled.note)" in fast_workflows
assert "activeStartNote: normalizeEventNote(data.activeStartNote)" in fast_workflows
assert "startNote: activeSnapshot.activeStartNote" in fast_workflows
assert "endNote: normalizeEventNote(el('stopFastNote')?.value)" in fast_workflows
assert "data.activeStartNote = pending.activeSnapshot.activeStartNote" in fast_workflows
assert "data.activeStartNote = normalizeEventNote(el('backdateStartNote').value)" in start_workflows
assert "el('editActiveFastStartNote').value=normalizeEventNote(data.activeStartNote)" in start_workflows
assert "startNote=normalizeEventNote(el('editActiveFastStartNote').value)" in start_workflows
assert "const noteChanged=nextNote!==normalizeEventNote(data.activeStartNote)" in start_workflows

assert "normalizeEventNote(el('weightNote').value)" in entry_workflows
assert "normalizeEventNote(el('entryStartNote').value)" in entry_workflows
assert "normalizeEventNote(el('entryEndNote').value)" in entry_workflows
assert "normalizeEventNote(a.startNote) === normalizeEventNote(b.startNote)" in entry_workflows
assert "startNote: normalizeEventNote(record.startNote)" in entry_workflows
assert "endNote: normalizeEventNote(record.endNote)" in entry_workflows

assert "appendEventNote(left,r.startNote,t('notes.start'))" in fast_history
assert "appendEventNote(left,r.endNote,t('notes.finish'))" in fast_history
assert "startNote: normalizeEventNote(record.startNote)" in fast_history
assert "endNote: normalizeEventNote(record.endNote)" in fast_history
assert "targets.map(deleted=>({id:deleted.id" in fast_history
assert "startNote:normalizeEventNote(deleted.startNote),endNote:normalizeEventNote(deleted.endNote)" in fast_history
assert "targets.map(deleted=>({id:deleted.id" in fast_history
assert "startNote:normalizeEventNote(deleted.startNote),endNote:normalizeEventNote(deleted.endNote)" in fast_history
assert "appendEventNote(left,w.note,t('notes.weightLabel'))" in weight_history

assert "'start_note','end_note'" in fast_history
assert "normalizeEventNote(r.startNote),normalizeEventNote(r.endNote)" in fast_history
assert "'weight_kg','note','time_zone'" in fast_history
assert "normalizeEventNote(w.note)" in fast_history

assert "startNote:normalizeEventNote(source.activeStartNote)" in backup_export
assert "normalizeEventNote(r.startNote)" in backup_export
assert "normalizeEventNote(r.endNote)" in backup_export
assert "normalizeEventNote(w.note)" in backup_export
assert "scheduledFast:source.scheduledStart" in backup_export
assert "function csvCell(value)" in backup_export
assert "const numericNegative=" in backup_export
assert "[=+@]" in backup_export
assert "'start_note','end_note'" in backup_export
assert "'weight_kg','note'" in backup_export

assert "activeStartNote:sourceData.activeStartNote || ''" in signature_policy
assert "scheduledStart:sourceData.scheduledStart || null" in signature_policy
assert "result.activeStartNote = imported.activeStartNote || ''" in merge_policy
assert "result.scheduledStart = imported.scheduledStart" in merge_policy

for language in ("en", "bg", "es"):
    strings = json.loads((ROOT / "i18n" / f"{language}.json").read_text(encoding="utf-8"))
    for key in ("notes.startFast", "notes.finishFast", "notes.weight", "notes.weightLabel", "notes.start", "notes.finish", "notes.limitHelp"):
        assert key in strings and strings[key].strip(), f"{language} translation missing {key}"

print("PASS: event notes are bounded, editable, visible, accessible and preserved across lifecycle, history and backup/export paths")
