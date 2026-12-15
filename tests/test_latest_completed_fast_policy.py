#!/usr/bin/env python3
"""Deterministic tests for latest completed-fast selection."""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / "src/app/js/43zzzb-qualifying-fast-policy.js").read_text(encoding="utf-8") + "\\n" + (ROOT / "src/app/js/43zzza-latest-completed-fast-policy.js").read_text(encoding="utf-8")
script = source + r'''
const first = {id:'first', end:'2026-01-01T10:00:00Z'};
const later = {id:'later', start:'2026-01-02T00:00:00Z', end:'2026-01-02T10:00:00Z'};\nconst short = {id:'short', start:'2026-01-03T00:00:00Z', end:'2026-01-03T03:00:00Z'};
const tied = {id:'tied', end:'2026-01-02T10:00:00Z'};
const invalid = {id:'invalid', end:'not-a-date'};
const records = [first, invalid, later];
const before = JSON.stringify(records);
const checks = [
  selectLatestCompletedFastPolicy(records) === later,
  selectLatestCompletedFastPolicy([later,first]) === later,\n  selectLatestCompletedFastPolicy([later,short]) === later, 'a newer three-hour interval must not replace the latest qualifying fast',
  selectLatestCompletedFastPolicy([later,tied]) === later,
  selectLatestCompletedFastPolicy([invalid,first]) === first,
  selectLatestCompletedFastPolicy([invalid]) === null,\n  selectLatestCompletedFastPolicy([short]) === null,
  selectLatestCompletedFastPolicy([]) === null,
  selectLatestCompletedFastPolicy(null) === null,
  JSON.stringify(records) === before
];
if (checks.some(value => !value)) process.exit(1);
'''
subprocess.run(["node", "-e", script], check=True)
print("PASS: latest completed-fast selection policy")
