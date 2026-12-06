'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('src/app/js/43zw-weight-history-filter-policy.js', 'utf8');
const context = {};
vm.runInNewContext(source + '\nthis.api = { weightHistoryRecordPassesFilter };', context, {filename:'43zw-weight-history-filter-policy.js'});
const passes = context.api.weightHistoryRecordPassesFilter;

const records = Object.freeze([
  Object.freeze({id:'before',dayKey:'2026-11-17'}),
  Object.freeze({id:'start',dayKey:'2026-11-18'}),
  Object.freeze({id:'middle',dayKey:'2026-11-18'}),
  Object.freeze({id:'end',dayKey:'2026-11-19'}),
  Object.freeze({id:'after',dayKey:'2026-11-20'})
]);
const spec = Object.freeze({from:'2026-11-18',to:'2026-11-19'});
assert.deepEqual(records.filter(r=>passes(r,spec)).map(r=>r.id), ['start','middle','end']);
assert.equal(passes(records[0],{from:'2026-11-17'}),true);
assert.equal(passes(records[0],{from:'2026-11-18'}),false);
assert.equal(passes(records[4],{to:'2026-11-20'}),true);
assert.equal(passes(records[4],{to:'2026-11-19'}),false);
assert.equal(passes(records[2],{}),true);
assert.equal(passes(records[2]),true);
assert.equal(passes(records[2],{from:'2026-11-19',to:'2026-11-18'}),false);
assert.equal(passes(null,spec),false);
assert.equal(passes({dayKey:undefined},{from:'2026-11-18'}),true);
assert.equal(passes({dayKey:'malformed'},{to:'2026-11-19'}),false);
assert.deepEqual(records.map(r=>r.id), ['before','start','middle','end','after']);
assert.deepEqual(spec,{from:'2026-11-18',to:'2026-11-19'});
console.log('PASS: isolated inclusive Weight History date filtering and legacy comparison semantics');
