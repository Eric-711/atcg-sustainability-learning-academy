// Minimal DOM harness: executes the real UI handlers without a browser dependency.
// This is not a rendering, accessibility, touch or screen-reader test.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {CASES} from "../labs/model.mjs";
const html=readFileSync(new URL("../labs/index.html",import.meta.url),"utf8");
class Element{
  constructor(tag,attrs={},parent=null){this.tag=tag;this.attrs=attrs;this.parent=parent;this.children=[];this.textContent="";this.value=attrs.value??"";this.checked="checked" in attrs;this.disabled="disabled" in attrs;this.dataset={};this.listeners={};for(const[k,v]of Object.entries(attrs))if(k.startsWith("data-"))this.dataset[k.slice(5)]=v}
  set innerHTML(s){this._html=s;this.children=[];for(const match of s.matchAll(/<([a-z][\w-]*)(\s[^<>]*?)?>/gi)){const a={};for(const x of (match[2]||"").matchAll(/([\w-]+)(?:="([^"]*)"|='([^']*)')?/g))a[x[1]]=x[2]??x[3]??"";this.children.push(new Element(match[1],a,this))}}
  get innerHTML(){return this._html||""}
  setAttribute(k,v){this.attrs[k]=String(v)}
  addEventListener(type,fn){this.listeners[type]=fn}
  querySelectorAll(s){if(s==="button")return this.children.filter(c=>c.tag==="button");const m=s.match(/^\[data-station="(\d+)"\]$/);return m?this.children.filter(c=>c.dataset.station===m[1]):[]}
  querySelector(s){return this.querySelectorAll(s)[0]}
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
  globalThis.confirm=()=>true;
  const get=id=>document.getElementById(id);
  const pick=(name,v)=>{const a=all().filter(e=>e.tag==="input"&&e.attrs.name===name);for(const e of a)e.checked=e.value===String(v)};
  const change=(id,val)=>{get(id).value=String(val);get(id).onchange({target:get(id)})};
  const click=id=>{const el=get(id);assert.ok(el,"Missing control "+id);assert.ok(!el.disabled,"Disabled control "+id);el.onclick()};
  return {get,pick,change,click};
}
for(const id of Object.keys(CASES)) test(id+" UI handlers: prediction, repeated trials, control correction, evidence revision, keyboard",async()=>{
  const {get,pick,change,click}=setup(id);
  await import("../labs/casework.mjs?test="+id);
  assert.match(get("title").textContent,/Osmosis|Enzymes|Watershed/);
  pick("prediction",1);click("savePrediction");
  assert.equal(get("trialCount").textContent,"0 trials");
  for(const level of CASES[id].levels){change("level",level);for(let i=0;i<3;i++)click("collect")}
  assert.equal(get("trialCount").textContent,"9 trials");
  change("control",CASES[id].controls[0]);assert.match(get("rx").textContent,/confound/);click("collect");
  click("analyze");assert.equal(get("conclude").disabled,true);
  click("more");click("remove");change("control",CASES[id].defaultControl);click("analyze");
  assert.equal(get("conclude").disabled,false);click("conclude");
  pick("claim",1);pick("evidence",0);click("submitClaim");
  assert.match(get("rx").textContent,/Not yet/);
  pick("claim",0);click("submitClaim");
  assert.match(get("task").innerHTML,/Investigation complete/);
  assert.equal(get("csv").disabled,false);assert.equal(get("json").disabled,false);
  get("stations").listeners.keydown({key:"ArrowLeft",preventDefault(){}});
  assert.match(get("task").innerHTML,/Analyze your data/);
  click("reset");assert.equal(get("trialCount").textContent,"0 trials");
});
