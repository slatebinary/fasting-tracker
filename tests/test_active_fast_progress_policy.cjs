'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('src/app/js/43zq-active-fast-progress-policy.js','utf8');
const context={};
vm.createContext(context);
vm.runInContext(source+'\nthis.resolve=resolveActiveFastProgress;',context);
const resolve=context.resolve;
const cases=[
  {name:'scheduled start',start:1000,now:0,target:3600000,expected:{pendingStart:true,remainingToStart:1000,elapsedMs:0,progressPercent:0,visualPercent:0}},
  {name:'exact start',start:1000,now:1000,target:3600000,expected:{pendingStart:false,remainingToStart:0,elapsedMs:0,progressPercent:0,visualPercent:0}},
  {name:'half target',start:0,now:3600000,target:7200000,expected:{pendingStart:false,remainingToStart:0,elapsedMs:3600000,progressPercent:50,visualPercent:50}},
  {name:'exact target',start:0,now:7200000,target:7200000,expected:{pendingStart:false,remainingToStart:0,elapsedMs:7200000,progressPercent:100,visualPercent:100}},
  {name:'past target',start:0,now:9000000,target:7200000,expected:{pendingStart:false,remainingToStart:0,elapsedMs:9000000,progressPercent:125,visualPercent:100}},
  {name:'zero target',start:0,now:3600000,target:0,expected:{pendingStart:false,remainingToStart:0,elapsedMs:3600000,progressPercent:0,visualPercent:0}},
  {name:'negative target',start:0,now:3600000,target:-1,expected:{pendingStart:false,remainingToStart:0,elapsedMs:3600000,progressPercent:0,visualPercent:0}}
];
for(const item of cases){
  const actual=resolve(item.start,item.now,item.target);
  assert.deepEqual({...actual},item.expected,item.name);
}
const malformed=resolve(Number.NaN,0,1000);
assert.equal(malformed.pendingStart,false);
assert.ok(Number.isNaN(malformed.remainingToStart));
assert.ok(Number.isNaN(malformed.elapsedMs));
assert.ok(Number.isNaN(malformed.progressPercent));
assert.ok(Number.isNaN(malformed.visualPercent));
console.log('PASS: active-fast progress policy');
