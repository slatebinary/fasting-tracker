'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const context = {};
vm.createContext(context);
const source = fs.readFileSync('src/app/js/43zk-highest-target-streak-policy.js', 'utf8') +
  '\nthis.highestTargetStreak = highestTargetStreak;';
vm.runInContext(source, context);
const highest = context.highestTargetStreak;
const goal = record => record.met === true;
const excused = record => record.excused === true;

assert.equal(
  highest([{met:true},{met:true},{excused:true},{met:true},{met:false},{met:true},{met:true},{met:true},{met:false},{met:true}], goal, excused),
  3,
  'excused stops are neutral and missed targets reset the historical streak'
);
assert.equal(highest([], goal, excused), 0, 'an empty history has no achieved streak');
assert.equal(highest([{met:true}], goal, excused), 1, 'a single successful fast is a streak of one');
assert.equal(highest([{met:true,excused:true},{met:true}], goal, excused), 2, 'a fast that reached its target still counts when its stop reason is excused');
assert.equal(highest([{met:true},{met:false,excused:true},{met:true}], goal, excused), 2, 'a missed but excused fast neither breaks nor extends a streak');
assert.equal(highest([{met:true}, null, 7, 'bad', {met:true}], goal, excused), 2, 'malformed non-record entries are ignored');
assert.equal(highest(null, goal, excused), 0, 'non-array history is treated as empty');
assert.equal(highest([{met:true},{met:false},{met:true}], goal, excused), 1, 'a non-excused missed target resets the streak');
console.log('PASS: highest target streak policy preserves chronological and excused-stop rules');
