'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('src/app/js/43zs-fast-history-range-cutoff-policy.js','utf8');
const context={};
vm.createContext(context);
vm.runInContext(source+'\nthis.resolve=resolveFastHistoryRangeCutoff;',context);
const resolve=context.resolve;
const local=(year,month,day,hour=15,minute=30)=>new Date(year,month-1,day,hour,minute,0,0);
const at=(year,month,day)=>new Date(year,month-1,day,0,0,0,0).getTime();
const cases=[
  ['month range clamps leap-year February', 'month', local(2024,3,31), at(2024,2,29)],
  ['month range clamps non-leap February', 'month', local(2023,3,31), at(2023,2,28)],
  ['month range preserves valid month-end day', 'month', local(2026,8,31), at(2026,7,31)],
  ['half-year range clamps to destination month end', 'halfyear', local(2026,3,31), at(2025,9,30)],
  ['year range preserves day where possible', 'year', local(2026,3,31), at(2025,3,31)],
  ['year range clamps leap day in a non-leap year', 'year', local(2024,2,29), at(2023,2,28)]
];
for(const [name,range,now,expected] of cases) assert.equal(resolve(range,now.getTime()),expected,name);
assert.equal(resolve('recent7',local(2026,3,31).getTime()),null,'unsupported range keeps recent-seven fallback');
assert.equal(resolve('all',local(2026,3,31).getTime()),null,'all range has no cutoff');
assert.ok(Number.isNaN(resolve('month',Number.NaN)),'invalid reference time remains non-finite');
const reference=local(2024,3,31);
const original=reference.getTime();
resolve('month',reference);
assert.equal(reference.getTime(),original,'reference Date is not mutated');
console.log('PASS: Fast History range cutoff policy boundaries and local-calendar clamping');
