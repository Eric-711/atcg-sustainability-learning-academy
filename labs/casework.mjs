import {CASES,MIN_REPLICATES,newSession,move,predict,resetEquipment,visitEquipment,operateEquipment,recordCoachHint,removeLast,summarize,readiness,evaluateClaim,comparisonOptions,trialsCSV} from "./model.mjs";
import {LEARNING,scoreCheck,describeStandard} from "./learning-catalog.mjs";
import {blankRecord,snapshotLab} from "./telemetry.mjs";
import {activeClock,createTrackingController} from "./tracking-client.mjs";
const $=id=>document.getElementById(id);
const names=["Brief & predict","Experiment","Analyze data","Claim & evidence"];
const params=new URLSearchParams(location.search);
const caseId=Object.hasOwn(CASES,params.get("case"))?params.get("case"):"osmosis";
const fromGameHub=params.get("from")==="gamehub"||location.pathname?.includes("/science-casework/");
if(fromGameHub){
  $("homeLink").href="/science-evidence";
  $("homeLink").textContent="← Game Hub Science Evidence";
}
let state=newSession(caseId),level=CASES[caseId].levels[0],control=CASES[caseId].defaultControl,rx="",hintCount=0;
let pre=null,post=null,clock=activeClock(),record=null;
const tracking=createTrackingController($("tracking"));
const c=()=>CASES[state.caseId],lesson=()=>LEARNING[state.caseId];
function beginRecord(){pre=null;post=null;clock=activeClock();try{record=blankRecord({kind:"lab",activity:state.caseId,origin:fromGameHub?"gamehub":"academy"})}catch{record=null}}
function capture(){if(record){record=snapshotLab(record,state,{pre,post,seconds:clock.tick()});tracking.update(record)}}
beginRecord();
if(typeof document.addEventListener==="function")document.addEventListener("visibilitychange",()=>clock.pause());
const notify=message=>{rx=message;$("rx").textContent=message};
const esc=s=>String(s??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const announce=(message)=>{render();notify(message);capture()};
const order=()=>state.caseId==="osmosis"?[1,0,2]:state.caseId==="enzyme"?[2,1,0]:[0,2,1];
const options=(name,items,value=null,ordering=order())=>ordering.map(i=>`<label class="choice"><input type="radio" name="${name}" value="${i}" ${i===value?"checked":""}><span>${esc(items[i])}</span></label>`).join("");
const chosen=name=>{const el=document.querySelector(`input[name="${name}"]:checked`);return el?Number(el.value):null};
const createOpts=(values,selected,unit)=>values.map(v=>`<option value="${v}" ${v===selected?"selected":""}>${v} ${esc(unit)}</option>`).join("");
const condition=t=>`${t} ${c().unit}`;
function station(n,source="button"){
  state=move(state,n,source);hintCount=0;
  const r=readiness(state);
  announce([
    "Start with a prediction. A wrong prediction is allowed; the measurements will test it.",
    state.prediction===null?"Choose a prediction at the briefing station before collecting measurements.":"Change the condition, keep the control consistent, and collect "+MIN_REPLICATES+" or more trials at each level.",
    r.ready?"Compare the condition means. Look for a change or pattern before submitting your claim.":"The graph updates as evidence comes in. Avoid conclusions until all conditions meet the evidence requirement.",
    r.ready?"Choose a claim and the measured comparison that supports it.":"Collect enough evidence with consistent controls before submitting a claim."
  ][n]);
}
function selectCase(id) {
  if(id===state.caseId)return;
  if((state.trials.length||state.prediction!==null||pre!==null)&&!confirm("Switch cases? Export first if you want to keep this practice session."))return;
  state=newSession(id);level=c().levels[0];control=c().defaultControl;hintCount=0;beginRecord();
  const url=new URL(location.href);url.searchParams.set("case",id);history.replaceState(null,"",url);
  announce("New case. Make a prediction, then collect repeated measurements.");
}
function trialTable(){
  if(!state.trials.length)return '<p class="monitor">No measurements yet. Collect one trial using the virtual instrument.</p>';
  const rows=state.trials.slice().reverse().map(t=>`<tr><td>${t.trial}</td><td>${condition(t.level)}</td><td>${t.control} ${c().controlUnit}</td><td>${esc(t.detail)}</td><td><strong>${t.value} ${esc(c().outcomeUnit)}</strong></td></tr>`).join("");
  return `<div class="table-wrap"><table><thead><tr><th>Trial</th><th>Condition</th><th>Control</th><th>${esc(c().detail)}</th><th>${esc(c().outcome)}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function chart(){
  const rows=summarize(state),[min,max]=c().range,zero=(0-min)/(max-min)*100;
  return `<section class="chart" aria-label="Mean results by condition"><h3>Mean ${esc(c().outcome.toLowerCase())} (${esc(c().outcomeUnit)})</h3>${rows.map(r=>{
    const end=r.mean===null?zero:Math.max(0,Math.min(100,(r.mean-min)/(max-min)*100));
    return `<div class="chart-row"><span>${condition(r.level)}</span><div class="chart-track" aria-hidden="true"><span class="chart-zero" style="left:${zero}%"></span>${r.mean===null?"":`<span class="chart-bar ${r.mean<0?"negative":""}" style="left:${Math.min(zero,end)}%;width:${Math.abs(zero-end)}%"></span>`}</div><span class="chart-value">${r.mean===null?"—":r.mean+" "+esc(c().outcomeUnit)}</span></div>`;
  }).join("")}<small class="note">Scale: ${min} to ${max} ${esc(c().outcomeUnit)} · Center line = zero where applicable</small></section>
  <div class="table-wrap"><table><thead><tr><th>Condition</th><th>Trials</th><th>Mean</th><th>Min</th><th>Max</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${condition(r.level)}</td><td>${r.n}</td><td>${r.mean??"—"}</td><td>${r.min??"—"}</td><td>${r.max??"—"}</td></tr>`).join("")}</tbody></table></div>`;
}
function readinessText(){
  const r=readiness(state),missing=r.missing.map(a=>condition(a.level)+" ("+(MIN_REPLICATES-a.n)+" more)").join(", ");
  return r.ready?"<p class='ok'>Evidence ready: repeated measurements at each condition, one consistent control.</p>":
    `<p class="error">${state.prediction===null?"Make a prediction first. ":""}${missing?"Collect: "+esc(missing)+". ":""}${state.trials.length&&!r.consistent?"Control values differ. Remove inconsistent recent trials or start fresh to make a fair comparison.":""}</p>`;
}
function checkForm(form){
  const items=lesson()[form],title=form==="pre"?"Before the investigation":"After the investigation";
  const score=form==="pre"?pre:post;
  if(score!==null)return `<div class="ok"><strong>${title}: ${score}/3</strong><p class="note">${form==="pre"?"Baseline is saved. Now investigate; an incorrect prediction is allowed.":"This is a first-response practice score, not a formal grade."}</p></div>`;
  return `<section class="check-form"><h3>${title}</h3><p class="note">Original practice check. Answer each item once; scores are only descriptive.</p>${items.map((q,i)=>`<fieldset><legend>${i+1}. ${esc(q.prompt)}</legend><div class="choices">${options(form+i,q.choices,null,[0,1,2])}</div></fieldset>`).join("")}<button class="primary" id="submit-${form}">Submit ${form==="pre"?"baseline":"exit check"}</button></section>`;
}
function submitCheck(form){
 const answers=lesson()[form].map((_,i)=>chosen(form+i));
 if(answers.includes(null))return notify("Choose one answer for every practice question.");
 const score=scoreCheck(state.caseId,form,answers);
 if(form==="pre")pre=score;else post=score;
 announce(form==="pre"?"Baseline recorded. Now make a prediction and explore the equipment.":"Investigation complete. Exit check recorded. Your summary is available; practice scores are not a formal grade.");
 if(form==="post")tracking.finish();
}
function equipmentMarkup(){
 const e=state.equipment||{step:0,position:0},steps=lesson().equipment;
 const sceneX=e.position/3*100,sceneY=({osmosis:0,enzyme:50,watershed:100})[state.caseId];
 return `<section class="equipment-workflow"><h3>Move around the ${state.caseId==="watershed"?"field site":"bench"}</h3><p class="note">Select a location (or use the arrow keys while on a location). Operate each instrument in sequence. No physical handling is required.</p><div class="equipment-map" id="equipment-map" aria-label="Virtual equipment locations">${steps.map((s,i)=>`<button type="button" id="equipment-${i}" aria-pressed="${e.position===i}"><span>${i+1}</span> ${esc(s.location)}<small>${i<e.step?"✓ Complete":esc(s.tool)}</small></button>`).join("")}</div><div class="equipment-photo" role="img" aria-label="Illustrative virtual equipment: ${esc(steps[e.position].tool)}" style="background-position:${sceneX}% ${sceneY}%"></div><div class="equipment-read"><strong>${esc(steps[e.position].location)}</strong><p>${esc(steps[e.position].visit)}</p><p class="note">Next required: ${esc(steps[e.step].action)}</p></div><div class="actions"><button class="primary" id="collect" ${state.prediction===null||post!==null?"disabled":""}>${esc(steps[e.position].action)}</button></div></section>`;
}
function renderTask(){
  const task=$("task"),r=readiness(state),last=state.trials.at(-1);
  if(state.station===0){
    task.innerHTML=`<h2 id="taskTitle">Your investigation</h2><p><strong>${esc(c().question)}</strong></p><p>Role: ${esc(c().role)} · ${esc(c().setting)}</p><p class="monitor">${esc(c().equipment)}</p><p class="note"><a href="${lesson().source}" target="_blank" rel="noopener noreferrer">${esc(describeStandard(state.caseId))}</a> — ${esc(lesson().scope)}</p>${checkForm("pre")}${pre!==null?`<fieldset><legend>Make a prediction</legend><div class="choices">${options("prediction",c().predictions,state.prediction)}</div></fieldset><div class="actions"><button class="primary" id="savePrediction" ${post!==null?"disabled":""}>Save prediction & begin</button></div>`:""}`;
    if(pre===null){$("submit-pre").onclick=()=>submitCheck("pre")}
    else $("savePrediction").onclick=()=>{const v=chosen("prediction");if(v===null)return notify("Select a prediction before beginning.");state=predict(state,v);state=resetEquipment(state,level,control);station(1)};
  }else if(pre===null||state.prediction===null){
    task.innerHTML='<h2 id="taskTitle">Complete the briefing first</h2><p>Record your baseline and prediction before the virtual experiment.</p><button class="primary" id="brief">Go to briefing</button>';
    $("brief").onclick=()=>station(0);
  }else if(state.station===1){
    const display=last?last.value+" "+c().outcomeUnit:"—";
    const percent=last?Math.max(0,Math.min(100,(last.value-c().range[0])/(c().range[1]-c().range[0])*100)):0;
    task.innerHTML=`<h2 id="taskTitle">Run a virtual trial</h2><p>Change <strong>${esc(c().independent.toLowerCase())}</strong>. Keep <strong>${esc(c().control.toLowerCase())}</strong> consistent across trials.</p>
    <div class="controls"><label>${esc(c().independent)}<select id="level" ${post!==null?"disabled":""}>${createOpts(c().levels,level,c().unit)}</select></label><label>${esc(c().control)}<select id="control" ${post!==null?"disabled":""}>${createOpts(c().controls,control,c().controlUnit)}</select></label></div>
    ${equipmentMarkup()}<div class="instrument">${state.caseId==="osmosis"?'<div class="scale" aria-hidden="true"><div class="scale-tray"><i></i></div><div class="scale-body"><span>'+esc(last?last.detail.split(" → ")[1]+" g":"0.00 g")+'</span></div></div>':state.caseId==="watershed"?'<div class="catchment" aria-hidden="true"><div class="rain-lines"></div><div class="land"><div class="paved" style="width:'+level+'%"></div></div><div class="runoff" style="height:'+percent+'%"></div></div>':'<div class="device" aria-hidden="true"><span class="fluid" style="height:'+percent+'%"></span><span class="marks"></span></div>'}<div><small>Virtual readout · ${esc(c().outcome)}</small><div class="readout">${esc(display)}</div><small>${last?"Last recorded trial "+last.trial+", "+condition(last.level):"Run a trial to measure this condition."}</small></div></div>
    <div class="actions"><button id="remove" ${!last||post!==null?"disabled":""}>Undo last trial</button><button id="analyze">Analyze data →</button></div>${readinessText()}<h3>Recorded measurements</h3>${trialTable()}`;
    $("level").onchange=e=>{level=Number(e.target.value);state=resetEquipment(state,level,control);announce("Condition set to "+condition(level)+". Prepare equipment for a new trial.");$("level").focus()};
    $("control").onchange=e=>{control=Number(e.target.value);state=resetEquipment(state,level,control);announce(state.trials.length&&state.trials.some(t=>t.control!==control)?"Changing the control will confound your comparison. Keep one "+c().control.toLowerCase()+" value.":"Control set. Use the same value for all conditions.");$("control").focus()};
    const walk=i=>{state=visitEquipment(state,i);announce(lesson().equipment[i].visit);$("equipment-"+i).focus()};
    for(let i=0;i<4;i++)$("equipment-"+i).onclick=()=>walk(i);
    $("equipment-map").addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight"].includes(e.key))return;e.preventDefault();const i=Math.max(0,Math.min(3,(state.equipment?.position||0)+(e.key==="ArrowRight"?1:-1)));walk(i)});
    $("collect").onclick=()=>{try{
      const result=operateEquipment(state,level,control);state=result.state;
      const n=state.trials.filter(a=>a.level===level).length;
      announce(result.feedback+(result.measured?" "+(n>=MIN_REPLICATES?"Enough repeats for this condition. Try another condition.":(MIN_REPLICATES-n)+" more repeat(s) at this condition.")+(!readiness(state).consistent?" Control values differ; this is not a fair comparison.":""):""));
      $("collect").focus();
    }catch(e){notify(e.message)}};
    $("remove").onclick=()=>{state=removeLast(state);state=resetEquipment(state,level,control);announce("Last trial removed. The notebook and means have been updated.")};
    $("analyze").onclick=()=>station(2);
  }else if(state.station===2){
    task.innerHTML=`<h2 id="taskTitle">Analyze your data</h2><p>Compare the condition means and the spread of repeated measurements. A pattern is stronger when the comparison is fair.</p>${chart()}${readinessText()}<div class="actions"><button id="more">← Collect more trials</button><button class="primary" id="conclude" ${r.ready?"":"disabled"}>Build a claim →</button></div>`;
    $("more").onclick=()=>station(1);$("conclude").onclick=()=>station(3);
  }else{
    task.innerHTML=`<h2 id="taskTitle">Claim, evidence & reasoning</h2>${readinessText()}${chart()}<fieldset><legend>Which claim agrees with the modeled data?</legend><div class="choices">${options("claim",c().predictions,state.claim?.choice??null)}</div></fieldset><fieldset><legend>Which evidence best supports that claim?</legend><div class="choices">${options("evidence",comparisonOptions(state),state.claim?.evidence??null,[1,2,0])}</div></fieldset>
    ${state.claim?.complete?`<div class="ok"><strong>${post!==null?"Investigation complete":"Evidence accepted — complete the exit check"}</strong><p>${esc(c().concept)}</p><p><strong>Limitation:</strong> ${esc(c().limit)}</p></div>`:state.claim?`<p class="error">Revise your ${state.claim.claimCorrect?"evidence":state.claim.evidenceCorrect?"claim":"claim and evidence"}. Check the means, not only the last trial.</p>`:""}
    <div class="actions"><button id="submitClaim" class="primary" ${r.ready&&post===null?"":"disabled"}>Check claim & evidence</button><button id="backAnalysis">← Review data</button></div>${state.claim?.complete?checkForm("post"):""}`;
    $("submitClaim").onclick=()=>{const claim=chosen("claim"),evidence=chosen("evidence");try{state=evaluateClaim(state,claim,evidence);announce(state.claim.complete?"Evidence accepted. Read the reasoning and limitations, then complete the exit check.":"Not yet. Review the data pattern and use the appropriate comparison.")}catch(e){notify(e.message)}};
    if(state.claim?.complete&&post===null)$("submit-post").onclick=()=>submitCheck("post");
    $("backAnalysis").onclick=()=>station(2);
  }
}
function render(){
  const item=c();
  $("discipline").textContent=item.discipline+" · "+item.role;
  $("title").textContent=item.title;
  $("intro").textContent=item.intro;
  $("setting").textContent=item.setting;
  $("scene").className="scene "+state.caseId+" photo";
  $("scene").setAttribute("aria-label","Illustrative scene: "+item.setting);
  $("caseTabs").innerHTML=Object.entries(CASES).map(([id,m])=>`<button type="button" data-case="${id}" aria-pressed="${state.caseId===id}">${esc(m.short)}<small>${esc(m.discipline)}</small></button>`).join("");
  $("caseTabs").querySelectorAll("button").forEach(b=>b.onclick=()=>selectCase(b.dataset.case));
  $("stations").innerHTML=names.map((name,n)=>`<button type="button" data-station="${n}" ${n===state.station?'aria-current="step"':""}><b>${n+1}</b>${esc(name)}</button>`).join("");
  $("stations").querySelectorAll("button").forEach(b=>b.onclick=()=>{const n=Number(b.dataset.station);station(n);$("stations").querySelector(`[data-station="${n}"]`).focus()});
  $("progress").innerHTML=summarize(state).map(a=>`<div class="progress-row"><span>${condition(a.level)}</span><div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${Math.min(100,a.n/MIN_REPLICATES*100)}%"></div></div><strong>${a.n}/${MIN_REPLICATES}+</strong></div>`).join("");
  $("trialCount").textContent=state.trials.length+" trials";
  $("csv").disabled=!state.trials.length;$("json").disabled=!state.events.length;
  $("log").innerHTML=state.events.length?state.events.slice(-8).reverse().map(e=>`<li>${e.sequence}. ${esc(e.type==="movement"?"Moved to "+names[e.to]+" ("+e.source+")":e.type==="trial_collected"?"Trial "+e.trial+" · "+e.value+" "+item.outcomeUnit:e.type.replaceAll("_"," "))}</li>`).join(""):"<li>No activity yet.</li>";
  renderTask();
  $("rx").textContent=rx;
}
$("stations").addEventListener("keydown",e=>{if(!["ArrowRight","ArrowLeft"].includes(e.key))return;e.preventDefault();const n=state.station+(e.key==="ArrowRight"?1:-1);if(n>=0&&n<names.length){station(n,"keyboard");$("stations").querySelector(`[data-station="${n}"]`).focus()}});
function coach(topic){
 if(pre===null)return notify("Complete the baseline practice check before receiving content hints.");
 state=recordCoachHint(state,topic);
 let message;
 if(topic==="why")message=c().concept+" "+c().limit;
 else if(topic==="transfer")message=lesson().transfer+" Consider one independent variable and what should stay constant.";
 else if(state.station===1&&state.equipment)message="Next equipment step: "+lesson().equipment[state.equipment.step].action+". "+lesson().equipment[state.equipment.step].visit;
 else if(state.station===2&&!readiness(state).ready)message="Look for missing replicates or mixed control values in your notebook before comparing means.";
 else message=lesson().hints[Math.min(hintCount++,lesson().hints.length-1)];
 notify(message);capture();
}
$("hint").onclick=()=>coach("hint");$("why").onclick=()=>coach("why");$("transfer").onclick=()=>coach("transfer");
if(typeof window!=="undefined"&&window.speechSynthesis){
 const speech=window.speechSynthesis;const voice=()=>speech.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith("en"));
 const ready=()=>{$("speak").hidden=!voice()};speech.addEventListener("voiceschanged",ready);ready();
 $("speak").onclick=()=>{const v=voice();if(v){const u=new SpeechSynthesisUtterance(rx);u.voice=v;speech.cancel();speech.speak(u)}};
}
function download(name,body,type){const url=URL.createObjectURL(new Blob([body],{type}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("csv").onclick=()=>download("atcg-"+state.caseId+"-trials.csv",trialsCSV(state),"text/csv;charset=utf-8");
$("json").onclick=()=>download("atcg-"+state.caseId+"-rx.json",JSON.stringify({...state,synthetic:true},null,2),"application/json");
$("reset").onclick=()=>{if(!state.events.length&&pre===null||confirm("Discard this in-tab practice session?")){state=newSession(state.caseId);level=c().levels[0];control=c().defaultControl;hintCount=0;beginRecord();announce("Fresh session. Make a prediction to begin.")}};
render();notify("Start with the baseline check, then make a prediction and visit the experiment bench.");capture();

