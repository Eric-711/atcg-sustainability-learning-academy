// ATCG Science Casework v1 — instructional models, not empirical measurements.
// Deliberately no network, identity, or dependency on a learning-management system.
export const VERSION = "casework-2.0";
export const MIN_REPLICATES = 3;
export const MAX_TRIALS = 60;
export const CASES = {
  osmosis: {
    title: "Osmosis: a membrane transport investigation", short: "Osmosis bench",
    discipline: "Biology", role: "Lab technician", setting: "School biology laboratory",
    question: "How does salt concentration affect the mass of potato cores?",
    independent: "Salt concentration", unit: "% salt", levels: [0, 5, 10],
    control: "Soaking time", controlUnit: "min", controls: [20, 30, 40], defaultControl: 30,
    outcome: "Mass change", outcomeUnit: "%", detail: "Initial → final mass (g)", equipment: "Digital balance · labeled beakers · timer · equal-size potato cores",
    intro: "Prepare identical potato cores, vary solution concentration, and measure before/after mass. Keep core size and handling consistent in the model.",
    predictions: ["Mass change becomes more negative as salt rises.", "Mass change becomes more positive as salt rises.", "Salt concentration has no effect."],
    correct: 0,
    concept: "Water moves across selectively permeable membranes. Higher external solute concentration can reduce the net movement of water into tissue. Mass change is indirect evidence.",
    limit: "This simplified model omits biological variability between potatoes and membrane damage; actual results depend on initial tissue solute concentration and conditions.",
    range: [-18, 18],
    measure: (x,c,jitter) => {
      const initial = round(10 + jitter * .6, 2);
      const pct = (8 - 1.6 * x) * c / 30 + jitter * 1.15;
      const final = round(initial * (1 + pct / 100), 2);
      return { value: round((final-initial)/initial*100, 1), detail: initial.toFixed(2)+" → "+final.toFixed(2) };
    }
  },
  enzyme: {
    title: "Enzymes: temperature and reaction rate", short: "Enzyme bench",
    discipline: "Biology", role: "Research assistant", setting: "School science laboratory",
    question: "How does temperature change the modeled rate of catalase activity?",
    independent: "Temperature", unit: "°C", levels: [10, 37, 70],
    control: "Observation interval", controlUnit: "s", controls: [30, 60, 90], defaultControl: 60,
    outcome: "Oxygen produced", outcomeUnit: "mL", detail: "Observation interval (s)", equipment: "Test tube rack · virtual water baths · timer · gas-volume reading",
    intro: "In this virtual assay, equal enzyme and substrate amounts are held constant. Compare oxygen volume collected at three temperatures. No physical chemicals or heating are required.",
    predictions: ["The warm condition produces the most oxygen; very high temperature lowers activity.", "Oxygen production increases continuously with temperature.", "All temperatures produce the same oxygen volume."],
    correct: 0,
    concept: "Increasing temperature can increase reaction rate up to an optimum; excessive heat may alter enzyme structure and decrease activity. Compare equal observation intervals.",
    limit: "This is an illustrative enzyme curve, not a universal catalase optimum or a physical lab protocol. Real activity depends on enzyme source, pH and substrate concentration.",
    range: [0, 35],
    measure: (x,c,jitter) => {
      const target = x===37 ? 20 : x===10 ? 6 : 2.1;
      return { value: round(Math.max(0,target*c/60 + jitter*.85),1), detail: String(c) };
    }
  },
  watershed: {
    title: "Watershed: design for less runoff", short: "Watershed field site",
    discipline: "Earth & Environmental Science", role: "Watershed analyst", setting: "Virtual Piedmont creek catchment",
    question: "How does impervious surface coverage affect runoff during the same rainfall event?",
    independent: "Impervious cover", unit: "% cover", levels: [0, 50, 100],
    control: "Rainfall depth", controlUnit: "mm", controls: [20, 40, 60], defaultControl: 40,
    outcome: "Runoff volume per unit area", outcomeUnit: "L/m²", detail: "Rainfall depth (mm)", equipment: "Virtual rain gauge · catchment plots · collection gauges · field notebook",
    intro: "Compare three equal-area catchment plots. Change only the paved fraction, keep rainfall constant, and collect modeled runoff while staying on the virtual bank.",
    predictions: ["More impervious cover produces more modeled runoff.", "More impervious cover produces less modeled runoff.", "Impervious cover makes no difference."],
    correct: 0,
    concept: "Impervious surfaces limit infiltration and generally increase runoff. In this model, runoff per square meter equals rainfall depth times a runoff coefficient.",
    limit: "This simplified runoff coefficient is not a real flood forecast. Soil moisture, slope, drainage and storm intensity can change field outcomes.",
    range: [0, 65],
    measure: (x,c,jitter) => ({
      value: round(Math.max(0,Math.min(c,c*(.18+.72*x/100)+jitter*.65)),1), detail: String(c)
    })
  }
};
export const round=(v,n=1)=>Number(v.toFixed(n));
const jitterAt=(n,seed)=>{
  // Deterministic variation; independent of student identity or clock.
  let x=(seed ^ Math.imul(n+1, 0x9e3779b9))>>>0;
  x ^= x<<13; x ^= x>>>17; x ^= x<<5;
  return ((x>>>0)/4294967295)*2-1;
};
export function newSession(caseId="osmosis", seed=2718) {
  if (!Object.hasOwn(CASES,caseId)) throw new Error("Unknown case");
  return { version:VERSION, caseId, seed:seed>>>0, station:0, prediction:null,
    trials:[], events:[], trialCounter:0, claim:null };
}
function event(state,type,detail={}) {
  return {...state,events:[...state.events,{sequence:state.events.length+1,station:state.station,type,...detail}]};
}
export function move(state,station,source="button") {
  if (!Number.isInteger(station)||station<0||station>3) return state;
  if (station===state.station) return state;
  return event({...state,station},"movement",{from:state.station,to:station,source});
}
export function predict(state,choice) {
  if (![0,1,2].includes(choice)) return state;
  return event({...state,prediction:choice,claim:null},"prediction",{choice});
}
export function collect(state,level,control) {
  const c=CASES[state.caseId];
  if(state.station!==1) throw new Error("Go to the experiment station before collecting.");
  if(state.prediction===null) throw new Error("Choose a prediction first.");
  if(!c.levels.includes(level)||!c.controls.includes(control)) throw new Error("Select a listed condition and control.");
  if(state.trials.length>=MAX_TRIALS) throw new Error("Notebook is full; export and start a fresh session.");
  const trialNumber=state.trialCounter+1;
  const outcome=c.measure(level,control,jitterAt(trialNumber,state.seed));
  const trial={trial:trialNumber,level,control,value:outcome.value,detail:outcome.detail};
  return event({...state,trialCounter:trialNumber,trials:[...state.trials,trial],claim:null},"trial_collected",{...trial});
}
export function removeLast(state) {
  if(!state.trials.length) return state;
  const removed=state.trials[state.trials.length-1];
  return event({...state,trials:state.trials.slice(0,-1),claim:null},"trial_removed",{trial:removed.trial});
}
export function summarize(state) {
  const c=CASES[state.caseId];
  return c.levels.map(level=>{
    const trials=state.trials.filter(t=>t.level===level);
    const values=trials.map(t=>t.value);
    return {level,n:values.length,mean:values.length?round(values.reduce((a,b)=>a+b,0)/values.length):null,
      min:values.length?Math.min(...values):null,max:values.length?Math.max(...values):null};
  });
}
export function readiness(state) {
  const rows=summarize(state);
  const controlValues=[...new Set(state.trials.map(t=>t.control))];
  const missing=rows.filter(r=>r.n<MIN_REPLICATES);
  return {
    rows,missing,consistent:controlValues.length===1,
    ready:state.prediction!==null && missing.length===0 && controlValues.length===1
  };
}
export function evaluateClaim(state,choice,evidence) {
  const c=CASES[state.caseId], r=readiness(state);
  if(state.station!==3) throw new Error("Go to the conclusion station.");
  if(!r.ready) throw new Error("Collect three or more trials per condition with one consistent control before drawing a conclusion.");
  if(![0,1,2].includes(choice)||![0,1,2].includes(evidence)) throw new Error("Select a claim and an evidence comparison.");
  const claimCorrect=choice===c.correct;
  // The correct evidence comparison checks the distinctive model pattern.
  const evidenceCorrect=evidence===0;
  return event({...state,claim:{choice,evidence,claimCorrect,evidenceCorrect,complete:claimCorrect&&evidenceCorrect}},
    "claim_submitted",{choice,evidence,claimCorrect,evidenceCorrect});
}
export function comparisonOptions(state) {
  const c=CASES[state.caseId],r=summarize(state),f=x=>x.mean===null?"not collected":x.mean+" "+c.outcomeUnit;
  if(state.caseId==="enzyme") return [
    "Compare all temperature means: "+r.map(x=>x.level+" "+c.unit+": "+f(x)).join("; "),
    "Use only the 10°C reading to infer an optimum.",
    "Use the temperature labels without oxygen measurements."
  ];
  return [
    "Compare low and high condition means: "+r[0].level+" "+c.unit+" = "+f(r[0])+"; "+r[2].level+" "+c.unit+" = "+f(r[2])+".",
    "Use only the last individual trial, regardless of condition.",
    "Use the station names without recorded measurements."
  ];
}
const csvCell=v=>'"'+String(v??"").replaceAll('"','""')+'"';
export function trialsCSV(state) {
  const c=CASES[state.caseId];
  const table=[["model_version","case","synthetic","trial",c.independent+" ("+c.unit+")",c.control+" ("+c.controlUnit+")",
    c.outcome+" ("+c.outcomeUnit+")",c.detail],
    ...state.trials.map(t=>[VERSION,state.caseId,"true",t.trial,t.level,t.control,t.value,t.detail])];
  return table.map(row=>row.map(csvCell).join(",")).join("\r\n")+"\r\n";
}


