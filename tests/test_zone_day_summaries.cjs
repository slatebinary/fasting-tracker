const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = 'const MIN_QUALIFYING_FAST_MS = 8 * 60 * 60 * 1000;\n' + fs.readFileSync('src/app/js/43zzzb-qualifying-fast-policy.js', 'utf8') + '\n' + fs.readFileSync('src/app/js/43b-zone-day-summaries.js', 'utf8');
const context = {}; vm.createContext(context); vm.runInContext(source + '\nthis.build = buildCurrentZoneDaySummaries;', context);
const H = 3600000;
const split = (ms, zone) => zone + ':' + (ms < 86400000 ? 'day-1' : 'day-2');
const next = (ms) => ms < 86400000 ? 86400000 : 172800000;
const intervals = [
  {start: 43200000, end: 129600000},
  {start: 90000000, end: 100000000},
  {start: 200000000, end: 210000000},
  {start: 210000000, end: 238800000, active:true}
];
const result = context.build(intervals, 'Test/Zone', -Infinity, 150000000, split, next);
assert.deepEqual(JSON.parse(JSON.stringify(Array.from(result.entries()).map(([k,v])=>[k,v.totalFastMs,v.fastCount]))),
  [['Test/Zone:day-1',43200000,1],['Test/Zone:day-2',43200000,1]]);
const bounded = context.build([{start:0,end:8*H}], 'UTC', 20, 8*H-20, ()=> 'day', ()=>8*H);
assert.equal(bounded.get('day').totalFastMs,8*H-40);
assert.equal(bounded.get('day').fastCount,1);
const shortOnly = context.build([{start:0,end:3*H}], 'UTC', 0, 3*H, ()=> 'short', ()=>3*H);
assert.equal(shortOnly.size,1,'completed intervals under eight hours remain represented in calendar data');
assert.equal(shortOnly.get('short').totalFastMs,0,'short intervals do not contribute to qualifying calendar totals');
assert.equal(shortOnly.get('short').nonQualifyingFastMs,3*H,'short intervals retain their actual elapsed duration separately');
assert.equal(shortOnly.get('short').nonQualifyingFastCount,1);
const activeShort = context.build([{start:0,end:3*H,active:true}], 'UTC', 0, 3*H, ()=> 'active', ()=>3*H);
assert.equal(activeShort.get('active').totalFastMs,3*H,'an ongoing fast remains visible before it reaches the threshold');
assert.equal(context.build(null,'UTC',0,1,()=> 'x',()=>1).size,0);
assert.equal(context.build([{start:0,end:1}], '', 0, 1,()=> 'x',()=>1).size,0);
assert.equal(context.build([{start:2,end:1}], 'UTC', 0, 3,()=> 'x',()=>3).size,0);
const knownKeys=[];
const keyReuse=context.build([{start:100,end:8*H+100}],'UTC',0,8*H+100,
  ms=>ms<200?'2026-01-01':'2026-01-02',
  (ms,zone,knownKey)=>{knownKeys.push(knownKey);return ms<200?200:8*H+100;}
);
assert.deepEqual(knownKeys,['2026-01-01','2026-01-02'],'the precomputed day key is reused by the next-day boundary calculation');
assert.equal(keyReuse.get('2026-01-01').totalFastMs,100);
assert.equal(keyReuse.get('2026-01-02').totalFastMs,8*H-100);
console.log('PASS: time-zone day-summary aggregation, eight-hour qualification and day-key reuse');
