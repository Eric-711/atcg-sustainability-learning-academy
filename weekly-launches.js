/* Weekly features; dates use Eastern civil days so DST does not skip a release. No tracking or network writes. */
(function(){
"use strict";
const config={
  "version": 1,
  "timezone": "America/New_York",
  "streams": [
    {
      "id": "escape",
      "label": "Escape Room",
      "start": "2026-12-15",
      "weekday": "Tuesday",
      "items": [
        {
          "title": "Genome Lockdown",
          "topic": "Biology",
          "url": "mission-vaults.html?mission=Genome%20Lockdown",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Planet in Crisis",
          "topic": "Earth & Environmental Science",
          "url": "mission-vaults.html?mission=Planet%20in%20Crisis",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "The Infinity Vault",
          "topic": "Mathematics",
          "url": "mission-vaults.html?mission=The%20Infinity%20Vault",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "The Lost Manuscript",
          "topic": "English",
          "url": "mission-vaults.html?mission=The%20Lost%20Manuscript",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Reactor Zero",
          "topic": "Engineering",
          "url": "mission-vaults.html?mission=Reactor%20Zero",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Molecular Meltdown",
          "topic": "Chemistry",
          "url": "mission-vaults.html?mission=Molecular%20Meltdown",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Quantum Breakout",
          "topic": "Physics",
          "url": "mission-vaults.html?mission=Quantum%20Breakout",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "The Time Portal",
          "topic": "Social Studies",
          "url": "mission-vaults.html?mission=The%20Time%20Portal",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Project OMEGA",
          "topic": "All subjects",
          "url": "mission-vaults.html?mission=Project%20OMEGA",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Global Discovery",
          "topic": "Source-based interdisciplinary research",
          "url": "mission-vaults.html?mission=Global%20Discovery",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Medical Mystery",
          "topic": "Medical research",
          "url": "mission-vaults.html?mission=Medical%20Mystery",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Courtroom Confidential",
          "topic": "Legal reasoning",
          "url": "mission-vaults.html?mission=Courtroom%20Confidential",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Structural Failure",
          "topic": "Civil engineering",
          "url": "mission-vaults.html?mission=Structural%20Failure",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Climate Emergency",
          "topic": "Climate science",
          "url": "mission-vaults.html?mission=Climate%20Emergency",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Cyber Vault",
          "topic": "Digital security",
          "url": "mission-vaults.html?mission=Cyber%20Vault",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Financial Fortress",
          "topic": "Financial literacy",
          "url": "mission-vaults.html?mission=Financial%20Fortress",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Crime Lab",
          "topic": "Forensic science",
          "url": "mission-vaults.html?mission=Crime%20Lab",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Space Command",
          "topic": "Aerospace engineering",
          "url": "mission-vaults.html?mission=Space%20Command",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Sustainable City",
          "topic": "Urban planning",
          "url": "mission-vaults.html?mission=Sustainable%20City",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Agricultural Crisis",
          "topic": "Agricultural science",
          "url": "mission-vaults.html?mission=Agricultural%20Crisis",
          "instructions": "Solve the evidence-based locks and explain your reasoning."
        },
        {
          "title": "Career Crossroads",
          "topic": "College, military and workforce pathways",
          "url": "career-crossroads.html",
          "instructions": "Explore routes and complete the future-plan vault."
        },
        {
          "title": "Science Escape Mission",
          "topic": "Scientific reasoning",
          "url": "simulations.html?mission=escape",
          "instructions": "Solve the research station puzzles."
        },
        {
          "title": "EarthSync: Water Cycle",
          "topic": "Hydrology",
          "url": "https://earth-sync-quest.base44.app/",
          "instructions": "Open the existing app and choose Water Cycle. Access requirements may vary."
        },
        {
          "title": "EarthSync: Storm Front",
          "topic": "Weather",
          "url": "https://earth-sync-quest.base44.app/",
          "instructions": "Open the existing app and choose Storm Front. Access requirements may vary."
        },
        {
          "title": "EarthSync: Tectonics",
          "topic": "Geology",
          "url": "https://earth-sync-quest.base44.app/",
          "instructions": "Open the existing app and choose Tectonics. Access requirements may vary."
        },
        {
          "title": "EarthSync: Climate Systems",
          "topic": "Earth systems",
          "url": "https://earth-sync-quest.base44.app/",
          "instructions": "Open the existing app and choose Climate Systems. Access requirements may vary."
        },
        {
          "title": "Biosphere Lab: Terrarium",
          "topic": "Ecology",
          "url": "https://sensible-earth-pulse-lab.base44.app/",
          "instructions": "Open the existing app and choose Terrarium. Access requirements may vary."
        },
        {
          "title": "Biosphere Lab: Climate Console",
          "topic": "Climate",
          "url": "https://sensible-earth-pulse-lab.base44.app/",
          "instructions": "Open the existing app and choose Climate Console. Access requirements may vary."
        },
        {
          "title": "Biosphere Lab: Carbon Valve",
          "topic": "Carbon cycle",
          "url": "https://sensible-earth-pulse-lab.base44.app/",
          "instructions": "Open the existing app and choose Carbon Valve. Access requirements may vary."
        },
        {
          "title": "Ecosystem Escape",
          "topic": "Ecology research vaults",
          "url": "https://eco-vault-quest.base44.app/",
          "instructions": "Open the existing app and choose the five research vaults. Access requirements may vary."
        },
        {
          "title": "HydroEnergy: Emergency Operations Center",
          "topic": "Water and energy",
          "url": "https://placid-hydro-flow-lab.base44.app/",
          "instructions": "Open the existing app and choose Emergency Operations Center. Access requirements may vary."
        },
        {
          "title": "ExamQuest: Locked Reading Room",
          "topic": "Reading comprehension",
          "url": "https://free-quest-prep-path.base44.app/",
          "instructions": "Open the existing app and choose Locked Reading Room. Access requirements may vary."
        },
        {
          "title": "ExamQuest: Appellate Archive",
          "topic": "Argumentation and literacy",
          "url": "https://free-quest-prep-path.base44.app/",
          "instructions": "Open the existing app and choose Appellate Archive. Access requirements may vary."
        }
      ]
    },
    {
      "id": "learning",
      "label": "Learning Game",
      "start": "2026-12-17",
      "weekday": "Thursday",
      "items": [
        {
          "title": "Future City",
          "topic": "Open-world problem-solving",
          "url": "open-world.html",
          "instructions": "Explore a city and compare the consequences of two sustainability decisions."
        },
        {
          "title": "World Explorer",
          "topic": "Geographic inquiry",
          "url": "world-explorer.html",
          "instructions": "Compare two geographic features and support a claim with map evidence."
        },
        {
          "title": "Curriculum Adventure Arcade",
          "topic": "Mastery-based practice",
          "url": "curriculum-arcade.html",
          "instructions": "Choose your grade and subject; explain a misconception after practicing."
        },
        {
          "title": "Exam Prep Arcade",
          "topic": "Retrieval practice",
          "url": "exam-prep.html",
          "instructions": "Practice a study path and make a plan to revisit missed concepts."
        },
        {
          "title": "Groundwater & Aquifer Challenge",
          "topic": "Controlled investigation",
          "url": "groundwater.html",
          "instructions": "Compare two water-management scenarios and record evidence."
        },
        {
          "title": "Osmosis Challenge Lab",
          "topic": "Predict–observe–explain",
          "url": "osmosis-lab.html",
          "instructions": "Predict cell behavior, run a trial and explain water movement."
        },
        {
          "title": "Enzyme Reactor",
          "topic": "Experimental design",
          "url": "simulations.html?mission=enzyme",
          "instructions": "Vary one condition and compare enzyme activity."
        },
        {
          "title": "Climate Control",
          "topic": "Systems modeling",
          "url": "simulations.html?mission=climate",
          "instructions": "Compare a baseline to a changed climate scenario."
        },
        {
          "title": "Advanced 3D Solar Laboratory",
          "topic": "Engineering design",
          "url": "advanced-3d-lab.html?lab=energy",
          "instructions": "Record three trials and justify a renewable-energy design."
        },
        {
          "title": "Water Cycle Builder",
          "topic": "Systems thinking",
          "url": "simulations.html?mission=water",
          "instructions": "Explore how energy and vegetation change water movement."
        },
        {
          "title": "Wetland Rescue",
          "topic": "Environmental decision-making",
          "url": "simulations.html?mission=wetland",
          "instructions": "Choose actions to protect a wetland and assess the trade-offs."
        },
        {
          "title": "Food Web Survival",
          "topic": "Ecological modeling",
          "url": "simulations.html?mission=web",
          "instructions": "Adjust populations and explain the consequences for the food web."
        },
        {
          "title": "Water & Thermal Energy",
          "topic": "Data interpretation",
          "url": "standard-lab.html?code=ESS.EES.3.1",
          "instructions": "Compare thermal-energy observations and explain heat capacity."
        },
        {
          "title": "Runoff & Infiltration",
          "topic": "Watershed inquiry",
          "url": "standard-lab.html?code=ESS.EES.3.3",
          "instructions": "Investigate changes to infiltration and runoff."
        },
        {
          "title": "Enzyme Activity Lab",
          "topic": "Scientific data collection",
          "url": "standard-lab.html?code=LS.Bio.1.2",
          "instructions": "Record trials and explain enzyme activity."
        },
        {
          "title": "3D Cell Osmosis",
          "topic": "Spatial visualization",
          "url": "advanced-3d-lab.html?lab=biology",
          "instructions": "Relate a model of cell change to your experimental data."
        },
        {
          "title": "3D Greenhouse Effect",
          "topic": "Energy balance modeling",
          "url": "advanced-3d-lab.html?lab=earth",
          "instructions": "Investigate one factor influencing the planet's energy balance."
        },
        {
          "title": "Greenhouse Climate Lab",
          "topic": "Model-based inquiry",
          "url": "virtual-science-lab.html?lab=climate",
          "instructions": "Change a climate variable and interpret the outcome."
        },
        {
          "title": "Cell Osmosis Virtual Lab",
          "topic": "Virtual experimentation",
          "url": "virtual-science-lab.html?lab=osmosis",
          "instructions": "Compare cell responses and explain the concentration gradient."
        },
        {
          "title": "Renewable Energy Design",
          "topic": "Engineering optimization",
          "url": "virtual-science-lab.html?lab=energy",
          "instructions": "Test solar-system settings and justify a design choice."
        },
        {
          "title": "Solar Engineering Trials",
          "topic": "Quantitative reasoning",
          "url": "standard-lab.html?code=Energy",
          "instructions": "Collect and compare trial data."
        },
        {
          "title": "Data & Relationships",
          "topic": "Mathematical investigation",
          "url": "standard-lab.html?code=Data",
          "instructions": "Find a pattern and use evidence to describe a relationship."
        },
        {
          "title": "Eco Island",
          "topic": "Collaborative strategy",
          "url": "competition-arena.html?mode=survivor",
          "instructions": "Discuss the rationale for a strategy decision and reflect on its result."
        },
        {
          "title": "Learning House",
          "topic": "Team decision-making",
          "url": "competition-arena.html?mode=brother",
          "instructions": "Compare strategies and explain how cooperation affects decisions."
        },
        {
          "title": "Sports & Exam Games",
          "topic": "Game-based retrieval",
          "url": "sports-exam-games.html",
          "instructions": "Practice questions in a sports-themed challenge."
        },
        {
          "title": "Grade-Level Learning Companion",
          "topic": "Differentiated instruction",
          "url": "grade-level-learning-companion.html",
          "instructions": "Choose an appropriate grade and learning pathway."
        },
        {
          "title": "College & Careers",
          "topic": "Career exploration",
          "url": "college-career-launch.html",
          "instructions": "Compare career pathways using relevant evidence."
        },
        {
          "title": "Global Curriculum",
          "topic": "Cross-cultural learning",
          "url": "global-curriculum.html",
          "instructions": "Explore curriculum perspectives and select a learning goal."
        },
        {
          "title": "Student Game Creator",
          "topic": "Project-based learning",
          "url": "student-game-creator.html",
          "instructions": "Build a prototype and explain what a player should learn."
        },
        {
          "title": "Solar City Architect",
          "topic": "Engineering design",
          "url": "mission-control.html",
          "instructions": "Choose Solar City Architect inside Mission Control."
        },
        {
          "title": "Coastal Ecosystem Rescue",
          "topic": "Ecological systems",
          "url": "mission-control.html",
          "instructions": "Choose Coastal Ecosystem Rescue inside Mission Control."
        },
        {
          "title": "Cell Membrane Mission",
          "topic": "Model-based biology",
          "url": "mission-control.html",
          "instructions": "Choose Cell Membrane Mission inside Mission Control."
        },
        {
          "title": "Sustainable Farm Simulator",
          "topic": "Sustainable agriculture",
          "url": "mission-control.html",
          "instructions": "Choose Sustainable Farm Simulator inside Mission Control."
        },
        {
          "title": "Population Simulator",
          "topic": "Mathematical modeling",
          "url": "https://eric-711.github.io/atcg-educational-hub/#simulation",
          "instructions": "Explore logistic population growth and interpret the curve."
        },
        {
          "title": "Biochemistry Challenge",
          "topic": "Biology practice",
          "url": "index.html#quick-play",
          "instructions": "Choose Biochemistry Challenge from the Academy's game demos."
        },
        {
          "title": "Macromolecule Match",
          "topic": "Concept classification",
          "url": "index.html#quick-play",
          "instructions": "Choose Macromolecule Match from the game demos."
        },
        {
          "title": "Water Properties Quest",
          "topic": "Earth science practice",
          "url": "index.html#quick-play",
          "instructions": "Choose Water Properties Quest from the game demos."
        },
        {
          "title": "Atmosphere & Hydrosphere",
          "topic": "Earth system relationships",
          "url": "index.html#quick-play",
          "instructions": "Choose Atmosphere & Hydrosphere from the game demos."
        },
        {
          "title": "Biosphere Challenge",
          "topic": "Ecosystem reasoning",
          "url": "index.html#quick-play",
          "instructions": "Choose Biosphere Challenge from the game demos."
        },
        {
          "title": "Civilization Trivia",
          "topic": "Historical reasoning",
          "url": "index.html#quick-play",
          "instructions": "Choose Civilization Trivia from the game demos."
        },
        {
          "title": "Biosphere Lab",
          "topic": "Environmental science",
          "url": "https://sensible-earth-pulse-lab.base44.app/",
          "instructions": "Explore the existing learning lab's activities."
        },
        {
          "title": "Earth Sync Quest",
          "topic": "Earth science exploration",
          "url": "https://earth-sync-quest.base44.app/",
          "instructions": "Choose a non-escape learning activity inside the app."
        },
        {
          "title": "Eco Vault Quest",
          "topic": "Environmental studies",
          "url": "https://eco-vault-quest.base44.app/",
          "instructions": "Explore the existing ecosystem learning experience."
        },
        {
          "title": "HydroEnergy Lab",
          "topic": "Water and energy systems",
          "url": "https://placid-hydro-flow-lab.base44.app/",
          "instructions": "Choose a lab or simulation inside the app."
        },
        {
          "title": "ExamQuest Academy",
          "topic": "Literacy and exam practice",
          "url": "https://free-quest-prep-path.base44.app/",
          "instructions": "Choose a study or practice activity inside the app."
        },
        {
          "title": "Original Game Hub",
          "topic": "Multidisciplinary learning",
          "url": "https://subtle-play-link-hub.base44.app/",
          "instructions": "Choose a learning game inside the existing hub."
        }
      ]
    }
  ]
};
function dayIndex(iso){return Date.parse(iso+"T00:00:00Z")/86400000}
function easternDate(now){const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now).filter(x=>["year","month","day"].includes(x.type)).map(x=>[x.type,x.value]));return p.year+"-"+p.month+"-"+p.day}
function atWeek(stream,date){const week=Math.floor((dayIndex(date)-dayIndex(stream.start))/7);if(week<0)return null;return {week,index:week%stream.items.length,cycle:Math.floor(week/stream.items.length)+1,item:stream.items[week%stream.items.length]}}
const base="https://eric-711.github.io/atcg-sustainability-learning-academy/";
function make(tag,text,cls){const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el}
function absolute(url){return new URL(url,base).href}
function dateAt(s,w){return new Date((dayIndex(s.start)+7*w)*86400000).toISOString().slice(0,10)}
function pretty(iso){return new Intl.DateTimeFormat("en-US",{timeZone:"UTC",month:"short",day:"numeric",year:"numeric"}).format(new Date(iso+"T12:00:00Z"))}
function anchor(text,url,cls){const a=make("a",text,cls);a.href=absolute(url);if(!a.href.startsWith(base)){a.target="_blank";a.rel="noopener noreferrer"}return a}
function feature(s,today){const current=atWeek(s,today),w=current?current.week:0,item=s.items[w%s.items.length],card=make("article",null,"weekly-card");card.append(make("small",current?"FEATURED "+s.label.toUpperCase():"ARRIVING "+s.label.toUpperCase()),make("h2",item.title),make("p",item.topic+" · "+pretty(dateAt(s,w))+" · "+s.weekday),make("p",item.instructions));if(current)card.append(anchor("Play featured mission",item.url,"weekly-button"));else card.append(make("p","Weekly feature begins "+pretty(s.start)+". Browse the existing catalog below."));return card}
function renderPage(today){const root=document.getElementById("weekly-streams");if(!root)return;root.replaceChildren(...config.streams.map(s=>feature(s,today)));const list=document.getElementById("weekly-catalog");list.replaceChildren();for(const s of config.streams){const section=make("section",null,"weekly-card");section.append(make("h2",s.label+" rotation ("+s.items.length+" entries)"));const ol=make("ol");const current=atWeek(s,today);const start=current?current.week:0;for(let k=0;k<s.items.length;k++){const w=start+k,item=s.items[w%s.items.length],li=make("li");li.append(make("strong",pretty(dateAt(s,w))+" — "),anchor(item.title,item.url),make("p",item.instructions));ol.append(li)}section.append(ol);list.append(section)}const note=document.getElementById("weekly-copy");if(note)note.onclick=async()=>{const msg=config.streams.map(s=>{const c=atWeek(s,today);const w=c?c.week:0;return s.label+" — "+s.items[w%s.items.length].title+" ("+pretty(dateAt(s,w))+"): "+absolute(s.items[w%s.items.length].url)}).join("\n")+"\nSchools, families, churches and youth programs: explore the weekly Academy missions. "+absolute("weekly-launches.html");try{await navigator.clipboard.writeText(msg);document.getElementById("weekly-copy-status").textContent="Announcement copied."}catch{document.getElementById("weekly-copy-status").textContent=msg}}}
function renderEscape(today){const el=document.getElementById("feature"),link=document.getElementById("featureLink");if(!el||!link)return;const s=config.streams[0],c=atWeek(s,today);if(!c)return;el.textContent=c.item.title+" — "+c.item.topic;link.href=absolute(c.item.url);link.textContent="Play this week's escape room";if(!link.href.startsWith(base)){link.target="_blank";link.rel="noopener noreferrer"}const label=el.parentElement.querySelector("small");if(label)label.textContent="WEEKLY FEATURED ESCAPE ROOM · "+pretty(dateAt(s,c.week));const all=anchor("See weekly release calendar","weekly-launches.html");all.style.marginLeft="12px";link.after(all)}
function renderHome(today){const nav=document.getElementById("atcg-next-nav");if(!nav)return;const a=anchor("Weekly Game Launches","weekly-launches.html");nav.prepend(a);const s=config.streams[0],c=atWeek(s,today);if(c){a.textContent="Weekly launches · "+c.item.title;a.title="New escape room every Tuesday; new learning game every Thursday"}}
function boot(){const today=easternDate(new Date());renderPage(today);renderEscape(today);renderHome(today)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
