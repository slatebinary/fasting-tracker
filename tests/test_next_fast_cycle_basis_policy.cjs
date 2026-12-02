'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('src/app/js/43zp-next-fast-cycle-basis-policy.js','utf8');
const context={};
vm.createContext(context);
vm.runInContext(source+'\nthis.resolve=resolveNextFastCycleBasisMinutes;',context);
const resolve=context.resolve;
const cases=[
  [0,0,1440], [1,0,1440], [59999,0,1440], [60000,1,1439],
  [3600000,60,1380], [86340000,1439,1], [86400000,1439,1], [90000000,1439,1],
  [-60000,0,1440], [Number.NaN,Number.NaN,Number.NaN],
  [Number.POSITIVE_INFINITY,1439,1], [Number.NEGATIVE_INFINITY,0,1440]
];
for(const [durationMs,fastMinutes,nonFastMinutes] of cases){
  const result=resolve(durationMs);
  assert.equal(result.fastMinutes,fastMinutes,`fast minutes for ${durationMs}`);
  assert.equal(result.nonFastMinutes,nonFastMinutes,`non-fast minutes for ${durationMs}`);
  if(Number.isFinite(fastMinutes)) assert.equal(result.fastMinutes+result.nonFastMinutes,1440);
}
console.log('PASS: next-fast-cycle basis minute policy');
