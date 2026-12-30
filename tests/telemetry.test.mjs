import test from "node:test";
import assert from "node:assert/strict";
import {blankRecord,worldEvent,validateRecord,upsertRecord,aggregate,parseBundle,bundle,readLedger,writeLedger,metricsCSV,STORE_KEY} from "../labs/telemetry.mjs";
import {demoRecords} from "../labs/demo-records.mjs";
import {LEARNING,scoreCheck} from "../labs/learning-catalog.mjs";
import {activeClock} from "../labs/tracking-client.mjs";
test("all pre/post practice forms have one correct answer per original question",()=>{
 for(const [id,def]of Object.entries(LEARNING))for(const form of ["pre","post"]){assert.equal(def[form].length,3);assert.equal(scoreCheck(id,form,def[form].map(q=>q.correct)),3);assert.equal(scoreCheck(id,form,def[form].map(q=>(q.correct+1)%3)),0);assert.throws(()=>scoreCheck(id,form,[1,2,null]));}
});
test("ledger updates are idempotent and stale revisions cannot overwrite new evidence",()=>{
 let r=blankRecord({kind:"world",activity:"coding",band:"high",stage:0}),rows=upsertRecord([],r);
 r=worldEvent(r,"retry",3);r=worldEvent(r,"move",10);r=worldEvent(r,"success",20);rows=upsertRecord(rows,r);
 rows=upsertRecord(rows,{...r,revision:r.revision-1,activeSeconds:3});
 assert.equal(rows.length,1);assert.equal(rows[0].completed,true);assert.equal(rows[0].checks,2);assert.equal(rows[0].firstCheckCorrect,false);assert.equal(rows[0].activeSeconds,20);
 assert.throws(()=>upsertRecord(rows,{...r,revision:r.revision+1,activity:"math"}));
});
test("reject malformed summaries and identifiers; prevent personal data in bundles",()=>{
 const r=blankRecord({kind:"lab",activity:"osmosis"});
 for(const bad of [{...r,email:"test@example.test"},{...r,runId:"a".repeat(36)},{...r,pre:10},{...r,completed:true},{...r,activity:"Pupil name"},{...r,checks:0,correctChecks:1}])assert.throws(()=>validateRecord(bad));
 assert.throws(()=>parseBundle(JSON.stringify({schema:"atcg-practice-2",records:[r],student:"name"})));
});
test("sample data stays separate from practice and reports show valid denominators",()=>{
 const rows=demoRecords();assert.equal(rows.length,42);
 assert.equal(aggregate(rows).total.runs,0);
 const d=aggregate(rows,{recordKind:"synthetic-demo"});assert.equal(d.total.runs,42);assert.equal(d.total.completed,31);assert.equal(d.total.paired,15);assert.equal(d.total.meanGain,1.6);assert.equal(d.total.meanPre,.8);assert.equal(d.total.meanPost,2.4);
 assert.equal(aggregate(rows,{kind:"lab",recordKind:"synthetic-demo"}).total.runs,18);
 assert.equal(aggregate(rows,{kind:"lab",band:"elementary",recordKind:"synthetic-demo"}).total.runs,0);
 assert.deepEqual(parseBundle(bundle(rows)),rows);
 assert.equal(metricsCSV(rows).trim().split("\r\n").length,43);
});
test("storage is caller-driven; export and deletion retain no names or device identifiers",()=>{
 const mem=new Map(),storage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};
 const r=blankRecord({kind:"lab",activity:"enzyme"});
 assert.equal(readLedger(storage).length,0);assert.equal(mem.has(STORE_KEY),false);writeLedger(storage,r);assert.equal(readLedger(storage).length,1);
 mem.set(STORE_KEY,"not json");assert.equal(readLedger(storage).length,0);
});
test("active seconds exclude long idle gaps and reset on hidden events",()=>{
 let t=0,visible=true;const clock=activeClock(()=>t,()=>visible);
 t=2000;assert.equal(clock.tick(),2);t=120000;assert.equal(clock.tick(),62);visible=false;t+=200000;clock.pause();visible=true;assert.equal(clock.tick(),62);
});
