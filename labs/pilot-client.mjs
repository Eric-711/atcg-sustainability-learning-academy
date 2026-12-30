import {PILOT_BASE} from "./pilot-config.mjs";
import {validateRecord} from "./telemetry.mjs";
const base=()=>PILOT_BASE===null?null:new URL(PILOT_BASE||location.origin);
export const pilotConfigured=()=>base()!==null;
export async function pilotRequest(path,token,body,method=body===undefined?"GET":"POST"){
 const url=base();if(!url)throw new Error("Pilot service is not configured for this deployment.");
 if(url.protocol!=="https:"&&!["localhost","127.0.0.1","[::1]"].includes(url.hostname))throw new Error("Pilot service must use HTTPS.");
 if(!/^\/[a-z0-9\/-]+$/i.test(path)||!/^[A-Za-z0-9_-]{32,120}$/.test(token))throw new Error("Invalid pilot access token.");
 const res=await fetch(new URL("/api/pilot"+path,url),{method,headers:{"Authorization":"Bearer "+token,"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body),cache:"no-store",credentials:"omit",redirect:"error"});
 const out=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error(typeof out.error==="string"?out.error:"Pilot service unavailable.");
 return out;
}
export const submitRun=(token,record)=>pilotRequest("/runs",token,validateRecord(record));
