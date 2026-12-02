'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('src/app/js/43zo-fasting-science-stage-policy.js','utf8');
const context={};
vm.createContext(context);
vm.runInContext(source+'\nthis.resolve=resolveFastingScienceStageIndex;',context);
const resolve=context.resolve;
const cases=[
  [0,0], [7.999,0], [8,1], [11.999,1],
  [12,2], [23.999,2], [24,3], [35.999,3],
  [36,4], [47.999,4], [48,5], [72,5],
  [-1,0], [Number.NaN,5], [Number.POSITIVE_INFINITY,5]
];
for(const [hours,expected] of cases){
  assert.equal(resolve(hours),expected,`elapsed hours ${hours} resolve to stage ${expected}`);
}
console.log('PASS: fasting science-stage threshold policy');
