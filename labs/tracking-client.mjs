import {writeLedger,bundle,validateRecord} from "./telemetry.mjs";
import {pilotConfigured,pilotRequest,submitRun} from "./pilot-client.mjs";

export function activeClock(now=()=>performance.now(),isVisible=()=>document.visibilityState!=="hidden"){
 let last=now(),total=0;
 return {tick(){const t=now();if(isVisible())total+=Math.max(0,Math.min(60,(t-last)/1000));last=t;return Math.min(3600,Math.round(total));},pause(){last=now()}};
}
export function downloadText(name,body,type="application/json"){
 const url=URL.createObjectURL(new Blob([body],{type})),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function createTrackingController(host,{dashboard="dashboard.html",storage=()=>localStorage,request=pilotRequest,submit=submitRun,configured=pilotConfigured}={}){
 let local=false,token=null,pilotMode=null,scope=null,record=null,sending=false,pending=new Map(),status="",timer=null;
 const find=id=>host.querySelector("#"+id);
 host.innerHTML='<h2>Practice tracking</h2><p class="note">No new run data leaves this page unless you enable pilot sharing. You can use every learning activity without sharing.</p>'+
 '<label class="tracking-opt"><input id="track-local" type="checkbox"> Save anonymous run summaries on this device</label><p class="note">Leave off on shared devices. You can erase this history from the dashboard.</p>'+
 '<button id="track-download" type="button" disabled>Download this run summary</button> <a href="'+dashboard+'">Open progress dashboard →</a>'+
 '<details id="track-details"><summary>Classroom pilot sharing</summary><p class="note">Only for an approved school pilot. A teacher supplies the access token. No names or raw response logs are sent. Connecting shares this current run summary and future run summaries in this tab while connected.</p>'+
 '<label for="track-token">Assignment access token</label><input id="track-token" type="password" maxlength="120" autocomplete="off" spellcheck="false"><div class="notebook-actions"><button id="track-connect" type="button">Connect and share</button><button id="track-disconnect" type="button" disabled>Stop sharing</button></div></details><p id="track-status" class="note" role="status" aria-live="polite"></p>';
 const say=s=>{status=s;find("track-status").textContent=s};
 const save=()=>{if(local&&record)try{writeLedger(storage(),record);say("Run summary saved to this device.")}catch{say("Device storage is unavailable. Download the summary instead.")}};
 async function flush(){
   if(sending||!token||!pending.size)return;
   sending=true;const activeToken=token;let succeeded=false;
   try{
     for(const [id,r] of Array.from(pending)){if(token!==activeToken)break;
       await submit(activeToken,r);
       if(token===activeToken&&pending.get(id)?.revision===r.revision)pending.delete(id);
     }
     if(token===activeToken){succeeded=true;say("Pilot summaries synchronized.");}
   }catch(error){if(token===activeToken)say("Pilot sync pending: "+error.message+" Use Retry sync.")}
   finally{sending=false;if(succeeded&&token===activeToken&&pending.size){clearTimeout(timer);timer=setTimeout(flush,100)}}
 }
 function enqueue(r){if(!token)return;if(scope&&(scope.kind!=="all"&&scope.kind!==r.kind||scope.activity!=="all"&&scope.activity!==r.activity||scope.band!=="all"&&scope.band!==r.band)){say("This activity is outside the connected assignment scope. Nothing was sent for this run.");return;}pending.set(r.runId,validateRecord({...r,recordKind:pilotMode}));if(pending.size>100){pending.delete(pending.keys().next().value);say("Pilot queue reached its limit. Download any unsaved summaries.")}clearTimeout(timer);timer=setTimeout(flush,600)}
 function update(next){record=validateRecord(next);find("track-download").disabled=false;save();enqueue(record)}
 find("track-local").onchange=e=>{local=e.target.checked;if(local){save();if(!record)say("Device history enabled for this tab.")}else say("Device history disabled for future changes. Earlier summaries can be cleared in the dashboard.")};
 find("track-download").onclick=()=>{if(record)downloadText("atcg-run-"+record.runId+".json",bundle([record]))};
 const connect=find("track-connect"),disconnect=find("track-disconnect"),input=find("track-token");
 if(!configured()){connect.disabled=true;input.disabled=true;say("Pilot service is not enabled in this build. Local history and downloads remain available.")}
 connect.onclick=async()=>{
   const candidate=input.value.trim();if(token){flush();return}
   if(!candidate){say("Enter a teacher-issued assignment access token.");return}
   connect.disabled=true;
   try{
     const result=await request("/assignment",candidate);
     if(result.active!==true)throw new Error("Assignment inactive.");
     scope=result.scope;pilotMode=result.recordKind;if(!["practice","synthetic-demo"].includes(pilotMode))throw new Error("Unknown pilot mode.");token=candidate;input.value="";input.disabled=true;disconnect.disabled=false;connect.textContent="Retry sync";
     say("Pilot sharing enabled for this tab. You can stop sharing at any time.");
     if(record)enqueue(record);
   }catch(e){say("Unable to connect: "+e.message)}
   finally{connect.disabled=false}
 };
 disconnect.onclick=()=>{token=null;pilotMode=null;scope=null;pending.clear();clearTimeout(timer);input.disabled=false;disconnect.disabled=true;connect.textContent="Connect and share";say("Sharing stopped. Previously submitted summaries remain with the teacher; ask them to delete the assignment if needed.")};
 return {update,finish:flush,get status(){return status},get record(){return record}};
}
