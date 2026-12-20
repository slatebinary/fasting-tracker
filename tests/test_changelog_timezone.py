"""Verify changelog publication dates use the viewer local timezone."""
from pathlib import Path
import os
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SOURCE = (ROOT / "changelog.html").read_text(encoding="utf-8")
match = re.search(r"function formatReleaseDate\(timestamp, language\) \{[\s\S]*?\n\}", SOURCE)
assert match, "changelog local-date formatter is missing"
FUNCTION = match.group(0)

def run_in_zone(zone, assertions):
    script = FUNCTION + "\n" + assertions
    env = dict(os.environ)
    env["TZ"] = zone
    result = subprocess.run(["node", "-e", script], cwd=ROOT, env=env, text=True, capture_output=True)
    assert result.returncode == 0, f"{zone}: {result.stdout}{result.stderr}"

run_in_zone("Europe/Sofia", r"""
const assert = require('node:assert/strict');
assert.equal(formatReleaseDate('2026-12-08T00:30:00Z', 'en'), '8 December 2026');
assert.equal(formatReleaseDate('2026-03-28T22:30:00Z', 'en'), '29 March 2026');
assert.equal(formatReleaseDate('2026-03-29T22:30:00Z', 'en'), '30 March 2026');
assert.equal(formatReleaseDate('2026-10-24T21:30:00Z', 'en'), '25 October 2026');
assert.equal(formatReleaseDate('2026-10-25T22:30:00Z', 'en'), '26 October 2026');
assert.equal(formatReleaseDate('invalid', 'en'), null);
assert.match(formatReleaseDate('2026-12-08T00:30:00Z', 'bg'), /декември/);
assert.match(formatReleaseDate('2026-12-08T00:30:00Z', 'es'), /diciembre/);
assert.match(formatReleaseDate('2026-12-08T00:30:00Z', 'fr'), /décembre/);
""")
run_in_zone("America/Los_Angeles", r"""
const assert = require('node:assert/strict');
assert.equal(formatReleaseDate('2026-12-08T00:30:00Z', 'en'), '7 December 2026');
assert.equal(formatReleaseDate('2026-12-08T11:30:00Z', 'en'), '8 December 2026');
""")
run_in_zone("Pacific/Kiritimati", r"""
const assert = require('node:assert/strict');
assert.equal(formatReleaseDate('2026-12-08T00:30:00Z', 'en'), '8 December 2026');
assert.equal(formatReleaseDate('2026-12-08T11:30:00Z', 'en'), '9 December 2026');
""")
print("PASS: changelog publication dates follow local timezone, midnight and DST boundaries.")
