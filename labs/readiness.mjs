import {downloadText} from "./tracking-client.mjs";
const $=id=>document.getElementById(id);
const student=[
 ["navigation","I can select a case and navigate using buttons or keyboard."],
 ["baseline","I know how to complete the baseline and prediction."],
 ["procedure","I can follow all virtual equipment steps and identify the next station."],
 ["interpretation","I understand that model measurements are simulated, not real observations."],
 ["privacy","I know tracking is optional and how to avoid sharing on a shared device."],
 ["help","I know how to ask the teacher or use a scripted hint when stuck."]
];
const teacher=[
 ["approval","The school/district has approved the planned classroom use and any research participation."],
 ["privacy","Privacy and retention procedures are reviewed; no student identity is entered."],
 ["account","I tested classroom token scope/expiry using synthetic records in an isolated environment."],
 ["accessibility","I tested the intended student devices, keyboard navigation, zoom, contrast and accommodations."],
 ["assessment","I reviewed standards scope and original practice items; these are not validated grades."],
 ["support","I can help students navigate, export evidence, stop sharing and request deletion."],
 ["comparison","Any research design, comparison group, instruments and analysis plan have been independently reviewed."]
];
let capabilities=null,keyboard=false;
function list(items,prefix){return items.map(([id,label])=>`<label class="tracking-opt"><input id="${prefix}-${id}" type="checkbox">${label}</label>`).join("")}
$("student-list").innerHTML=list(student,"student");$("teacher-list").innerHTML=list(teacher,"teacher");
function checks(items,prefix){return Object.fromEntries(items.map(([id])=>[id,$(prefix+"-"+id).checked]))}
function report(){return {schema:"atcg-readiness-1",capabilities,keyboard,download:$("download-ok").checked,student:checks(student,"student"),teacher:checks(teacher,"teacher"),notice:"Self-check only; independent review and approval are still required."}}
function render(){const v=report(),s=Object.values(v.student).filter(Boolean).length,t=Object.values(v.teacher).filter(Boolean).length;
 $("result").textContent=(capabilities?"Device checks executed. ":"Device checks pending. ")+"Keyboard activation: "+(keyboard?"observed":"pending")+" · File test: "+(v.download?"confirmed":"pending")+" · Student checklist "+s+"/"+student.length+" · Teacher checklist "+t+"/"+teacher.length+".";
}
$("device").onclick=()=>{
 let storage=false;try{const key="atcg-readiness-probe",value="test";localStorage.setItem(key,value);storage=localStorage.getItem(key)===value;localStorage.removeItem(key)}catch{}
 capabilities={secureContext:globalThis.isSecureContext===true,localStorage:storage,download:typeof Blob==="function"&&typeof URL.createObjectURL==="function",
   localVoice:typeof speechSynthesis!=="undefined"&&speechSynthesis.getVoices().some(v=>v.localService&&v.lang.toLowerCase().startsWith("en")),
   reducedMotion:typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches};
 const labels={secureContext:"Secure context for optional tracking",localStorage:"Optional local history",download:"File download capability",localVoice:"Optional local speech",reducedMotion:"Reduced-motion preference"};
 $("device-result").innerHTML="<ul>"+Object.entries(capabilities).map(([k,v])=>"<li>"+labels[k]+": "+(v?"Available / enabled":"Not available / not enabled")+"</li>").join("")+"</ul>";render();
};
$("keyboard").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){keyboard=true;$("keyboard-status").textContent="Keyboard activation observed.";render()}});
$("sample").onclick=()=>downloadText("atcg-readiness-sample.txt","ATCG readiness check — this file contains no student data.\n","text/plain");
$("download-ok").onchange=render;
for(const [prefix,items]of [["student",student],["teacher",teacher]])for(const [id]of items)$(prefix+"-"+id).onchange=render;
$("export").onclick=()=>downloadText("atcg-readiness-report.json",JSON.stringify(report(),null,2));
$("clear").onclick=()=>{capabilities=null;keyboard=false;$("device-result").innerHTML="";$("keyboard-status").textContent="Keyboard check not completed.";$("download-ok").checked=false;for(const [prefix,items]of [["student",student],["teacher",teacher]])for(const [id]of items)$(prefix+"-"+id).checked=false;render()};
render();
