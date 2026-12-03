'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
process.env.TZ='Europe/Sofia';
const source=fs.readFileSync('src/app/js/43l-stats-weekly-summary-builder.js','utf8'),context={};
vm.createContext(context);vm.runInContext(source+'\nthis.build=buildStatsWeeklySummaryRows;this.buildFromTotals=buildStatsWeeklySummaryRowsFromDayTotals;',context);
const build=context.build;
const monday=new Date(2026,9,19,0,0,0,0),original=monday.getTime(),seen=[];
const rows=build(monday,'Europe/Sofia',{source:'unchanged'},(date,tz,summaries)=>{
  assert.equal(date.getHours(),12,'day anchors stay at local noon across DST');
  seen.push(date.toISOString().slice(0,10));
  const weekday=date.getDay();
  return weekday===1||weekday===3?{totalFastMs:3600000}:weekday===0?null:{totalFastMs:0};
},(date,tz)=>date.toLocaleDateString('en-CA',{timeZone:tz}),date=>date.toLocaleDateString('en-GB',{day:'numeric',month:'short'}),2);
assert.equal(rows.length,2);
assert.equal(rows[0].start.getDate(),12);
assert.equal(rows[1].start.getDate(),19);
assert.equal(rows[0].start.getHours(),12);
assert.equal(rows[1].start.getHours(),12);
assert.equal(rows[0].totalFastMs,2*3600000);
assert.equal(rows[1].totalFastMs,2*3600000);
assert.equal(rows[0].daysWithFast,2);
assert.equal(rows[1].daysWithFast,2);
assert.equal(seen.length,14,'each weekly row resolves exactly seven calendar days');
assert.equal(monday.getTime(),original,'the caller date is not mutated');
assert.equal(rows[0].key<=rows[1].key,true,'weekly rows remain oldest-to-newest');
const longSeen=[];
const longRows=build(monday,'Europe/Sofia',{source:'unchanged'},(date,tz,summaries)=>{
  longSeen.push(date.getTime());
  return {totalFastMs:0};
},(date,tz)=>date.toLocaleDateString('en-CA',{timeZone:tz}),date=>date.toLocaleDateString('en-GB',{day:'numeric',month:'short'}),60);
assert.equal(longRows.length,60,'full-history input supports more than the former eight-week window');
assert.equal(longSeen.length,420,'every day in every historical week is summarized');
assert.equal(longRows[0].start.getDate(),1,'long histories remain anchored at the oldest Monday');
assert.equal(longRows[59].start.getDate(),19,'the current anchor remains the final week');
assert.equal(longRows[0].key<=longRows[59].key,true,'long weekly histories remain chronological');
assert.equal(build('invalid','UTC',{},()=>null,()=>'',()=> '').length,0);
assert.equal(build(monday,'UTC',{},null,()=>'',()=> '').length,0);
assert.equal(build(monday,'UTC',{},()=>null,()=>'',()=>'',0).length,8,'invalid count retains the default eight-week window');

const sundayRows=build(monday,'Europe/Sofia',{source:'unchanged'},(date)=>({totalFastMs:date.getDay()===0?3600000:0}),(date,tz)=>date.toLocaleDateString('en-CA',{timeZone:tz}),date=>date.toLocaleDateString('en-GB',{day:'numeric',month:'short'}),1,0);
assert.equal(sundayRows.length,1,'a Sunday-first week produces one requested weekly row');
assert.equal(sundayRows[0].start.getDay(),0,'the chosen Sunday is the week anchor');
assert.equal(sundayRows[0].start.getDate(),18,'Sunday-first anchoring moves Monday 19 October back to Sunday 18 October');

const fromTotals=context.buildFromTotals(monday,'Europe/Sofia',new Map([
  ['2026-10-12',3600000],
  ['2026-10-13',{totalFastMs:7200000}],
  ['2026-10-19',1800000],
  ['2026-10-25',{totalFastMs:900000}]
]),(date,tz)=>date.toLocaleDateString('en-CA',{timeZone:tz}),date=>date.toLocaleDateString('en-GB',{day:'numeric',month:'short'}),2);
assert.equal(fromTotals.length,2,'daily totals are grouped into the requested number of weeks');
assert.equal(fromTotals[0].key,'2026-10-12');
assert.equal(fromTotals[0].totalFastMs,3*3600000);
assert.equal(fromTotals[0].daysWithFast,2);
assert.equal(fromTotals[1].key,'2026-10-19');
assert.equal(fromTotals[1].totalFastMs,2700000);
assert.equal(fromTotals[1].daysWithFast,2);
assert.equal(context.buildFromTotals(monday,'UTC',{},()=>'',()=>'',2).length,0,'invalid day-total input is rejected');
const sundayTotals=context.buildFromTotals(monday,'Europe/Sofia',new Map([
  ['2026-10-18',3600000],
  ['2026-10-19',{totalFastMs:7200000}],
  ['2026-10-24',900000]
]),(date,tz)=>date.toLocaleDateString('en-CA',{timeZone:tz}),date=>date.toLocaleDateString('en-GB',{day:'numeric',month:'short'}),1,0);
assert.equal(sundayTotals.length,1,'day totals use the selected first day of week');
assert.equal(sundayTotals[0].key,'2026-10-18');
assert.equal(sundayTotals[0].totalFastMs,3*3600000,'Sunday and Monday totals belong to the same Sunday-first week');
assert.equal(sundayTotals[0].daysWithFast,2);
console.log('PASS: Statistics weekly-summary builder');
