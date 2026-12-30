import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,readFile,rm,mkdir} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import http from "node:http";
import {randomBytes} from "node:crypto";
import {createRequire} from "node:module";
import {demoRecords} from "../labs/demo-records.mjs";
const {createPilot}=createRequire(import.meta.url)("../pilot/pilot-server.cjs");
const token=()=>randomBytes(32).toString("base64url"), t1=token(),t2=token();
async function serverFor(pilot){
 const s=http.createServer((req,res)=>pilot.handle(req,res,new URL(req.url,"http://localhost").pathname));
 await new Promise(r=>s.listen(0,"127.0.0.1",r));return {s,url:"http://127.0.0.1:"+s.address().port}
}
async function req(url,route,access,body,method=body===undefined?"GET":"POST",origin="https://teacher.test"){
 const headers={Origin:origin,"Content-Type":"application/json"};if(access)headers.Authorization="Bearer "+access;
 const res=await fetch(url+"/api/pilot"+route,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
 return {status:res.status,data:await res.json(),cors:res.headers.get("access-control-allow-origin")}
}
test("disabled by default and outside-public-root data required",async()=>{
 const p=await createPilot({env:{}});assert.equal(p.enabled,false);
 const {s,url}=await serverFor(p);try{assert.equal((await req(url,"/teacher/assignments",t1)).status,503)}finally{s.closeAllConnections();await new Promise(r=>s.close(r))}
 const root=await mkdtemp(path.join(tmpdir(),"atcg-root-"));try{await assert.rejects(()=>createPilot({root,env:{ATCG_PILOT_ENABLED:"1",ATCG_PILOT_DATA_DIR:path.join(root,"private")}}),/outside/) }finally{await rm(root,{recursive:true,force:true})}
});
test("teacher isolation, assignment scopes, anonymized records, idempotency, persistence, close and erase",async()=>{
 const dataDir=await mkdtemp(path.join(tmpdir(),"atcg-pilot-"));const env={ATCG_PILOT_ENABLED:"1",ATCG_PILOT_TEST_MODE:"1",ATCG_PILOT_DATA_DIR:dataDir,ATCG_PILOT_ORIGINS:"https://teacher.test",ATCG_PILOT_TEACHERS_JSON:JSON.stringify({faculty1:t1,faculty2:t2})};
 let server;try{
  let p=await createPilot({env,root:process.cwd()});server=await serverFor(p);let {url}=server;
  assert.equal((await req(url,"/teacher/assignments",null)).status,401);
  assert.equal((await req(url,"/teacher/assignments",t1,undefined,"GET","https://evil.test")).status,403);
  const created=await req(url,"/teacher/assignments",t1,{scope:{kind:"lab",activity:"osmosis",band:"high"},ttlDays:7});
  assert.equal(created.status,201);const aid=created.data.assignment.id,access=created.data.token;
  assert.equal(created.data.assignment.mode,"synthetic-demo");
  assert.equal((await req(url,"/teacher/assignments",access)).status,403);
  assert.equal((await req(url,"/teacher/assignments/"+aid+"/report",t2)).status,404);
  assert.equal((await req(url,"/teacher/assignments",t2)).data.assignments.length,0);
  assert.equal((await req(url,"/assignment",access)).data.recordKind,"synthetic-demo");
  const r=demoRecords().find(row=>row.activity==="osmosis");
  assert.equal((await req(url,"/runs",access,{...r,student_name:"not permitted"})).status,400);
  assert.equal((await req(url,"/runs",access,{...r,recordKind:"practice"})).status,400);
  assert.equal((await req(url,"/runs",access,demoRecords().find(row=>row.activity==="enzyme"))).status,403);
  assert.equal((await req(url,"/runs",t1,r)).status,403);
  assert.equal((await req(url,"/runs",access,r)).status,200);
  assert.equal((await req(url,"/runs",access,r)).status,200);
  assert.equal((await req(url,"/runs",access,{...r,revision:r.revision+2,hints:5})).status,200);
  assert.equal((await req(url,"/runs",access,{...r,revision:r.revision+1,hints:1})).status,200);
  let report=await req(url,"/teacher/assignments/"+aid+"/report",t1);
  assert.equal(report.status,200);assert.equal(report.data.records.length,1);assert.equal(report.data.records[0].hints,5);
  const raw=await readFile(path.join(dataDir,"pilot-ledger.json"),"utf8");assert.ok(!raw.includes(access));assert.ok(!raw.includes(t1));assert.ok(!raw.includes("student_name"));
  server.s.closeAllConnections();await new Promise(r=>server.s.close(r));p=await createPilot({env,root:process.cwd()});server=await serverFor(p);url=server.url;
  report=await req(url,"/teacher/assignments/"+aid+"/report",t1);assert.equal(report.data.records.length,1);
  assert.equal((await req(url,"/teacher/assignments/"+aid+"/close",t1,{})).status,200);
  assert.equal((await req(url,"/runs",access,r)).status,410);
  assert.equal((await req(url,"/teacher/assignments/"+aid,t2,undefined,"DELETE")).status,404);
  assert.equal((await req(url,"/teacher/assignments/"+aid,t1,undefined,"DELETE")).status,200);
  assert.equal((await req(url,"/assignment",access)).status,401);
  assert.equal((await req(url,"/teacher/assignments/"+aid+"/report",t1)).status,404);
  assert.deepEqual(JSON.parse(await readFile(path.join(dataDir,"pilot-ledger.json"),"utf8")).assignments,[]);
 }finally{if(server?.s.listening){server.s.closeAllConnections();await new Promise(r=>server.s.close(r))}await rm(dataDir,{recursive:true,force:true})}
});