// Virtual equipment sequence. Movement is optional via mouse, touch or keyboard.
// The underlying collect() remains a pure instructional model for testing.
import {LEARNING} from "./learning-catalog.mjs";
export function resetEquipment(state,level,control){
  return {...state,equipment:{step:0,position:0,level,control}};
}
export function visitEquipment(state,position){
  if(state.station!==1||!Number.isInteger(position)||position<0||position>3)return state;
  const e=state.equipment||{step:0,position:0,level:null,control:null};
  if(position===e.position)return state;
  return event({...state,equipment:{...e,position}},"equipment_move",{from:e.position,to:position});
}
export function operateEquipment(state,level,control){
  let e=state.equipment||{step:0,position:0,level,control};
  if(state.station!==1||state.prediction===null)throw new Error("Complete the briefing before using the equipment.");
  if(e.level!==level||e.control!==control){state=resetEquipment(state,level,control);e=state.equipment}
  if(e.position!==e.step){
    return {state:event(state,"procedure_error",{expected:e.step,actual:e.position}),measured:false,feedback:"Move to "+LEARNING[state.caseId].equipment[e.step].location+" and complete that step before measuring."};
  }
  const step=e.step,tool=LEARNING[state.caseId].equipment[step];
  let next=event({...state,equipment:{...e,step:step+1}},"equipment_action",{step});
  if(step===3){
    next=collect(next,level,control);
    next=resetEquipment(next,level,control);
    const trial=next.trials.at(-1);
    return {state:next,measured:true,feedback:"Trial "+trial.trial+" recorded: "+trial.value+" "+CASES[state.caseId].outcomeUnit+"."};
  }
  return {state:next,measured:false,feedback:tool.action+" complete. Move to "+LEARNING[state.caseId].equipment[step+1].location+"."};
}
export function recordCoachHint(state,topic){return event(state,"coach_hint",{topic})}
