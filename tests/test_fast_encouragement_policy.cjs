'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('src/app/js/43zr-fast-encouragement-policy.js','utf8');
const context={};
vm.createContext(context);
vm.runInContext(source+'\nthis.resolve=resolveFastEncouragementPolicy;',context);
const resolve=context.resolve;
const cases=[
{name:'pending start hides encouragement',args:[true,0,3600000],expected:{hidden:true,stage:null,remainingMs:0}},
{name:'zero elapsed selects early',args:[false,0,100],expected:{hidden:false,stage:'early',remainingMs:100}},
{name:'just below 25 percent stays early',args:[false,24,100],expected:{hidden:false,stage:'early',remainingMs:76}},
{name:'exactly 25 percent selects middle',args:[false,25,100],expected:{hidden:false,stage:'middle',remainingMs:75}},
{name:'just below 75 percent stays middle',args:[false,74,100],expected:{hidden:false,stage:'middle',remainingMs:26}},
{name:'exactly 75 percent selects near',args:[false,75,100],expected:{hidden:false,stage:'near',remainingMs:25}},
{name:'just below 95 percent stays near',args:[false,94,100],expected:{hidden:false,stage:'near',remainingMs:6}},
{name:'exactly 95 percent selects almost',args:[false,95,100],expected:{hidden:false,stage:'almost',remainingMs:5}},
{name:'target reached selects complete',args:[false,100,100],expected:{hidden:false,stage:'complete',remainingMs:0}},
{name:'over target selects complete',args:[false,125,100],expected:{hidden:false,stage:'complete',remainingMs:0}},
{name:'zero target is complete at zero elapsed',args:[false,0,0],expected:{hidden:false,stage:'complete',remainingMs:0}},
{name:'negative target is complete',args:[false,0,-1],expected:{hidden:false,stage:'complete',remainingMs:0}}
];
for(const item of cases) assert.deepEqual({...resolve(...item.args)},item.expected,item.name);
const malformed=resolve(false,Number.NaN,100);
assert.equal(malformed.hidden,false);
assert.equal(malformed.stage,'almost');
assert.ok(Number.isNaN(malformed.remainingMs));
console.log('PASS: fast encouragement policy');
