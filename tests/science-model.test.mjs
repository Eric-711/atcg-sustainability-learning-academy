import test from "node:test";
import assert from "node:assert/strict";
import {CASES,newSession,move,predict,collect,removeLast,summarize,readiness,evaluateClaim,trialsCSV,comparisonOptions} from "../labs/model.mjs";

const run=(id,control=CASES[id].defaultControl) => {
  const c=CASES[id];let s=move(predict(newSession(id),2),1,"keyboard");
  for(const level of c.levels) for(let i=0;i<3;i++)s=collect(s,level,control);
  return s;
};
for(const id of Object.keys(CASES)){
  test(id+" full case, repeatable trials, export and claim",()=>{
    let s=run(id),r=readiness(s),m=summarize(s).map(x=>x.mean);
    assert.equal(r.ready,true);
    assert.deepEqual(s.trials,run(id).trials);
    assert.equal(s.trials.length,9);
    assert.equal(s.events.length,11);
    if(id==="osmosis")assert.ok(m[0]>m[1]&&m[1]>m[2]&&m[0]>0&&m[2]<0);
    if(id==="enzyme")assert.ok(m[1]>m[0]&&m[1]>m[2]);
    if(id==="watershed")assert.ok(m[0]<m[1]&&m[1]<m[2]&&m[2]<=CASES[id].defaultControl);
    assert.ok(comparisonOptions(s)[0].includes(String(m[0])));
    assert.equal(trialsCSV(s).trim().split("\r\n").length,10);
    assert.match(trialsCSV(s),/"synthetic"/);
    s=move(s,3);s=evaluateClaim(s,0,2);assert.equal(s.claim.complete,false);
    s=evaluateClaim(s,1,0);assert.equal(s.claim.complete,false);
    s=evaluateClaim(s,0,0);assert.equal(s.claim.complete,true);
    s=removeLast(s);assert.equal(s.claim,null);assert.equal(readiness(s).ready,false);
  });
  test(id+" all supported control settings preserve model trend",()=>{
    for(const control of CASES[id].controls){
      const s=run(id,control), m=summarize(s).map(x=>x.mean);
      assert.equal(readiness(s).ready,true);
      if(id==="osmosis")assert.ok(m[0]>m[2]);
      if(id==="enzyme")assert.ok(m[1]>m[0]&&m[1]>m[2]);
      if(id==="watershed")assert.ok(m[2]>m[0]&&m[2]<=control);
    }
  });
  test(id+" invalid or confounded trials cannot complete",()=>{
    let s=newSession(id);const c=CASES[id];
    assert.throws(()=>collect(s,c.levels[0],c.defaultControl),/station/);
    s=move(s,1);assert.throws(()=>collect(s,c.levels[0],c.defaultControl),/prediction/);
    s=predict(s,0);assert.throws(()=>collect(s,999,c.defaultControl),/listed/);
    for(const l of c.levels)for(let i=0;i<3;i++)s=collect(s,l,i===2?c.controls[0]:c.controls[2]);
    assert.equal(readiness(s).ready,false);s=move(s,3);
    assert.throws(()=>evaluateClaim(s,0,0),/consistent control/);
    assert.equal(s.events.filter(e=>e.type==="movement").length,2);
  });
}
test("RX counts retain all events beyond the visible log",()=>{
  let s=run("osmosis");for(let i=0;i<30;i++)s=move(s,i%2===0?2:1);
  assert.equal(s.events.length,41);assert.equal(s.events.at(-1).sequence,41);
  assert.equal(s.trials.length,9);assert.equal(readiness(s).ready,true);
});
