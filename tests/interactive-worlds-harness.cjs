const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync('interactive-worlds.html','utf8'), code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const keys=['math','science','reading','history','geography','coding','arts','health'], bands=['elementary','middle','high'];
class Node{
 constructor(tag='div',attrs={}){this.tag=tag;this.attrs=attrs;this.id=attrs.id||'';this.value=attrs.value||'';this.dataset={};for(const[k,v] of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5)]=v;this.children=[];this.style={};this.disabled=false;this.checked=false;this.hidden=false;this.listeners={};this.classList={add(){},remove(){}};this.textContent='';this.className=''}
 set innerHTML(s){this._html=s;this.children=[];for (const m of s.matchAll(/<([a-z]+)([^>]*)>/gi)){const attrs={};for(const a of m[2].matchAll(/([a-z][\w-]*)="([^"]*)"/gi))attrs[a[1]]=a[2];if(attrs.id||Object.keys(attrs).some(k=>k.startsWith('data-'))){const el=new Node(m[1],attrs);this.children.push(el)}}}
 get innerHTML(){return this._html||''}
 replaceChildren(...a){this.children=a}
 append(n){this.children.push(n)}
 addEventListener(k,fn){this.listeners[k]=fn}
 setAttribute(k,v){this.attrs[k]=v}
 querySelectorAll(sel){let nodes=[];const walk=x=>{for(const c of x.children){nodes.push(c);walk(c)}};walk(this);let m=sel.match(/^\[data-([\w-]+)\](:checked)?$/);return m?nodes.filter(x=>Object.hasOwn(x.dataset,m[1])&&(!m[2]||x.checked)):[]}
}
function run(world,band){
 const root=new Node('body');root.innerHTML=html.split('<script>')[0];const get=id=>{const tree=[root];while(tree.length){const n=tree.shift();if(n.id===id)return n;tree.push(...n.children)}return null};
 // Mark the game stage subtree: static synthetic root supplies IDs; the game dynamically creates its controls.
 const mem={};const doc={querySelector:s=>s==='.back'?new Node('a'):get(s.slice(1)),createElement:t=>new Node(t)};
 const ctx=vm.createContext({document:doc,window:{matchMedia:()=>({matches:true})},location:{search:'?world='+world+'&band='+band,hostname:'example.com'},history:{replaceState(){}},URLSearchParams,localStorage:{getItem:k=>mem[k]||null,setItem:(k,v)=>mem[k]=v},setTimeout:fn=>{fn()},console});
 vm.runInContext(code,ctx);return {ctx,get};
}
function choose(get,sel,v){let b=get('game').querySelectorAll(sel).find(e=>Object.values(e.dataset)[0]===v);assert.ok(b);assert.ok(!b.disabled);b.onclick()}
function slider(get,id,v){const e=get(id);e.value=String(v);e.listeners.input()}
(async()=>{let completed=0;
 for(const w of keys) for(let l=0;l<3;l++){
 const {ctx,get}=run(w,bands[l]);
 assert.equal(get('missionrail').children[1].disabled,true);
 get('hintBtn').onclick();assert.ok(get('coachText').textContent.length>5);get('whyBtn').onclick();assert.ok(get('coachText').textContent.length>5);
 for(let r=0;r<3;r++){
  assert.match(get('mission').textContent, new RegExp(['Explore','Apply','Master'][r]));
  if(w==='math'){slider(get,'x',2+l*2+r);get('check').onclick()}
  if(w==='science'){slider(get,'garden',[3,4,4][l]);get('check').onclick()}
  if(w==='reading'||w==='history'){
   const items=vm.runInContext('(world==="reading"?[readingSets,alternateReading,masterReading][round]:[historySets,alternateHistory,masterHistory][round])[levels.indexOf(band)]',ctx);
   for(const t of items){const e=get('pool').children.find(x=>x.textContent===t);assert.ok(e);e.onclick()}
   get('check').onclick();
  }
  if(w==='geography'||w==='coding'){
   const n=4+l,y=r===1?0:r===2?Math.floor(n/2):n-1;
   for(let i=0;i<n-1;i++)choose(get,w==='coding'?'[data-cmd]':'[data-dir]','E');
   for(let i=0;i<y;i++)choose(get,w==='coding'?'[data-cmd]':'[data-dir]','S');
   if(w==='coding')await get('check').onclick();
  }
  if(w==='arts'){
   const rgb=[[255,0,0],[0,255,0],[0,0,255],[255,255,0],[255,0,255],[0,255,255],[128,64,192],[32,160,224],[224,112,48]][l*3+r];
   ['red','green','blue'].forEach((id,i)=>slider(get,id,rgb[i]));get('check').onclick()
  }
  if(w==='health'){
   const req=new Set([0,1,...(l>=1||r===1?[7]:[]),...(l>=2||r===2?[3]:[])]);
   for(const i of req){const e=get('game').querySelectorAll('[data-item]').find(e=>e.dataset.item===String(i));assert.ok(e);e.checked=true;e.onchange()}
   get('check').onclick();
  }
  assert.match(get('status').textContent,/Mission complete/,w+' '+l+' '+r+' '+get('status').textContent);
  assert.match(get('score').textContent,new RegExp((r+1)+'/3 stages'));
  completed++;
  if(r<2){assert.equal(get('next').disabled,false);get('next').onclick()}
 }
 assert.match(get('score').textContent,/Badge earned/);
 console.log('PASS',w,bands[l]);
 }
 assert.equal(completed,72); console.log('72/72 mission completion handlers passed');
})().catch(e=>{console.error(e);process.exitCode=1});

