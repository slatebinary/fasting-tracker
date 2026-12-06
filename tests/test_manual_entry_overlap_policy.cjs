'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('src/app/js/43zy-manual-entry-overlap-policy.js','utf8');
const context={};
vm.createContext(context);
vm.runInContext(source+'\\nthis.policy=manualEntryIntervalOverlapsPolicy;',context);
const policy=context.policy;
const records=[
  {id:'a',startMs:100,endMs:200},
  {id:'b',startMs:300,endMs:400}
];
assert.equal(policy(150,250,records,null,500),true,'overlap with an existing record is rejected');
assert.equal(policy(200,300,records,null,500),false,'touching existing-record endpoints are allowed');
assert.equal(policy(50,100,records,null,500),false,'an interval ending at an existing start is allowed');
assert.equal(policy(150,250,records,null,500,'a'),false,'the record being edited is excluded');
assert.equal(policy(250,350,records,null,500),true,'overlap with a different record remains rejected');
assert.equal(policy(150,250,[],200,500),true,'an interval overlapping an active fast is rejected');
assert.equal(policy(100,200,[],200,500),false,'an interval ending at active-fast start is allowed');
assert.equal(policy(500,600,[],200,500),false,'an interval beginning at the current time does not overlap the active fast');
assert.equal(policy(100,200,[],null,500),false,'no active fast means no active interval');
assert.equal(policy(100,200,[{id:'bad',startMs:NaN,endMs:Infinity}],null,500),false,'malformed existing timestamps do not create false overlaps');
assert.equal(policy(NaN,200,records,null,500),false,'malformed candidate timestamps preserve comparison semantics');
const recordsBefore=records.map(record=>({...record}));
policy(150,250,records,null,500);
assert.deepEqual(records,recordsBefore,'existing records are not mutated');
console.log('PASS: manual-entry interval-overlap policy boundaries and malformed timestamps');
