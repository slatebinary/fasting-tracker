'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('src/app/js/43zx-fast-edit-audit-policy.js', 'utf8');
const context = {};
vm.runInNewContext(source + '\nthis.policy = substantialFastEditPolicy;', context, {filename:'43zx-fast-edit-audit-policy.js'});
const policy = context.policy;
const base = Object.freeze({
  oldStartMs: Date.UTC(2026, 11, 1, 10),
  oldEndMs: Date.UTC(2026, 11, 2, 10),
  newStartMs: Date.UTC(2026, 11, 1, 10),
  newEndMs: Date.UTC(2026, 11, 2, 10),
  oldGoalHours: 16,
  newGoalHours: 16,
  oldStartDay: '2026-12-01',
  newStartDay: '2026-12-01',
  oldEndDay: '2026-12-02',
  newEndDay: '2026-12-02',
  oldMetGoal: true,
  newMetGoal: true
});
assert.equal(policy(base), false, 'unchanged record is not a substantial edit');
assert.equal(policy({...base,newStartMs:base.newStartMs+30*60*1000}), true, 'exact 30-minute start shift is substantial');
assert.equal(policy({...base,newStartMs:base.newStartMs+29*60*1000+59000}), false, 'start shift below 30 minutes is not substantial');
assert.equal(policy({...base,newEndMs:base.newEndMs+30*60*1000}), true, 'exact 30-minute end shift is substantial');
assert.equal(policy({...base,newStartMs:base.newStartMs+20*60*1000,newEndMs:base.newEndMs-20*60*1000}), true, 'duration shift is detected even when each endpoint moves less than 30 minutes');
assert.equal(policy({...base,newGoalHours:16.999}), false, 'goal change below one hour is not substantial');
assert.equal(policy({...base,newGoalHours:17}), true, 'goal change of exactly one hour is substantial');
assert.equal(policy({...base,newStartMs:base.newStartMs+60*1000,newStartDay:'2026-12-02'}), true, 'local start-day change is substantial even below the time threshold');
assert.equal(policy({...base,newEndMs:base.newEndMs+60*1000,newEndDay:'2026-12-03'}), true, 'local end-day change is substantial even below the time threshold');
assert.equal(policy({...base,newMetGoal:false}), true, 'target-result transition is substantial');
assert.equal(policy({...base,oldStartMs:NaN}), true, 'invalid timestamps fail safely as substantial');
assert.equal(policy({...base,oldStartMs:null}), true, 'null timestamps fail safely as substantial');
assert.equal(policy({...base,newEndMs:Infinity}), true, 'non-finite timestamps fail safely as substantial');
assert.equal(policy({...base,newGoalHours:NaN}), true, 'invalid goal values fail safely as substantial');
assert.equal(policy({...base,newGoalHours:null}), true, 'null goal values fail safely as substantial');
assert.equal(policy({}), true, 'missing inputs fail safely as substantial');
assert.deepEqual({...base}, {
  oldStartMs:Date.UTC(2026,11,1,10),oldEndMs:Date.UTC(2026,11,2,10),
  newStartMs:Date.UTC(2026,11,1,10),newEndMs:Date.UTC(2026,11,2,10),
  oldGoalHours:16,newGoalHours:16,oldStartDay:'2026-12-01',newStartDay:'2026-12-01',
  oldEndDay:'2026-12-02',newEndDay:'2026-12-02',oldMetGoal:true,newMetGoal:true
}, 'policy does not mutate its input');
console.log('PASS: substantial Fast Edit audit policy thresholds, calendar transitions and malformed inputs');
