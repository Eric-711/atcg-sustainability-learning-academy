import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {bundle,STORE_KEY} from "../labs/telemetry.mjs";
import {demoRecords} from "../labs/demo-records.mjs";
function fixture(page){
 const map=new Map(),mem=new Map();
 class Element{
  constructor(id){this.id=id;this.value="";this.checked=false;this.listeners={};this.attrs={}}
  set innerHTML(s){this._html=s;for(const m of s.matchAll(/ id="([^"]+)"/g))if(!map.has(m[1]))map.set(m[1],new Element(m[1]))}
  get innerHTML(){return this._html||""}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,v){this.listeners[k]=v}
  querySelectorAll(){return []}
 }
 const root=new Element("root");root.innerHTML=readFileSync(new URL("../labs/"+page,import.meta.url),"utf8");
 const get=id=>{assert.ok(map.has(id),"Missing "+id);return map.get(id)};
 for(const id of ["kind","band","assign-kind","assign-activity","assign-band"])if(map.has(id))get(id).value="all";
 globalThis.document={getElementById:get};
 globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
 globalThis.confirm=()=>true;
 return {get,mem,click:id=>get(id).onclick(),change:(id,val)=>{get(id).value=val;get(id).onchange()}};
}
test("dashboard synthetic dataset, filters, import deduplication, invalid input and source isolation",async()=>{
 const {get,click,change,mem}=fixture("dashboard.html");
 await import("../labs/dashboard.mjs");
 assert.match(get("source-note").textContent,/0 matching/);
 assert.equal(get("connect").disabled,true);
 assert.equal(get("json").disabled,true);
 click("synthetic");assert.match(get("source-note").textContent,/42 matching.*Fictional/);
 assert.equal(get("json").disabled,false);assert.match(get("knowledge").innerHTML,/Paired runs/);
 change("kind","lab");assert.match(get("source-note").textContent,/18 matching/);
 change("band","elementary");assert.match(get("source-note").textContent,/0 matching/);
 change("band","all");change("kind","all");
 const payload=bundle(demoRecords());
 get("files").files=[{size:payload.length,text:async()=>payload}];
 await get("files").onchange();assert.match(get("source-note").textContent,/Imported bundles · 0 matching/);
 change("record-kind","synthetic-demo");assert.match(get("source-note").textContent,/42 matching/);
 await get("files").onchange();change("record-kind","synthetic-demo");assert.match(get("source-note").textContent,/42 matching/);
 get("files").files=[{size:10,text:async()=>"{bad json"}];await get("files").onchange();assert.match(get("source-note").textContent,/Import rejected/);
 change("record-kind","synthetic-demo");assert.match(get("source-note").textContent,/42 matching/);
 click("clear-import");change("record-kind","synthetic-demo");assert.match(get("source-note").textContent,/0 matching/);
 click("local");assert.match(get("source-note").textContent,/Device history · 0 matching/);assert.equal(mem.has(STORE_KEY),false);
});
test("readiness device checks, keyboard activation, teacher/student self-check and reset",async()=>{
 const {get,click,mem}=fixture("readiness.html");
 await import("../labs/readiness.mjs");
 assert.match(get("result").textContent,/Student checklist 0\/6.*Teacher checklist 0\/7/);
 click("device");assert.match(get("device-result").innerHTML,/Optional local history: Available/);assert.equal(mem.size,0);
 get("keyboard").listeners.keydown({key:"Enter"});assert.match(get("result").textContent,/Keyboard activation: observed/);
 get("student-navigation").checked=true;get("student-navigation").onchange();
 get("teacher-approval").checked=true;get("teacher-approval").onchange();
 get("download-ok").checked=true;get("download-ok").onchange();
 assert.match(get("result").textContent,/File test: confirmed.*Student checklist 1\/6.*Teacher checklist 1\/7/);
 click("clear");assert.match(get("result").textContent,/Keyboard activation: pending.*Student checklist 0\/6.*Teacher checklist 0\/7/);
});
