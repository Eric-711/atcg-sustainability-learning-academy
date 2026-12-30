import {CASE_IDS,LEARNING,CATALOG_VERSION} from "./learning-catalog.mjs";
export const TRACKING_SCHEMA="atcg-practice-2";
export const MAX_RECORDS=500;
export const STORE_KEY="atcg-practice-ledger-v2";
export const WORLDS=["math","science","reading","history","geography","coding","arts","health"];
export const BANDS=["elementary","middle","high"];
const fields={schema:v=>v===TRACKING_SCHEMA,runId:v=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v),revision:v=>int(v,1,100000),kind:v=>["lab","world"].includes(v),
 activity:v=>typeof v==="string"&&v.length<=40,band:v=>BANDS.includes(v),stage:v=>v===null||int(v,0,2),origin:v=>["academy","gamehub"].includes(v),
 recordKind:v=>["practice","synthetic-demo"].includes(v),completed:v=>typeof v==="boolean",checks:v=>int(v,0,9999),correctChecks:v=>int(v,0,9999),firstCheckCorrect:v=>v===null||typeof v==="boolean",
 hints:v=>int(v,0,9999),moves:v=>int(v,0,9999),trials:v=>int(v,0,60),removedTrials:v=>int(v,0,9999),procedureErrors:v=>int(v,0,9999),
 controlConsistent:v=>typeof v==="boolean",pre:v=>v===null||int(v,0,3),post:v=>v===null||int(v,0,3),activeSeconds:v=>int(v,0,3600),version:v=>typeof v==="string"&&/^[a-z0-9.-]{1,40}$/i.test(v)};
