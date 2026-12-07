#!/usr/bin/env python3
"""Deterministic tests for nearest non-empty Weight chart bucket selection."""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / "src/app/js/43w-weight-chart-layout-policy.js").read_text(encoding="utf-8")
script = source + r"""
const buckets = [
  {key:'a',count:1},
  {key:'empty-1',count:0},
  {key:'empty-2',count:0},
  {key:'d',count:1},
  {key:'empty-3',count:0},
  {key:'f',count:2}
];
const before = JSON.stringify(buckets);
const checks = [
  weightChartNearestNonemptyBucketIndexPolicy(buckets,0) === 0,
  weightChartNearestNonemptyBucketIndexPolicy(buckets,1) === 0,
  weightChartNearestNonemptyBucketIndexPolicy(buckets,2) === 3,
  weightChartNearestNonemptyBucketIndexPolicy(buckets,4) === 3,
  weightChartNearestNonemptyBucketIndexPolicy(buckets,5) === 5,
  weightChartNearestNonemptyBucketIndexPolicy(buckets,-10) === 0,
  weightChartNearestNonemptyBucketIndexPolicy(buckets,99) === 5,
  weightChartNearestNonemptyBucketIndexPolicy([{count:0},{count:0}],0) === -1,
  weightChartNearestNonemptyBucketIndexPolicy([],0) === -1,
  weightChartNearestNonemptyBucketIndexPolicy(null,0) === -1,
  weightChartNearestNonemptyBucketIndexPolicy(buckets,2.4) === 3,
  weightChartNearestNonemptyBucketIndexPolicy(buckets,1.5) === 3,
  weightChartNearestNonemptyBucketIndexPolicy([{count:1},{count:0},{count:1}],1) === 0,
  JSON.stringify(buckets) === before
];
if (checks.some(value => !value)) process.exit(1);
"""
subprocess.run(["node", "-e", script], check=True)
print("PASS: nearest non-empty Weight chart bucket policy")
