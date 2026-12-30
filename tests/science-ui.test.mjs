// Minimal DOM harness: executes the real UI handlers without a browser dependency.
// This is not a rendering, accessibility, touch or screen-reader test.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {CASES} from "../labs/model.mjs";
import {LEARNING} from "../labs/learning-catalog.mjs";
import {STORE_KEY} from "../labs/telemetry.mjs";
const html=readFileSync(new URL("../labs/index.html",import.meta.url),"utf8");
class Element{
  constructor(tag,attrs={},parent=null){this.tag=tag;this.attrs=attrs;this.parent=parent;this.children=[];this.textContent="";this.value=attrs.value??"";this.checked="checked" in attrs;this.disabled="disabled" in attrs;this.dataset={};this.listeners={};for(const[k,v]of Object.entries(attrs))if(k.startsWith("data-"))this.dataset[k.slice(5)]=v}
  set innerHTML(s){this._html=s;this.children=[];for(const match of s.matchAll(/<([a-z][\w-]*)(\s[^<>]*?)?>/gi)){const a={};for(const x of (match[2]||"").matchAll(/([\w-]+)(?:="([^"]*)"|='([^']*)')?/g))a[x[1]]=x[2]??x[3]??"";this.children.push(new Element(match[1],a,this))}}
  get innerHTML(){return this._html||""}
  setAttribute(k,v){this.attrs[k]=String(v)}
  addEventListener(type,fn){this.listeners[type]=fn}
  querySelectorAll(s){if(s==="button")return this.children.filter(c=>c.tag==="button");const m=s.match(/^\[data-station="(\d+)"\]$/);return m?this.children.filter(c=>c.dataset.station===m[1]):[]}
  querySelector(s){return s.startsWith("#")?this.children.find(e=>e.attrs.id===s.slice(1)):this.querySelectorAll(s)[0]}
  focus(){globalThis.focused=this}
}
function setup(id){
  const root=new Element("document");root.innerHTML=html;const all=()=>[...root.children,...root.children.flatMap(a=>a.children)];
  globalThis.document={
    getElementById:id=>all().find(e=>e.attrs.id===id),
    querySelector:s=>{const m=s.match(/^input\[name="([^"]+)"\]:checked$/);return m?all().find(e=>e.tag==="input"&&e.attrs.name===m[1]&&e.checked):null}
  };
  globalThis.location={search:"?case="+id,href:"https://example.test/labs/?case="+id};
  globalThis.history={replaceState(){}};
  globalThis.confirm=()=>true;const mem=new Map();
  globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
  const get=id=>document.getElementById(id);
  const pick=(name,v)=>{const a=all().filter(e=>e.tag==="input"&&e.attrs.name===name);for(const e of a)e.checked=e.value===String(v)};
  const change=(id,val)=>{get(id).value=String(val);get(id).onchange({target:get(id)})};
  const click=id=>{const el=get(id);assert.ok(el,"Missing control "+id);assert.ok(!el.disabled,"Disabled control "+id);el.onclick()};
  return {get,pick,change,click,mem};
}
for(const id of Object.keys(CASES)) test(id+" UI handlers: baseline, movement, virtual equipment, confounding, revision and exit check",async()=>{
  const {get,pick,change,click,mem}=setup(id);
  await import("../labs/casework.mjs?test="+id);
  assert.match(get("title").textContent,/Osmosis|Enzymes|Watershed/);
  assert.equal(mem.has(STORE_KEY),false);
  click("hint");assert.match(get("rx").textContent,/baseline/);
  click("submit-pre");assert.match(get("rx").textContent,/every practice/);
  LEARNING[id].pre.forEach((q,i)=>pick("pre"+i,(q.correct+1)%3));click("submit-pre");
  assert.equal(mem.has(STORE_KEY),false);
  get("track-local").onchange({target:{checked:true}});
  assert.ok(mem.has(STORE_KEY));
  pick("prediction",1);click("savePrediction");
  assert.equal(get("trialCount").textContent,"0 trials");
  click("equipment-3");click("collect");assert.match(get("rx").textContent,/before measuring/);assert.equal(get("trialCount").textContent,"0 trials");
  click("equipment-0");
  const trial=()=>{for(let i=0;i<4;i++){click("equipment-"+i);click("collect")}};
  for(const level of CASES[id].levels){change("level",level);for(let i=0;i<3;i++)trial()}
  assert.equal(get("trialCount").textContent,"9 trials");
  click("hint");assert.match(get("rx").textContent,/equipment/);
  change("control",CASES[id].controls[0]);assert.match(get("rx").textContent,/confound/);trial();
  click("analyze");assert.equal(get("conclude").disabled,true);
  click("more");click("remove");change("control",CASES[id].defaultControl);click("analyze");
  assert.equal(get("conclude").disabled,false);click("conclude");
  pick("claim",1);pick("evidence",0);click("submitClaim");
  assert.match(get("rx").textContent,/Not yet/);
  pick("claim",0);click("submitClaim");
  assert.match(get("task").innerHTML,/Evidence accepted/);
  LEARNING[id].post.forEach((q,i)=>pick("post"+i,q.correct));click("submit-post");
  assert.match(get("task").innerHTML,/Investigation complete/);
  const saved=JSON.parse(mem.get(STORE_KEY));assert.equal(saved.length,1);assert.equal(saved[0].completed,true);assert.equal(saved[0].pre,0);assert.equal(saved[0].post,3);assert.equal(saved[0].trials,9);assert.equal(saved[0].firstCheckCorrect,false);assert.ok(saved[0].moves>25);assert.equal(saved[0].procedureErrors,1);
  assert.equal(get("csv").disabled,false);assert.equal(get("json").disabled,false);
  get("stations").listeners.keydown({key:"ArrowLeft",preventDefault(){}});
  assert.match(get("task").innerHTML,/Analyze your data/);
  click("reset");assert.equal(get("trialCount").textContent,"0 trials");assert.equal(JSON.parse(mem.get(STORE_KEY)).length,2);
});
