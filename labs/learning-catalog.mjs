// Original instructional items for practice and pilot feasibility, not validated assessments.
// NC DPI 2023 Standard Course of Study, adopted July 2023. Scope notes are intentional.
const BIO="https://www.dpi.nc.gov/documents/cte/curriculum/science/biology-standards/open";
const EES="https://www.dpi.nc.gov/documents/cte/curriculum/science/crosswalk-earth-and-environmental-standards/open";
export const CATALOG_VERSION="nc-science-practice-2026.1";
const q=(prompt,choices,correct)=>({prompt,choices,correct});
export const LEARNING={
  osmosis:{
    title:"Membrane transport", subject:"Biology", code:"LS.Bio.1", alignment:"Supporting concept", source:BIO,
    scope:"Connects membrane structure/function to water movement; not a full assessment of the broader objective.",
    skill:"Control variables and interpret changes in tissue mass",
    equipment:[
      {location:"Prep bench",tool:"Label beaker",visit:"Verify the selected concentration and equal sample sizes.",action:"Label the comparison"},
      {location:"Balance",tool:"Digital scale",visit:"Zero the virtual balance and record an initial mass.",action:"Zero and weigh"},
      {location:"Soaking rack",tool:"Timer",visit:"Keep soak time identical for every concentration.",action:"Run virtual soak"},
      {location:"Balance",tool:"Digital scale",visit:"Blot and reweigh in the model; compare initial and final mass.",action:"Reweigh and record"}
    ],
    hints:["Compare the lowest and highest salt concentrations before choosing a claim.","A change in mass is an indirect indicator of net water movement, not proof that salt entered the cells.","Calculate percent mass change relative to each initial mass. Repeat samples before comparing means."],
    transfer:"A potato core gains mass in a dilute solution. What additional condition would make your comparison stronger?",
    pre:[
      q("Which quantity should you change to test salt concentration?",["Potato size","Salt concentration","Soak time"],1),
      q("Why measure initial and final mass?",["To compare net change","To measure salt directly","To identify each student"],0),
      q("Which design is a fair comparison?",["Different soak times","One core total","Equal soak times and repeated cores"],2)
    ],
    post:[
      q("What does comparing percentage mass change account for?",["Different starting masses","The exact number of molecules","The identity of the potato"],0),
      q("If mass change grows more negative at higher salt concentration, which conclusion is supported?",["All solutes must have entered","Net water movement is consistent with the pattern","The timer caused the change"],1),
      q("What makes evidence strongest?",["One unusually large change","Choosing the result you expected","Consistent controls and repeated measurements"],2)
    ]
  },
  enzyme:{
    title:"Enzyme activity", subject:"Biology", code:"LS.Bio.1.2", alignment:"Direct practice connection", source:BIO,
    scope:"Investigates one environmental factor and modeled catalase activity; not all enzymes or the entire standard.",
    skill:"Investigate environmental effects on reaction activity",
    equipment:[
      {location:"Sample rack",tool:"Equal virtual samples",visit:"Keep the enzyme and substrate quantities the same.",action:"Prepare equal samples"},
      {location:"Water baths",tool:"Temperature selector",visit:"Set the selected virtual bath temperature.",action:"Set bath temperature"},
      {location:"Timing station",tool:"Virtual stopwatch",visit:"Use the same observation interval in every trial.",action:"Run reaction interval"},
      {location:"Gas meter",tool:"Volume reader",visit:"Measure modeled oxygen output in milliliters.",action:"Read oxygen volume"}
    ],
    hints:["Look for a maximum in the three temperature means; don't assume a straight line.","Compare oxygen volumes after the same time. The experiment controls enzyme and substrate amounts.","In this model, excessive heat decreases activity. This is not a universal optimum for every enzyme."],
    transfer:"How would you change the experiment to investigate a different environmental factor?",
    pre:[
      q("To test the effect of temperature, which variable is changed?",["Temperature","Enzyme quantity","Substrate quantity"],0),
      q("A catalyst mainly changes which property of a reaction?",["The element identities","How quickly it occurs","The law of conservation"],1),
      q("Why keep the observation interval the same?",["To make temperatures equal","To remove the need for measurements","To compare gas volumes fairly"],2)
    ],
    post:[
      q("If the middle temperature produces the most oxygen, what pattern does that suggest?",["A constant response","A modeled activity optimum","Every warmer condition works better"],1),
      q("Which control makes different gas readings comparable?",["Equal reaction times","Unrecorded sample volumes","Changing enzyme amounts"],0),
      q("Why shouldn't you generalize the exact peak to every enzyme?",["Measurements never help","Temperature is never relevant","Enzymes and other conditions can differ"],2)
    ]
  },
  watershed:{
    title:"Land use and runoff", subject:"Earth & Environmental Science", code:"ESS.EES.5.1", alignment:"Direct practice connection", source:EES,
    scope:"Models a single land-use effect on runoff; does not evaluate every land-use impact or real flood risk.",
    skill:"Analyze data showing how land cover changes a water-system response",
    equipment:[
      {location:"Field briefing",tool:"Catchment map",visit:"Compare equal-area plots from a safe virtual bank.",action:"Verify plot area"},
      {location:"Plot model",tool:"Land-cover selector",visit:"Apply the selected impervious coverage.",action:"Set surface cover"},
      {location:"Rain station",tool:"Rain gauge",visit:"Use the same simulated rainfall depth across conditions.",action:"Run virtual rainfall"},
      {location:"Collection gauge",tool:"Runoff gauge",visit:"Read runoff per unit area; never enter floodwater.",action:"Record runoff"}
    ],
    hints:["Compare the vegetated and fully paved plot means with equal rainfall.","Impervious cover generally limits infiltration. Runoff volume per square meter is modeled from rainfall depth and a coefficient.","Do not infer an actual flood level from this simplified catchment model."],
    transfer:"What would change if the same rainfall fell on already saturated soil?",
    pre:[
      q("Which condition is the independent variable?",["Runoff collected","Impervious coverage","Notebook page"],1),
      q("Why keep rainfall depth equal?",["To isolate the effect of land cover","To eliminate all runoff","To make all plots paved"],0),
      q("What should be repeated?",["Only the highest reading","Only the easiest measurement","Measurements at each condition"],2)
    ],
    post:[
      q("Which plot would the model generally predict to have greatest runoff?",["Mostly paved","Mostly vegetated","Every plot equally"],0),
      q("Why is a fair rainfall comparison useful?",["It proves a real flood forecast","It removes the effect of differing modeled rain amounts","It measures water quality directly"],1),
      q("Why might real runoff differ from this model?",["Runoff is impossible","The model includes every real condition","Soil, slope, drainage, and storm intensity vary"],2)
    ]
  }
};
export const CASE_IDS=Object.keys(LEARNING);
export const CHECK_FORMS=["pre","post"];
export function scoreCheck(caseId,form,answers){
  const items=LEARNING[caseId]?.[form];
  if(!items||!Array.isArray(answers)||answers.length!==items.length||answers.some(x=>!Number.isInteger(x)||x<0||x>2))throw new Error("Choose one answer for each question.");
  return answers.reduce((n,a,i)=>n+Number(a===items[i].correct),0);
}
export function describeStandard(caseId){const c=LEARNING[caseId];return c?c.code+" · "+c.alignment:"Curriculum connection pending";}
