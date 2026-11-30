'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const H = 3600000;
const translations = {
  'unit.h':'h','unit.m':'m','unit.d':'d',
  'unit.day.one':'day','unit.day.other':'days'
};
const context = {
  formatNumber:(value,min=0,max=2)=>new Intl.NumberFormat('en-US',{minimumFractionDigits:min,maximumFractionDigits:max}).format(value),
  t:key=>translations[key] ?? key,
  pluralKey:(key,n)=>`${key}.${n===1?'one':'other'}`,
  pad:value=>String(value).padStart(2,'0')
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('src/app/js/17-time-calendar-primitives.js','utf8')+
  '\nthis.durationFns={friendlyDuration,compactDuration,totalHoursDuration,statisticsDuration};',context);
const {friendlyDuration,compactDuration,totalHoursDuration,statisticsDuration}=context.durationFns;

assert.equal(compactDuration(715.3*H),'29d 19h 18m');
assert.equal(compactDuration((715.3/27)*H),'1d 2h 29m');
assert.equal(compactDuration(24*H),'24h 0m','exactly 24 hours stays in hours/minutes');
assert.equal(compactDuration(24*H+60000),'1d 0h 1m','days begin above 24 hours');
assert.equal(compactDuration(24*H+1),'1d 0h 0m','any duration above 24 hours uses day units');
assert.equal(compactDuration(23.5*H),'23h 30m');
assert.equal(compactDuration(.5*H),'30m');
assert.equal(totalHoursDuration(715.3*H),'715.3 h (29d 19h 18m)');
assert.equal(statisticsDuration((715.3/27)*H),'26.49 h (1d 2h 29m)');
assert.equal(friendlyDuration(715.3*H),'29 days 19h 18m');
assert.equal(friendlyDuration(25*H,false),'1 day 1h');

const window = {};
vm.runInNewContext(fs.readFileSync('js/fasting-visuals.js','utf8'),{window,Date,Math,Number,Object,Array,Infinity});
const durations = Array.from({length:27},()=>715.3*H/27);
const distribution = window.FTVisuals.durationDistribution(durations,{recordMs:value=>value});
const bucket = distribution.find(item=>item.key==='24to48');
assert.equal(bucket.count,27);
assert.ok(Math.abs(bucket.totalHours-715.3)<1e-9);
assert.ok(Math.abs(bucket.averageHours-(715.3/27))<1e-9);
assert.equal(distribution.find(item=>item.key==='under12').averageHours,0);
console.log('PASS: dual duration formatting, 24-hour boundary, and duration-distribution averages');


const statsSource=fs.readFileSync('src/app/js/43-statistics-data-models.js','utf8')+'\nthis.highestTargetStreak=highestTargetStreak;';
vm.runInContext(statsSource,context);
const highest=context.highestTargetStreak;
const goal=r=>r.met===true, excused=r=>r.excused===true;
assert.equal(highest([{met:true},{met:true},{excused:true},{met:true},{met:false},{met:true},{met:true},{met:true},{met:false},{met:true}],goal,excused),3,'excused stops are neutral and missed targets reset the historical streak');
assert.equal(highest([],goal,excused),0,'an empty history has no achieved streak');
assert.equal(highest([{met:true}],goal,excused),1,'a single successful fast is a streak of one');
assert.equal(highest([{met:true,excused:true},{met:true}],goal,excused),2,'a fast that reached its target still counts when its stop reason is excused');
console.log('PASS: historical highest target streak handles neutral stops and missed targets');
