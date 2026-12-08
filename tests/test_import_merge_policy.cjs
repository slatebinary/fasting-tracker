'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('src/app/js/43s-import-merge-policy.js', 'utf8');
const context = {};
vm.createContext(context);
vm.runInContext(source + '\nthis.resolve = resolveImportedDataMergePolicy;', context);
const resolve = context.resolve;
const normalizeStopReason = value => value == null ? '' : String(value).trim().toLowerCase();
const validate = value => ({data:value});
const fast = (id,start,end,extra={}) => ({id,start,end,timeZone:'UTC',goalHours:16,stopReason:null,...extra});
const weight = (id,when,kg,extra={}) => ({id,when,kg,timeZone:'UTC',...extra});
const base = {
  records:[fast('f1','2026-01-01T00:00:00Z','2026-01-01T16:00:00Z')],
  deletedFasts:[fast('df1','2026-01-02T00:00:00Z','2026-01-02T16:00:00Z',{deleted:true,deletedAt:'2026-01-03T00:00:00Z'})],
  weights:[weight('w1','2026-01-01T08:00:00Z',80)],
  deletedWeights:[weight('dw1','2026-01-02T08:00:00Z',81,{deleted:true,deletedAt:'2026-01-03T00:00:00Z'})],
  activeStart:null,activeGoalHours:null,activeTimeZone:null,activeCreatedAt:null,activeModifiedAt:null,activeStartNote:'',scheduledStart:null,
  language:'en',revision:7
};
const incoming = {
  records:[
    fast('f1','2026-01-01T00:00:00Z','2026-01-01T16:00:00Z'),
    fast('fingerprint-duplicate','2026-01-01T00:00:00Z','2026-01-01T16:00:00Z'),
    fast('f2','2026-01-04T00:00:00Z','2026-01-04T16:00:00Z')
  ],
  deletedFasts:[fast('df1','2026-01-02T00:00:00Z','2026-01-02T16:00:00Z',{deleted:true,deletedAt:'2026-01-03T00:00:00Z'}),fast('df2','2026-01-05T00:00:00Z','2026-01-05T16:00:00Z',{deletedAt:'2026-01-06T00:00:00Z'})],
  weights:[
    weight('w1','2026-01-01T08:00:00Z',80),
    weight('w2','2026-01-04T08:00:00Z',79)
  ],
  deletedWeights:[weight('dw1','2026-01-02T08:00:00Z',81,{deleted:true,deletedAt:'2026-01-03T00:00:00Z'}),weight('dw2','2026-01-05T08:00:00Z',78,{deletedAt:'2026-01-06T00:00:00Z'})],
  activeStart:null,activeStartNote:'',scheduledStart:null
};
const before = JSON.stringify({base,incoming});
const merged = resolve(base,incoming,normalizeStopReason,validate);
assert.deepEqual(JSON.parse(JSON.stringify(merged.data.records.map(x=>x.id))),['f1','f2']);
assert.deepEqual(JSON.parse(JSON.stringify(merged.data.deletedFasts.map(x=>x.id))),['df1','df2']);
assert.deepEqual(JSON.parse(JSON.stringify(merged.data.weights.map(x=>x.id))),['w1','w2']);
assert.deepEqual(JSON.parse(JSON.stringify(merged.data.deletedWeights.map(x=>x.id))),['dw1','dw2']);
assert.equal(merged.duplicates,5,'same-ID and fingerprint duplicates across all four collections are counted');
assert.equal(JSON.stringify({base,incoming}),before,'merge policy must not mutate either input');

const rejects = (current,remote,pattern) => assert.throws(
  () => resolve(current,remote,normalizeStopReason,validate), pattern
);
const empty = () => ({records:[],deletedFasts:[],weights:[],deletedWeights:[],activeStart:null});
rejects({...empty(),records:[fast('same','2026-01-01T00:00:00Z','2026-01-01T12:00:00Z')]},
  {...empty(),records:[fast('same','2026-01-01T00:00:00Z','2026-01-01T13:00:00Z')]},/same id differs/);
rejects({...empty(),deletedFasts:[fast('audit-fast','2026-01-01T00:00:00Z','2026-01-01T12:00:00Z',{deleted:true,deletedAt:'2026-01-02T00:00:00Z',deletionReason:'user'})]},
  {...empty(),deletedFasts:[fast('audit-fast','2026-01-01T00:00:00Z','2026-01-01T12:00:00Z',{deleted:true,deletedAt:'2026-01-03T00:00:00Z',deletionReason:'user'})]},/same id differs/);
rejects({...empty(),records:[fast('audit-history','2026-01-01T00:00:00Z','2026-01-01T12:00:00Z',{editHistory:[{editedAt:'2026-01-02T00:00:00Z',goalHours:16}]})]},
  {...empty(),records:[fast('audit-history','2026-01-01T00:00:00Z','2026-01-01T12:00:00Z',{editHistory:[{editedAt:'2026-01-03T00:00:00Z',goalHours:16}]})]},/same id differs/);
