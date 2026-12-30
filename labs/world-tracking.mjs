import {blankRecord,worldEvent} from "./telemetry.mjs";
import {activeClock,createTrackingController} from "./tracking-client.mjs";
const host=document.getElementById("world-tracking");
if(host){
 const track=createTrackingController(host,{dashboard:new URL("./dashboard.html",import.meta.url).href});
 const origin=location.pathname.includes("/science-casework/")?"gamehub":"academy";
 let record=null,clock=activeClock();
 const receive=event=>{
  if(event.type==="start"){
    clock=activeClock();
    try{record=blankRecord({kind:"world",activity:event.world,band:event.band,stage:event.stage,origin})}catch{record=null}
    if(record)track.update(record);
  }else if(record&&["retry","success","hint","move"].includes(event.type)){
    if(record.activity!==event.world||record.band!==event.band||record.stage!==event.stage)return;
    record=worldEvent(record,event.type,clock.tick());track.update(record);if(event.type==="success")track.finish();
  }
 };
 window.ATCG_WORLD_RECEIVE=receive;
 (window.ATCG_WORLD_QUEUE||[]).forEach(receive);window.ATCG_WORLD_QUEUE=[];
 document.addEventListener("visibilitychange",()=>clock.pause());
}
