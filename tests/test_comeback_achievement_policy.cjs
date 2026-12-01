'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const context = {};
vm.createContext(context);
vm.runInContext(
  fs.readFileSync('src/app/js/43zl-comeback-achievement-policy.js', 'utf8') +
    '\nthis.comebackAchievementUnlocked = comebackAchievementUnlocked;',
  context
);
const unlocked = context.comebackAchievementUnlocked;
const goal = record => record.met === true;
const excused = record => record.excused === true;

assert.equal(unlocked([], goal, excused), false, 'empty history cannot unlock a comeback');
assert.equal(unlocked([{met:false}], goal, excused), false, 'a missed target alone is not a comeback');
assert.equal(unlocked([{met:true}], goal, excused), false, 'a successful fast alone is not a comeback');
assert.equal(unlocked([{met:false},{met:true}], goal, excused), true, 'a reached target after a missed target unlocks the achievement');
assert.equal(unlocked([{met:true},{met:false},{met:true}], goal, excused), true, 'the policy detects a later recovery after any earlier success');
assert.equal(unlocked([{met:false},{met:false},{met:true}], goal, excused), true, 'multiple missed targets may precede the recovery');
assert.equal(unlocked([{met:false},{met:false,excused:true},{met:true}], goal, excused), true, 'excused missed stops are excluded from the comparison');
assert.equal(unlocked([{met:false},{met:true,excused:true},{met:true}], goal, excused), true, 'excused successful stops are also excluded, matching the existing rule');
assert.equal(unlocked([{met:false},{met:true},{met:false,excused:true}], goal, excused), true, 'an excused stop after a recovery does not undo the achievement');
assert.equal(unlocked([{met:false,excused:true},{met:true}], goal, excused), false, 'an excused miss cannot itself establish the prior failure');
assert.equal(unlocked([{met:true},{met:true}], goal, excused), false, 'successes without a preceding miss do not unlock the achievement');
assert.equal(unlocked([{met:false},null,7,'bad',{met:true}], goal, excused), true, 'malformed non-record entries are ignored');
assert.equal(unlocked(null, goal, excused), false, 'non-array history is treated as empty');
const history=[{met:false},{met:true,excused:true},{met:true}];
const before=JSON.stringify(history);
assert.equal(unlocked(history, goal, excused), true);
assert.equal(JSON.stringify(history), before, 'the policy must not mutate historical records');
console.log('PASS: comeback achievement policy preserves chronological and excused-stop rules');