rejects({...empty(),deletedWeights:[weight('audit-weight','2026-01-01T08:00:00Z',80,{deleted:true,deletedAt:'2026-01-02T00:00:00Z'})]},
  {...empty(),deletedWeights:[weight('audit-weight','2026-01-01T08:00:00Z',80,{deleted:true,deletedAt:'2026-01-03T00:00:00Z'})]},/same id differs/);
rejects({...empty(),records:[fast('fp-audit','2026-01-01T00:00:00Z','2026-01-01T12:00:00Z',{editHistory:[{editedAt:'2026-01-02T00:00:00Z'}]})]},
  {...empty(),records:[fast('fp-audit-copy','2026-01-01T00:00:00Z','2026-01-01T12:00:00Z',{editHistory:[{editedAt:'2026-01-03T00:00:00Z'}]})]},/matching fingerprint differs/);
rejects({...empty(),records:[fast('live','2026-01-01T00:00:00Z','2026-01-01T12:00:00Z')]},
  {...empty(),deletedFasts:[fast('live','2026-01-02T00:00:00Z','2026-01-02T12:00:00Z')]},/both live and deleted/);
rejects({...empty(),weights:[weight('live-w','2026-01-01T08:00:00Z',80)]},
  {...empty(),deletedWeights:[weight('live-w','2026-01-02T08:00:00Z',81)]},/both live and deleted/);
rejects({...empty(),records:[fast('a','2026-01-01T00:00:00Z','2026-01-01T12:00:00Z')]},
  {...empty(),records:[fast('b','2026-01-01T11:59:59Z','2026-01-01T20:00:00Z')]},/fasting time conflict/);
rejects({...empty(),activeStart:'2026-01-01T00:00:00Z'},
  {...empty(),activeStart:'2026-01-02T00:00:00Z'},/conflicting active fasts/);
const adopted = resolve(empty(),{...empty(),activeStart:'2026-01-03T00:00:00Z',activeGoalHours:18,activeTimeZone:'Europe/Sofia',activeCreatedAt:'created',activeModifiedAt:'modified',activeStartNote:'water only'},normalizeStopReason,validate).data;
assert.equal(adopted.activeStart,'2026-01-03T00:00:00Z');
assert.equal(adopted.activeGoalHours,18);
assert.equal(adopted.activeTimeZone,'Europe/Sofia');
assert.equal(adopted.activeCreatedAt,'created');
assert.equal(adopted.activeModifiedAt,'modified');
assert.equal(adopted.activeStartNote,'water only');
const scheduled = {at:'2026-01-04T10:00:00Z',goalHours:16,timeZone:'UTC',createdAt:'created',note:'after lunch'};
const scheduledAdopted = resolve(empty(),{...empty(),scheduledStart:scheduled},normalizeStopReason,validate).data;
assert.deepEqual(JSON.parse(JSON.stringify(scheduledAdopted.scheduledStart)),scheduled,'scheduled start and its note are merged');
const scheduledNoteMerged = resolve({...empty(),scheduledStart:{...scheduled,note:''}},{...empty(),scheduledStart:scheduled},normalizeStopReason,validate).data;
assert.equal(scheduledNoteMerged.scheduledStart.note,'after lunch','a missing scheduled note adopts the available backup note');
rejects({...empty(),scheduledStart:scheduled},{...empty(),scheduledStart:{...scheduled,note:'different note'}},/conflicting scheduled fast notes/);
const activeNoteMerged = resolve({...empty(),activeStart:'2026-01-03T00:00:00Z',activeStartNote:''},{...empty(),activeStart:'2026-01-03T00:00:00Z',activeStartNote:'incoming note'},normalizeStopReason,validate).data;
assert.equal(activeNoteMerged.activeStartNote,'incoming note','a missing active note adopts the available backup note');
rejects({...empty(),activeStart:'2026-01-03T00:00:00Z',activeStartNote:'note A'}, {...empty(),activeStart:'2026-01-03T00:00:00Z',activeStartNote:'note B'},/conflicting active fast notes/);

