// Optional classroom pilot API for the GitHub-hosted Academy Node service.
// Disabled by default. Do not deploy against real students until approval and security review.
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const hash=v=>crypto.createHash("sha256").update(v).digest("hex");
const equal=(a,b)=>typeof a==="string"&&typeof b==="string"&&a.length===b.length&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
const makeToken=()=>crypto.randomBytes(32).toString("base64url");
const TOKEN=/^[A-Za-z0-9_-]{32,120}$/;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const MAX_ASSIGNMENTS=100, MAX_RUNS=500, BODY_LIMIT=8192, DAY=86400000;
const error=(status,message)=>Object.assign(new Error(message),{status});
const isInside=(directory,root)=>directory===root||directory.startsWith(root+path.sep);
function cleanAssignment(a){return {id:a.id,scope:a.scope,mode:a.mode,active:a.active&&a.expiresAt>Date.now(),createdAt:a.createdAt,expiresAt:a.expiresAt,runs:a.runs.length}}
function verifyScope(scope,telemetry){
 if(!scope||Object.keys(scope).length!==3||!["all","lab","world"].includes(scope.kind)||!["all",...telemetry.BANDS].includes(scope.band))throw error(400,"Invalid assignment scope.");
 const activities=scope.kind==="lab"?["all","osmosis","enzyme","watershed"]:scope.kind==="world"?["all",...telemetry.WORLDS]:["all"];
 if(!activities.includes(scope.activity)||scope.kind==="lab"&&scope.band!=="all"&&scope.band!=="high")throw error(400,"Invalid assignment activity.");
 return {kind:scope.kind,activity:scope.activity,band:scope.band};
}
function json(res,status,obj,origin){
 const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"};
 if(origin){headers["Access-Control-Allow-Origin"]=origin;headers.Vary="Origin"}
 res.writeHead(status,headers);res.end(JSON.stringify(obj));
}
async function readJson(req){
 if(!/^application\/json(?:;|$)/i.test(req.headers["content-type"]||""))throw error(415,"JSON required.");
 const size=Number(req.headers["content-length"]||0);if(size>BODY_LIMIT)throw error(413,"Request too large.");
 let bytes=0;const pieces=[];
 for await(const chunk of req){bytes+=chunk.length;if(bytes>BODY_LIMIT)throw error(413,"Request too large.");pieces.push(chunk)}
 try{return JSON.parse(Buffer.concat(pieces).toString("utf8"))}catch{throw error(400,"Invalid JSON.")}
}
function keysExactly(x,keys){return x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))}
async function createPilot({env=process.env,root=__dirname,now=()=>Date.now()}={}){
 if(env.ATCG_PILOT_ENABLED!=="1")return {enabled:false,handle(req,res){json(res,503,{error:"Pilot is not enabled."});}};
 const rootReal=await fs.realpath(root);
 const configured=env.ATCG_PILOT_DATA_DIR;
 if(!configured||!path.isAbsolute(configured)||isInside(path.resolve(configured),rootReal))throw Error("Pilot requires a private absolute data directory outside the public web root.");
 await fs.mkdir(configured,{recursive:true,mode:0o700});
 const dataDir=await fs.realpath(configured);if(isInside(dataDir,rootReal))throw Error("Pilot data directory must not be served by the web root.");
 const mode=env.ATCG_PILOT_TEST_MODE==="1"?"synthetic-demo":"practice";
 const origins=new Set((env.ATCG_PILOT_ORIGINS||"").split(",").map(v=>v.trim()).filter(Boolean));
 for(const origin of origins){const u=new URL(origin);if(u.origin!==origin||u.protocol!=="https:"&&!["127.0.0.1","localhost","[::1]"].includes(u.hostname))throw Error("Pilot origins must be explicit secure origins.")}
 if(!origins.size)throw Error("Configure exact allowed pilot origins.");
 const raw=JSON.parse(env.ATCG_PILOT_TEACHERS_JSON||"{}");
 if(!raw||typeof raw!=="object"||Array.isArray(raw)||!Object.keys(raw).length||Object.keys(raw).length>20)throw Error("Configure 1–20 opaque teacher access IDs and tokens.");
 const teachers=Object.entries(raw).map(([id,token])=>{if(!/^[a-z0-9_-]{1,32}$/.test(id)||typeof token!=="string"||!TOKEN.test(token))throw Error("Invalid teacher configuration.");return {id,tokenHash:hash(token)}});
 if(new Set(teachers.map(t=>t.tokenHash)).size!==teachers.length)throw Error("Teacher tokens must be distinct.");
 const telemetry=await import("../labs/telemetry.mjs");
 const file=path.join(dataDir,"pilot-ledger.json");
 let state={schema:1,assignments:[]};
 try{state=JSON.parse(await fs.readFile(file,"utf8"));if(state.schema!==1||!Array.isArray(state.assignments))throw Error("Bad pilot ledger")}catch(e){if(e.code!=="ENOENT")throw e}
 let tail=Promise.resolve();
 const serialized=fn=>{const task=tail.then(fn);tail=task.catch(()=>{});return task};
 async function save(next){
   const temp=path.join(dataDir,"ledger-"+crypto.randomUUID()+".tmp");
   try{await fs.writeFile(temp,JSON.stringify(next),{mode:0o600,flag:"wx"});await fs.rename(temp,file);state=next}
   finally{await fs.unlink(temp).catch(()=>{})}
 }
 const rate=new Map();
 function throttle(key,limit){const t=now(),x=rate.get(key)||{start:t,n:0};const r=t-x.start>=60000?{start:t,n:0}:x;if(++r.n>limit)throw error(429,"Too many requests. Try again in a minute.");rate.set(key,r);if(rate.size>500){for(const [id,v]of rate)if(t-v.start>60000)rate.delete(id)}}
 function authenticate(req){const raw=req.headers.authorization||"";if(!raw.startsWith("Bearer ")||!TOKEN.test(raw.slice(7)))throw error(401,"Access token required.");const digest=hash(raw.slice(7));const teacher=teachers.find(t=>equal(t.tokenHash,digest));const assignment=state.assignments.find(a=>equal(a.tokenHash,digest));if(!teacher&&!assignment)throw error(401,"Invalid access token.");throttle(teacher?"teacher:"+teacher.id:"assignment:"+assignment.id,teacher?120:300);return {teacher,assignment};}
 function requireTeacher(auth){if(!auth.teacher)throw error(403,"Teacher access required.");return auth.teacher}
 function requireAssignment(auth){const a=auth.assignment;if(!a||auth.teacher)throw error(403,"Assignment access required.");if(!a.active||a.expiresAt<=now())throw error(410,"Assignment closed or expired.");return a}
 function forOwner(id,teacher){const a=state.assignments.find(x=>x.id===id&&x.owner===teacher.id);if(!a)throw error(404,"Assignment not found.");return a}
 const replace=(a,next)=>({schema:1,assignments:state.assignments.map(x=>x.id===a.id?next:x)});
 async function handle(req,res,pathname){
  const origin=req.headers.origin;
  if(origin&&!origins.has(origin))return json(res,403,{error:"Origin not allowed."});
  const cors=origin&&origins.has(origin)?origin:undefined;
  if(req.method==="OPTIONS"){res.writeHead(204,{"Access-Control-Allow-Origin":cors||"","Access-Control-Allow-Methods":"GET, POST, DELETE, OPTIONS","Access-Control-Allow-Headers":"Authorization, Content-Type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store"});return res.end()}
  try{
   // Serial operations ensure an assignment cannot close between authorization and a write.
   const result=await serialized(async()=>{
    const auth=authenticate(req);
    const method=req.method;
    if(pathname==="/api/pilot/assignment"&&method==="GET"){const a=requireAssignment(auth);return [200,{active:true,scope:a.scope,recordKind:a.mode}]}
    if(pathname==="/api/pilot/teacher/assignments"&&method==="GET"){const t=requireTeacher(auth);return [200,{mode,assignments:state.assignments.filter(a=>a.owner===t.id).map(cleanAssignment)}]}
    if(pathname==="/api/pilot/teacher/assignments"&&method==="POST"){
     const t=requireTeacher(auth),body=await readJson(req);
     if(!keysExactly(body,["scope","ttlDays"])||!Number.isInteger(body.ttlDays)||body.ttlDays<1||body.ttlDays>30)throw error(400,"Choose an assignment scope and 1–30 expiration days.");
     if(state.assignments.length>=MAX_ASSIGNMENTS)throw error(409,"Pilot assignment limit reached; delete old assignments.");
     const scope=verifyScope(body.scope,telemetry),token=makeToken(),createdAt=now();
     const a={id:crypto.randomUUID(),owner:t.id,tokenHash:hash(token),scope,mode,active:true,createdAt,expiresAt:createdAt+body.ttlDays*DAY,runs:[]};
     await save({schema:1,assignments:[...state.assignments,a]});return [201,{assignment:cleanAssignment(a),token}];
    }
    if(pathname==="/api/pilot/runs"&&method==="POST"){
      const a=requireAssignment(auth),data=await readJson(req);
      if(!a.active||a.expiresAt<=now())throw error(410,"Assignment closed or expired.");
      let record;try{record=telemetry.validateRecord(data)}catch{throw error(400,"Invalid run summary.")}
      if(record.recordKind!==a.mode)throw error(400,"Run mode differs from assignment mode.");
      if(a.scope.kind!=="all"&&a.scope.kind!==record.kind||a.scope.activity!=="all"&&a.scope.activity!==record.activity||a.scope.band!=="all"&&a.scope.band!==record.band)throw error(403,"Run does not match this assignment.");
      if(!a.runs.some(r=>r.runId===record.runId)&&a.runs.length>=MAX_RUNS)throw error(409,"Assignment capacity reached.");
      let runs;try{runs=telemetry.upsertRecord(a.runs,record)}catch{throw error(409,"Run identity differs.")}
      await save(replace(a,{...a,runs}));return [200,{accepted:true}];
    }
    const m=pathname.match(/^\/api\/pilot\/teacher\/assignments\/([0-9a-f-]+)(?:\/(close|report))?$/);
    if(m&&UUID.test(m[1])){
      const teacher=requireTeacher(auth),a=forOwner(m[1],teacher);
      if(method==="GET"&&m[2]==="report")return [200,{assignment:cleanAssignment(a),records:a.runs,summary:telemetry.aggregate(a.runs,{recordKind:a.mode})}];
      if(method==="POST"&&m[2]==="close"){await save(replace(a,{...a,active:false}));return [200,{closed:true}]}
      if(method==="DELETE"&&!m[2]){await save({schema:1,assignments:state.assignments.filter(x=>x.id!==a.id)});return [200,{deleted:true}]}
    }
    throw error(404,"Pilot route not found.");
   });
   json(res,result[0],result[1],cors);
  }catch(e){json(res,e.status||500,{error:e.status?e.message:"Pilot request failed."},cors)}
 }
 return {enabled:true,handle};
}
module.exports={createPilot};
