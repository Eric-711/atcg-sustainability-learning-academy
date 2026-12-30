import {LEARNING,CASE_IDS} from "./learning-catalog.mjs";
import {WORLDS,STORE_KEY,readLedger,parseBundle,upsertRecord,aggregate,bundle,metricsCSV} from "./telemetry.mjs";
import {demoRecords} from "./demo-records.mjs";
import {pilotConfigured,pilotRequest} from "./pilot-client.mjs";
import {downloadText} from "./tracking-client.mjs";
const $=id=>document.getElementById(id);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const label=x=>LEARNING[x]?.title||({math:"Math",science:"Science world",reading:"Reading and writing",history:"History",geography:"Geography",coding:"Coding",arts:"Art and music",health:"Health and life skills"}[x]??x);
const pct=n=>n===null?"—":n+"%";
const num=n=>n===null?"—":String(n);
const sources={local:"Device history",import:"Imported bundles",synthetic:"Synthetic demonstration",pilot:"Pilot assignment"};
let source="local",imported=[],pilotRecords=[],teacher=null,currentAssignment=null,assigned=[],pilotMode=null;
function deviceData(){try{return readLedger(localStorage)}catch{return []}}
function data(){return source==="local"?deviceData():source==="import"?imported:source==="synthetic"?demoRecords():pilotRecords}
function choose(s){
 source=s;
 for(const [id,key] of [["local","local"],["import","import"],["synthetic","synthetic"],["pilot-source","pilot"]])$(id).setAttribute("aria-pressed",String(s===key));
 $("record-kind").value=s==="synthetic"||s==="pilot"&&pilotMode==="synthetic-demo"?"synthetic-demo":"practice";
 render();
}
const selection=()=>({kind:$("kind").value,band:$("band").value,recordKind:$("record-kind").value});
const selected=()=>data().filter(r=>{const f=selection();return(f.kind==="all"||r.kind===f.kind)&&(f.band==="all"||r.band===f.band)&&r.recordKind===f.recordKind});
function render(){
 const a=aggregate(data(),selection()),t=a.total;
 $("source-note").textContent=sources[source]+" · "+t.runs+" matching run summary(s). "+(a.recordKind==="synthetic-demo"?"Fictional QA data — not student results.":"Practice evidence only; no distinct learner count.");
 const cards=[
 ["Run summaries",t.runs,"All statuses; different runs may be from one person."],
 ["Completed",pct(t.completionRate),t.completed+" / "+t.runs+" runs"],
 ["First-check success",pct(t.firstTryRate),t.firstCheckRuns+" runs with a claim/check"],
 ["Paired check gain",t.meanGain===null?"—":(t.meanGain>=0?"+":"")+t.meanGain+"/3",t.paired+" paired practice runs"],
 ["Hints used",t.hints,"Scripted tutoring prompts"],
 ["Navigation moves",t.moves,"Recorded in-game movement"],
 ["Virtual trial measurements",t.trials,"Synthetic lab measurements only"],
 ["Confounded lab runs",t.confoundedRuns,t.procedureErrors+" procedure errors recorded"]
 ];
 $("metrics").innerHTML=cards.map(([title,value,note])=>`<article class="metric-card"><span>${esc(title)}</span><strong>${esc(value)}</strong><span>${esc(note)}</span></article>`).join("");
 $("activityTable").innerHTML=a.rows.length?`<table><thead><tr><th>Activity / band</th><th>Curriculum connection</th><th>Runs</th><th>Complete</th><th>First check</th><th>Hints</th><th>Stages*</th></tr></thead><tbody>${a.rows.map(r=>`<tr><td><strong>${esc(label(r.activity))}</strong><br><small>${esc(r.band)}</small></td><td>${esc(r.standard)}<br><small>${esc(r.alignment)}</small></td><td>${r.runs}</td><td>${r.completed} / ${r.runs}</td><td>${pct(r.firstTryRate)}</td><td>${r.hints}</td><td>${r.stageCoverage===null?"—":r.stageCoverage+"/3"}</td></tr>`).join("")}</tbody></table><p class="note">*Distinct stages completed across the selected runs, not individual mastery.</p>`:'<p class="note">No matching evidence. Play a case with optional tracking, import a bundle, or inspect the fictional demonstration.</p>';
 $("knowledge").innerHTML=t.paired===0?'<p class="note">No paired before/after scores.</p>':`<div class="knowledge-row"><p><span>Before check mean</span><strong>${num(t.meanPre)} / 3</strong></p><div class="bar"><i style="width:${t.meanPre/3*100}%"></i></div><p><span>After check mean</span><strong>${num(t.meanPost)} / 3</strong></p><div class="bar after"><i style="width:${t.meanPost/3*100}%"></i></div><p><span>Paired runs</span><strong>${t.paired}</strong></p><p><span>Mean change (points)</span><strong>${t.meanGain>=0?"+":""}${num(t.meanGain)} / 3</strong></p></div>`;
 for(const id of ["csv","json","report"])$(id).disabled=!t.runs;
}
$("standards").innerHTML=Object.values(LEARNING).map(l=>`<article class="standard-card"><h3>${esc(l.title)}</h3><a href="${l.source}" target="_blank" rel="noopener noreferrer">${esc(l.code)} · NC DPI</a><p><strong>${esc(l.alignment)}</strong></p><p>${esc(l.scope)}</p><p>${esc(l.skill)}</p></article>`).join("");
$("local").onclick=()=>choose("local");$("import").onclick=()=>choose("import");$("synthetic").onclick=()=>choose("synthetic");$("pilot-source").onclick=()=>choose("pilot");
for(const id of ["kind","band","record-kind"])$(id).onchange=render;
$("files").onchange=async()=>{try{let next=imported;for(const file of $("files").files){if(file.size>1500000)throw Error("File too large.");for(const r of parseBundle(await file.text()))next=upsertRecord(next,r)}imported=next;choose("import")}catch(e){$("source-note").textContent="Import rejected: "+e.message}finally{$("files").value=""}};
$("clear-import").onclick=()=>{imported=[];choose("import");$("source-note").textContent="Imported records cleared from this tab."};
$("clear-local").onclick=()=>{if(confirm("Erase this browser's locally saved run summaries?")){try{localStorage.removeItem(STORE_KEY);choose("local");$("source-note").textContent="Device history erased."}catch{$("source-note").textContent="Device history could not be cleared."}}};
$("csv").onclick=()=>downloadText("atcg-practice-metrics.csv",metricsCSV(selected()),"text/csv;charset=utf-8");
$("json").onclick=()=>downloadText("atcg-practice-bundle.json",bundle(selected()));
$("report").onclick=()=>downloadText("atcg-evaluation-summary.json",JSON.stringify({source:sources[source],assignmentId:source==="pilot"?currentAssignment:null,summary:aggregate(data(),selection()),limitations:["Run summaries are not unique student counts.","Pre/post checks are original but unvalidated and not equated.","Model measurements are simulated.","No comparison group or causal effect estimate.","Only selected records and paired checks are included."]},null,2));
const status=s=>$("pilot-status").textContent=s;
function assignmentFields(){
 const kind=$("assign-kind").value,v=kind==="lab"?CASE_IDS:kind==="world"?WORLDS:[];
 $("assign-activity").innerHTML='<option value="all">All selected activities</option>'+v.map(x=>`<option value="${x}">${esc(label(x))}</option>`).join("");
 if(kind==="lab")$("assign-band").value="high";$("assign-band").disabled=kind==="lab";
}
$("assign-kind").onchange=assignmentFields;assignmentFields();
async function refresh(){
 if(!teacher)return;
 try{const token=teacher,out=await pilotRequest("/teacher/assignments",token);if(token!==teacher)return;assigned=out.assignments;pilotMode=out.mode;
 $("assignments").innerHTML=assigned.length?assigned.map(a=>`<article class="assignment-row"><div><strong>${esc(a.scope.kind)} · ${esc(label(a.scope.activity))} · ${esc(a.scope.band)}</strong><br><small>${a.runs} run(s) · ${a.active?"Active":"Closed/expired"} · Expires ${new Date(a.expiresAt).toLocaleDateString("en-US",{timeZone:"UTC"})} UTC · ${esc(a.mode)}</small></div><div class="actions"><button data-action="report" data-id="${a.id}">Open report</button><button data-action="close" data-id="${a.id}" ${a.active?"":"disabled"}>Close</button><button data-action="delete" data-id="${a.id}">Erase</button></div></article>`).join(""):"<p>No assignments yet.</p>";
 $("assignments").querySelectorAll("button").forEach(b=>b.onclick=()=>assignmentAction(b.dataset.action,b.dataset.id));
 status("Connected as teacher · "+pilotMode+(pilotMode==="synthetic-demo"?" (QA only).":"."));
 }catch(e){status("Unable to refresh: "+e.message)}
}
async function assignmentAction(action,id){
 if(!teacher)return;
 try{
  if(action==="report"){const token=teacher,out=await pilotRequest("/teacher/assignments/"+id+"/report",token);if(token!==teacher)return;pilotRecords=out.records;currentAssignment=id;pilotMode=out.assignment.mode;$("pilot-source").disabled=false;choose("pilot");status("Assignment report loaded: "+pilotRecords.length+" run(s).");return}
  if(action==="close"&&!confirm("Close this assignment to future submissions?"))return;
  if(action==="delete"&&!confirm("Permanently erase this assignment and its saved runs?"))return;
  await pilotRequest("/teacher/assignments/"+id+(action==="close"?"/close":""),teacher,action==="close"?{}:undefined,action==="delete"?"DELETE":"POST");
  if(action==="delete"&&currentAssignment===id){pilotRecords=[];currentAssignment=null;$("pilot-source").disabled=true;choose("local")}
  await refresh();
 }catch(e){status("Unable to "+action+": "+e.message)}
}
if(!pilotConfigured()){$("connect").disabled=true;$("teacher-token").disabled=true;status("No pilot endpoint is configured. Use device history, imports or the synthetic demo.")}
$("connect").onclick=async()=>{const token=$("teacher-token").value.trim();$("connect").disabled=true;try{await pilotRequest("/teacher/assignments",token);teacher=token;$("teacher-token").value="";$("teacher-token").disabled=true;$("disconnect").disabled=false;$("pilot-controls").hidden=false;await refresh()}catch(e){status("Connection failed: "+e.message);$("connect").disabled=false}};
function dismissToken(){$("assignment-token").value="";$("assignment-token").type="password";$("new-token").hidden=true}
$("disconnect").onclick=()=>{teacher=null;assigned=[];pilotRecords=[];currentAssignment=null;pilotMode=null;dismissToken();$("connect").disabled=false;$("teacher-token").disabled=false;$("disconnect").disabled=true;$("pilot-controls").hidden=true;$("pilot-source").disabled=true;choose("local");status("Disconnected.")};
$("create").onclick=async()=>{if(!teacher)return;const payload={scope:{kind:$("assign-kind").value,activity:$("assign-activity").value,band:$("assign-band").value},ttlDays:Number($("assign-ttl").value)};$("create").disabled=true;try{const token=teacher,out=await pilotRequest("/teacher/assignments",token,payload);if(token!==teacher)return;$("new-token").hidden=false;$("assignment-token").type="password";$("assignment-token").value=out.token;await refresh();status("Assignment created. Save the token privately; it cannot be recovered.")}catch(e){status("Create failed: "+e.message)}finally{$("create").disabled=false}};
$("reveal-token").onclick=()=>{$("assignment-token").type=$("assignment-token").type==="password"?"text":"password"};
$("hide-token").onclick=dismissToken;$("refresh").onclick=refresh;
choose("local");