const noteCurrent = {
  ...empty(),
  records:[fast('note-fast','2026-02-01T00:00:00Z','2026-02-01T16:00:00Z',{startNote:'Existing start — ✓',endNote:'Existing finish, "quoted"'})],
  deletedFasts:[fast('note-deleted-fast','2026-02-02T00:00:00Z','2026-02-02T16:00:00Z',{deleted:true,deletedAt:'2026-02-03T00:00:00Z',startNote:'Deleted start',endNote:'Deleted finish'})],
  weights:[weight('note-weight','2026-02-01T08:00:00Z',80,{note:'Existing weight — ✓'})],
  deletedWeights:[weight('note-deleted-weight','2026-02-02T08:00:00Z',81,{deleted:true,deletedAt:'2026-02-03T00:00:00Z',note:'Deleted weight, "quoted"'})]
};
const noteIncoming = {
  ...empty(),
  records:[
    fast('note-fast','2026-02-01T00:00:00Z','2026-02-01T16:00:00Z',{startNote:'Existing start — ✓',endNote:'Existing finish, "quoted"'}),
    fast('imported-note-fast','2026-02-04T00:00:00Z','2026-02-04T16:00:00Z',{startNote:'Imported start — ✓',endNote:'Imported finish, "quoted"'})
  ],
  deletedFasts:[
    fast('note-deleted-fast','2026-02-02T00:00:00Z','2026-02-02T16:00:00Z',{deleted:true,deletedAt:'2026-02-03T00:00:00Z',startNote:'Deleted start',endNote:'Deleted finish'}),
    fast('imported-note-deleted-fast','2026-02-05T00:00:00Z','2026-02-05T16:00:00Z',{deleted:true,deletedAt:'2026-02-06T00:00:00Z',startNote:'Restored later — start',endNote:'Restored later — finish'})
  ],
  weights:[
    weight('note-weight','2026-02-01T08:00:00Z',80,{note:'Existing weight — ✓'}),
    weight('imported-note-weight','2026-02-04T08:00:00Z',79,{note:'Imported weight, "quoted" — ✓'})
  ],
  deletedWeights:[
    weight('note-deleted-weight','2026-02-02T08:00:00Z',81,{deleted:true,deletedAt:'2026-02-03T00:00:00Z',note:'Deleted weight, "quoted"'}),
    weight('imported-note-deleted-weight','2026-02-05T08:00:00Z',78,{deleted:true,deletedAt:'2026-02-06T00:00:00Z',note:'Deleted measurement — ✓'})
  ]
};
const noteMerge = resolve(noteCurrent,noteIncoming,normalizeStopReason,validate);
assert.equal(noteMerge.duplicates,4,'identical note-bearing records are recognized as duplicates');
assert.deepEqual(JSON.parse(JSON.stringify(noteMerge.data.records.map(r=>[r.id,r.startNote,r.endNote]))),[
  ['note-fast','Existing start — ✓','Existing finish, "quoted"'],
  ['imported-note-fast','Imported start — ✓','Imported finish, "quoted"']
]);
assert.deepEqual(JSON.parse(JSON.stringify(noteMerge.data.deletedFasts.map(r=>[r.id,r.startNote,r.endNote]))),[
  ['note-deleted-fast','Deleted start','Deleted finish'],
  ['imported-note-deleted-fast','Restored later — start','Restored later — finish']
]);
assert.deepEqual(JSON.parse(JSON.stringify(noteMerge.data.weights.map(w=>[w.id,w.note]))),[
  ['note-weight','Existing weight — ✓'],
  ['imported-note-weight','Imported weight, "quoted" — ✓']
]);
assert.deepEqual(JSON.parse(JSON.stringify(noteMerge.data.deletedWeights.map(w=>[w.id,w.note]))),[
  ['note-deleted-weight','Deleted weight, "quoted"'],
  ['imported-note-deleted-weight','Deleted measurement — ✓']
]);
rejects({...empty(),records:[fast('same-note-fast','2026-03-01T00:00:00Z','2026-03-01T16:00:00Z',{startNote:'note A'})]},
  {...empty(),records:[fast('same-note-fast','2026-03-01T00:00:00Z','2026-03-01T16:00:00Z',{startNote:'note B'})]},/same id differs/);
rejects({...empty(),weights:[weight('same-note-weight','2026-03-01T08:00:00Z',80,{note:'note A'})]},
  {...empty(),weights:[weight('same-note-weight','2026-03-01T08:00:00Z',80,{note:'note B'})]},/same id differs/);
rejects({...empty(),records:[fast('fingerprint-note-fast','2026-03-01T00:00:00Z','2026-03-01T16:00:00Z',{startNote:'note A'})]},
  {...empty(),records:[fast('fingerprint-note-fast-copy','2026-03-01T00:00:00Z','2026-03-01T16:00:00Z',{startNote:'note B'})]},/matching fingerprint differs/);
rejects({...empty(),weights:[weight('fingerprint-note-weight','2026-03-01T08:00:00Z',80,{note:'note A'})]},
  {...empty(),weights:[weight('fingerprint-note-weight-copy','2026-03-01T08:00:00Z',80,{note:'note B'})]},/matching fingerprint differs/);

console.log('PASS: import merge policy covers all record collections, duplicate accounting, ID/fingerprint conflicts, live/deleted exclusivity, interval overlap, active-fast rules and immutability and note-bearing record preservation');
