import {CASES,MIN_REPLICATES,newSession,move,predict,collect,removeLast,summarize,readiness,evaluateClaim,comparisonOptions,trialsCSV} from "./model.mjs";
const $=id=>document.getElementById(id);
const names=["Brief & predict","Experiment","Analyze data","Claim & evidence"];
const params=new URLSearchParams(location.search);
const caseId=Object.hasOwn(CASES,params.get("case"))?params.get("case"):"osmosis";
if(params.get("from")==="gamehub"){
  $("homeLink").href="/science-evidence";
  $("homeLink").textContent="← Game Hub Science Evidence";
}
let state=newSession(caseId),level=CASES[caseId].levels[0],control=CASES[caseId].defaultControl,rx="",hintCount=0;
const c=()=>CASES[state.caseId];
const notify=message=>{rx=message;$("rx").textContent=message};
const esc=s=>String(s??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const announce=(message)=>{render();notify(message)};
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
  if((state.trials.length||state.prediction!==null)&&!confirm("Switch cases? Export first if you want to keep this practice session."))return;
  state=newSession(id);level=c().levels[0];control=c().defaultControl;hintCount=0;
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
function renderTask(){
  const task=$("task"),r=readiness(state),last=state.trials.at(-1);
  if(state.station===0){
    task.innerHTML=`<h2 id="taskTitle">Your investigation</h2><p><strong>${esc(c().question)}</strong></p><p>Role: ${esc(c().role)} · ${esc(c().setting)}</p><p class="monitor">${esc(c().equipment)}</p><fieldset><legend>Make a prediction</legend><div class="choices">${options("prediction",c().predictions,state.prediction)}</div></fieldset><div class="actions"><button class="primary" id="savePrediction">Save prediction & begin</button></div>`;
    $("savePrediction").onclick=()=>{const v=chosen("prediction");if(v===null)return notify("Select a prediction before beginning.");state=predict(state,v);station(1)};
  }else if(state.station===1){
    const display=last?last.value+" "+c().outcomeUnit:"—";
    const percent=last?Math.max(0,Math.min(100,(last.value-c().range[0])/(c().range[1]-c().range[0])*100)):0;
    task.innerHTML=`<h2 id="taskTitle">Run a virtual trial</h2><p>Change <strong>${esc(c().independent.toLowerCase())}</strong>. Keep <strong>${esc(c().control.toLowerCase())}</strong> consistent across trials.</p>
    <div class="controls"><label>${esc(c().independent)}<select id="level">${createOpts(c().levels,level,c().unit)}</select></label><label>${esc(c().control)}<select id="control">${createOpts(c().controls,control,c().controlUnit)}</select></label></div>
    <div class="instrument">${state.caseId==="osmosis"?'<div class="scale" aria-hidden="true"><div class="scale-tray"><i></i></div><div class="scale-body"><span>'+esc(last?last.detail.split(" → ")[1]+" g":"0.00 g")+'</span></div></div>':state.caseId==="watershed"?'<div class="catchment" aria-hidden="true"><div class="rain-lines"></div><div class="land"><div class="paved" style="width:'+level+'%"></div></div><div class="runoff" style="height:'+percent+'%"></div></div>':'<div class="device" aria-hidden="true"><span class="fluid" style="height:'+percent+'%"></span><span class="marks"></span></div>'}<div><small>Virtual readout · ${esc(c().outcome)}</small><div class="readout">${esc(display)}</div><small>${last?"Last recorded trial "+last.trial+", "+condition(last.level):"Run a trial to measure this condition."}</small></div></div>
    <div class="actions"><button id="collect" class="primary" ${state.prediction===null?"disabled":""}>Collect trial</button><button id="remove" ${!last?"disabled":""}>Undo last trial</button><button id="analyze">Analyze data →</button></div>${readinessText()}<h3>Recorded measurements</h3>${trialTable()}`;
    $("level").onchange=e=>{level=Number(e.target.value);notify("Condition set to "+condition(level)+". Collect a trial when ready.")};
    $("control").onchange=e=>{control=Number(e.target.value);notify(state.trials.length&&state.trials.some(t=>t.control!==control)?"Changing the control will confound your comparison. Keep one "+c().control.toLowerCase()+" value.":"Control set. Use the same value for all conditions.")};
    $("collect").onclick=()=>{try{state=collect(state,level,control);const t=state.trials.at(-1),n=state.trials.filter(a=>a.level===level).length;announce("Trial "+t.trial+" recorded: "+t.value+" "+c().outcomeUnit+". "+(n>=MIN_REPLICATES?"Enough repeats for "+condition(level)+". Try another condition.":(MIN_REPLICATES-n)+" more repeat(s) at this condition.")+(!readiness(state).consistent?" Control values differ; this is not a fair comparison.":""))}catch(e){notify(e.message)}};
    $("remove").onclick=()=>{state=removeLast(state);announce("Last trial removed. The notebook and means have been updated.")};
    $("analyze").onclick=()=>station(2);
  }else if(state.station===2){
    task.innerHTML=`<h2 id="taskTitle">Analyze your data</h2><p>Compare the condition means and the spread of repeated measurements. A pattern is stronger when the comparison is fair.</p>${chart()}${readinessText()}<div class="actions"><button id="more">← Collect more trials</button><button class="primary" id="conclude" ${r.ready?"":"disabled"}>Build a claim →</button></div>`;
    $("more").onclick=()=>station(1);$("conclude").onclick=()=>station(3);
  }else{
    task.innerHTML=`<h2 id="taskTitle">Claim, evidence & reasoning</h2>${readinessText()}${chart()}<fieldset><legend>Which claim agrees with the modeled data?</legend><div class="choices">${options("claim",c().predictions,state.claim?.choice??null)}</div></fieldset><fieldset><legend>Which evidence best supports that claim?</legend><div class="choices">${options("evidence",comparisonOptions(state),state.claim?.evidence??null,[1,2,0])}</div></fieldset>
    ${state.claim?.complete?`<div class="ok"><strong>Investigation complete</strong><p>${esc(c().concept)}</p><p><strong>Limitation:</strong> ${esc(c().limit)}</p></div>`:state.claim?`<p class="error">Revise your ${state.claim.claimCorrect?"evidence":state.claim.evidenceCorrect?"claim":"claim and evidence"}. Check the means, not only the last trial.</p>`:""}
    <div class="actions"><button id="submitClaim" class="primary" ${r.ready?"":"disabled"}>Check claim & evidence</button><button id="backAnalysis">← Review data</button></div>`;
    $("submitClaim").onclick=()=>{const claim=chosen("claim"),evidence=chosen("evidence");try{state=evaluateClaim(state,claim,evidence);announce(state.claim.complete?"Case complete. Your claim matches the model pattern and you selected measured evidence. Read the reasoning and limitations. You can now export your data.":"Not yet. Review the data pattern and use the appropriate comparison.")}catch(e){notify(e.message)}};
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
$("hint").onclick=()=>{const hints=[c().concept,"Investigate three conditions with three or more trials each. Keep the control value fixed.",c().limit];notify(hints[hintCount++%hints.length])};
function download(name,body,type){const url=URL.createObjectURL(new Blob([body],{type}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("csv").onclick=()=>download("atcg-"+state.caseId+"-trials.csv",trialsCSV(state),"text/csv;charset=utf-8");
$("json").onclick=()=>download("atcg-"+state.caseId+"-rx.json",JSON.stringify({...state,synthetic:true},null,2),"application/json");
$("reset").onclick=()=>{if(!state.events.length||confirm("Discard this in-tab practice session?")){state=newSession(state.caseId);level=c().levels[0];control=c().defaultControl;hintCount=0;announce("Fresh session. Make a prediction to begin.")}};
render();notify("Start with a prediction. Visit the experiment station to collect repeated observations.");
