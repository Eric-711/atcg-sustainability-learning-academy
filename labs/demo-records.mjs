import {blankRecord,validateRecord,WORLDS} from "./telemetry.mjs";
import {CASE_IDS} from "./learning-catalog.mjs";
// Entirely fictional QA data. These are not actual learner outcomes.
export function demoRecords(){
 const results=[];let index=0;
 const id=()=>("00000000-0000-4000-8000-"+(++index).toString(16).padStart(12,"0"));
 for(const activity of CASE_IDS)for(let i=0;i<6;i++){
  const complete=i!==5,checks=i===0?1:i===5?0:2;
  results.push(validateRecord({...blankRecord({kind:"lab",activity,recordKind:"synthetic-demo",runId:id()}),revision:12,origin:i%2?"gamehub":"academy",
    completed:complete,checks,correctChecks:complete?1:0,firstCheckCorrect:checks?i===0:null,hints:i%3,moves:complete?29+i:8,trials:complete?9+i%3:4,
    removedTrials:i===4?1:0,procedureErrors:i%3,controlConsistent:i!==5,pre:i%3,post:complete?2+i%2:null,activeSeconds:120+i*25}));
 }
 for(const activity of WORLDS)for(let stage=0;stage<3;stage++){
  results.push(validateRecord({...blankRecord({kind:"world",activity,stage,band:"high",recordKind:"synthetic-demo",runId:id()}),revision:3,
    completed:stage<2,checks:stage===2?1:2,correctChecks:stage<2?1:0,firstCheckCorrect:false,hints:stage+1,moves:activity==="coding"||activity==="geography"?6:0,activeSeconds:40+stage*20}));
 }
 return results;
}