function int(v,min,max){return Number.isInteger(v)&&v>=min&&v<=max}
export function validateRecord(input){
 if(!input||typeof input!=="object"||Array.isArray(input)||Object.keys(input).length!==Object.keys(fields).length||Object.keys(input).some(k=>!Object.hasOwn(fields,k)))throw new Error("Unexpected or missing record fields.");
 for(const [k,valid] of Object.entries(fields))if(!valid(input[k]))throw new Error("Invalid field: "+k);
 if(input.correctChecks>input.checks||input.checks===0&&input.firstCheckCorrect!==null||input.checks>0&&input.firstCheckCorrect===null||input.firstCheckCorrect===true&&input.correctChecks===0)throw new Error("Inconsistent check data.");
 if(input.kind==="lab"){
   if(!CASE_IDS.includes(input.activity)||input.band!=="high"||input.stage!==null||!["casework-1.0","casework-2.0"].includes(input.version))throw new Error("Invalid lab activity/version.");
   if(input.post!==null&&input.pre===null||input.completed&&(!input.controlConsistent||input.trials<9||input.correctChecks<1||input.pre===null||input.post===null))throw new Error("Incomplete lab evidence.");
 }else if(!WORLDS.includes(input.activity)||input.stage===null||input.pre!==null||input.post!==null||input.trials!==0||input.removedTrials!==0||input.procedureErrors!==0||input.version!=="worlds-2.1")throw new Error("Invalid world activity.");
 else if(input.completed&&input.correctChecks<1)throw new Error("Incomplete world evidence.");
 return Object.fromEntries(Object.keys(fields).map(k=>[k,input[k]]));
}
export const newRunId=()=>{if(!globalThis.crypto?.randomUUID)throw new Error("Secure context required for tracking.");return globalThis.crypto.randomUUID()};
export function blankRecord({kind,activity,band="high",stage=null,origin="academy",recordKind="practice",runId=newRunId(),version=kind==="lab"?"casework-2.0":"worlds-2.1"}){
 return validateRecord({schema:TRACKING_SCHEMA,runId,revision:1,kind,activity,band,stage,origin,recordKind,completed:false,checks:0,correctChecks:0,firstCheckCorrect:null,hints:0,moves:0,trials:0,removedTrials:0,procedureErrors:0,controlConsistent:false,pre:null,post:null,activeSeconds:0,version});
}
const cap=(n,max=9999)=>Math.max(0,Math.min(max,Math.round(Number(n)||0)));
export function snapshotLab(record,state,{pre=null,post=null,seconds=0}={}){
 const events=state.events, checks=events.filter(e=>e.type==="claim_submitted");
 const controls=new Set(state.trials.map(t=>t.control));
 return validateRecord({...record,revision:record.revision+1,trials:state.trials.length,
  completed:state.claim?.complete===true&&pre!==null&&post!==null,checks:cap(checks.length),correctChecks:cap(checks.filter(e=>e.claimCorrect&&e.evidenceCorrect).length),firstCheckCorrect:checks.length?checks[0].claimCorrect&&checks[0].evidenceCorrect:null,
  hints:cap(events.filter(e=>e.type==="coach_hint").length),moves:cap(events.filter(e=>e.type==="movement"||e.type==="equipment_move").length),
  removedTrials:cap(events.filter(e=>e.type==="trial_removed").length),procedureErrors:cap(events.filter(e=>e.type==="procedure_error").length),
  controlConsistent:controls.size===1,pre,post,activeSeconds:cap(seconds,3600)});
}
export function worldEvent(record,type,seconds=0){
 const r={...record,revision:record.revision+1,activeSeconds:cap(seconds,3600)};
 if(type==="retry"||type==="success"){r.checks=cap(r.checks+1);if(r.firstCheckCorrect===null)r.firstCheckCorrect=type==="success";}
 if(type==="success"){r.correctChecks=cap(r.correctChecks+1);r.completed=true;}
 if(type==="hint")r.hints=cap(r.hints+1);
 if(type==="move")r.moves=cap(r.moves+1);
 return validateRecord(r);
}
export function upsertRecord(records,input){
 const clean=validateRecord(input),prior=records.find(r=>r.runId===clean.runId);
 if(prior){
   for(const k of ["kind","activity","band","stage","origin","recordKind","version"])if(prior[k]!==clean[k])throw new Error("Run identity changed.");
   if(clean.revision<=prior.revision)return records.slice();
 }
 const next=records.filter(r=>r.runId!==clean.runId);next.push(clean);
 return next.slice(-MAX_RECORDS);
}
export function readLedger(storage){
 try{const parsed=JSON.parse(storage.getItem(STORE_KEY)||"[]");if(!Array.isArray(parsed))return [];return parsed.slice(-MAX_RECORDS).reduce((a,v)=>{try{return upsertRecord(a,v)}catch{return a}},[])}catch{return []}
}
export function writeLedger(storage,record){
 // Device storage is invoked only after explicit opt-in. Browser quota/storage failures are surfaced.
 const next=upsertRecord(readLedger(storage),record);storage.setItem(STORE_KEY,JSON.stringify(next));return next;
}
export function parseBundle(text){
 if(typeof text!=="string"||text.length>1500000)throw new Error("Bundle too large.");
 const data=JSON.parse(text);if(!data||Object.keys(data).some(k=>!["schema","records","notice"].includes(k))||data.schema!==TRACKING_SCHEMA||!Array.isArray(data.records)||data.records.length>MAX_RECORDS)throw new Error("Unsupported evidence bundle.");
 return data.records.reduce((acc,r)=>upsertRecord(acc,r),[]);
}
export function bundle(records){return JSON.stringify({schema:TRACKING_SCHEMA,notice:"Anonymous run summaries; practice evidence, not validated assessment data.",records:records.map(validateRecord)},null,2)}
const rate=(n,d)=>d?Math.round(100*n/d):null;
const mean=values=>values.length?Math.round(values.reduce((s,v)=>s+v,0)/values.length*100)/100:null;
export function aggregate(records,{kind="all",band="all",recordKind="practice"}={}){
 const selected=records.map(validateRecord).filter(r=>(kind==="all"||r.kind===kind)&&(band==="all"||r.band===band)&&r.recordKind===recordKind);
 const rows=new Map(),overall={runs:selected.length,complete:0,checks:0,correctChecks:0,first:0,firstTotal:0,hints:0,moves:0,trials:0,paired:0,gains:[],preScores:[],postScores:[],active:[],confoundedRuns:0,procedureErrors:0};
 const add=(v,r)=>{v.complete+=Number(r.completed);v.checks+=r.checks;v.correctChecks+=r.correctChecks;v.first+=Number(r.firstCheckCorrect===true);v.firstTotal+=Number(r.firstCheckCorrect!==null);v.hints+=r.hints;v.moves+=r.moves;v.trials+=r.trials;v.procedureErrors+=r.procedureErrors;v.confoundedRuns+=Number(r.kind==="lab"&&r.trials>0&&!r.controlConsistent);v.active.push(r.activeSeconds);if(r.pre!==null&&r.post!==null){v.paired++;v.gains.push(r.post-r.pre);v.preScores.push(r.pre);v.postScores.push(r.post)}};
 for(const r of selected){const k=r.kind==="lab"?r.activity:r.activity+"-"+r.band;const item=rows.get(k)||{activity:r.activity,kind:r.kind,band:r.band,runs:0,complete:0,checks:0,correctChecks:0,first:0,firstTotal:0,hints:0,moves:0,trials:0,paired:0,gains:[],preScores:[],postScores:[],active:[],confoundedRuns:0,procedureErrors:0,stages:new Set()};item.runs++;if(r.completed&&r.stage!==null)item.stages.add(r.stage);add(item,r);add(overall,r);rows.set(k,item)}
 const finish=v=>({runs:v.runs,completed:v.complete,completionRate:rate(v.complete,v.runs),firstTryRate:rate(v.first,v.firstTotal),responseAccuracy:rate(v.correctChecks,v.checks),checks:v.checks,firstCheckRuns:v.firstTotal,hints:v.hints,moves:v.moves,trials:v.trials,paired:v.paired,meanPre:mean(v.preScores),meanPost:mean(v.postScores),meanGain:mean(v.gains),meanActiveSeconds:mean(v.active),confoundedRuns:v.confoundedRuns,procedureErrors:v.procedureErrors});
 return {catalogVersion:CATALOG_VERSION,recordKind,total:finish(overall),rows:[...rows.values()].map(v=>({activity:v.activity,kind:v.kind,band:v.band,standard:v.kind==="lab"?LEARNING[v.activity].code:"Pending verified mapping",alignment:v.kind==="lab"?LEARNING[v.activity].alignment:"Practice skill only",stageCoverage:v.kind==="world"?v.stages.size:null,...finish(v)}))};
}
export function metricsCSV(records){
 const safe=v=>'"'+String(v??"").replaceAll('"','""')+'"';
 const keys=Object.keys(fields);
 return [keys,...records.map(r=>{const v=validateRecord(r);return keys.map(k=>v[k])})].map(row=>row.map(safe).join(",")).join("\r\n")+"\r\n";
}
