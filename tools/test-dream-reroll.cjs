const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function node(id=''){
 const n={after(){},before(){},append(){},prepend(){},parentNode:{insertBefore(){},appendChild(){},removeChild(){}},insertAdjacentHTML(){},id,value:'',style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},children:[],addEventListener(){},removeEventListener(){},setAttribute(){},getAttribute(){return null},removeAttribute(){},appendChild(c){this.children.push(c);return c},removeChild(){},remove(){},replaceChildren(){this.children=[]},querySelector:()=>node(),querySelectorAll:()=>[],getBoundingClientRect:()=>({x:0,y:0,width:800,height:600,left:0,top:0}),getContext:()=>new Proxy({canvas:{width:800,height:600},measureText:()=>({width:10}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})}),get innerHTML(){return this._innerHTML||''},set innerHTML(v){this._innerHTML=v;this.children=[]},insertBefore(c,ref){const i=this.children.indexOf(ref);if(i<0)this.children.push(c);else this.children.splice(i,0,c);return c},textContent:'',options:[],focus(){},click(){},scrollIntoView(){},offsetWidth:800,offsetHeight:600};
 return n;
}
const els=new Map(),get=id=>{if(!els.has(id))els.set(id,node(id));return els.get(id)};
const doc={getElementById:get,createElement:node,createTextNode:s=>({textContent:s}),querySelector:()=>node(),querySelectorAll:()=>[],addEventListener(){},removeEventListener(){},body:node('body'),head:node('head'),documentElement:node('html'),readyState:'loading'};
const mem={};const storage={getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=String(v),removeItem:k=>delete mem[k]};
const ctx={document:doc,localStorage:storage,sessionStorage:storage,console,location:new URL('https://example.com/index.html'),navigator:{userAgent:'Node VM'},URL,URLSearchParams,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},addEventListener(){},removeEventListener(){},scrollTo(){},scrollBy(){},innerWidth:800,innerHeight:600,devicePixelRatio:1,confirm:()=>true,alert(){},prompt:()=>'',Image:class{constructor(){this.complete=true;this.naturalWidth=800;this.naturalHeight=400}},MutationObserver:class{observe(){}disconnect(){}},ResizeObserver:class{observe(){}disconnect(){}},performance:{now:()=>0},matchMedia:()=>({matches:false,addEventListener(){}}),getComputedStyle:()=>({display:'block'}),fetch:async()=>({ok:true,json:async()=>({})})};
ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);
const deferred=[];
const run=(s,name)=>vm.runInContext(s,ctx,{filename:name});
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
 const attrs=m[1];if(attrs.includes("ld+json"))continue;const src=attrs.match(/src="([^"]+)"/)?.[1]?.split('?')[0];if(src&&/^https?:/.test(src))continue;
 const item=[src?fs.readFileSync(path.join(root,src),'utf8'):m[2],src||'inline'];if(attrs.includes('defer'))deferred.push(item);else run(...item);
}
for(const item of deferred)run(...item);
get('sea').value='random';get('birthplace').value='random';get('race').value='인간';get('family').value='평범한 가정';get('difficulty').value='normal';
run('begin()', 'begin');
const checks=run(`
(()=>{
 let count=0;
 const check=(v,m)=>{if(!v)throw Error(m);count++;};
 const start=lifeSaveClone(p);
 const goalTitles=choices=>choices.filter(c=>c._dreamOption).map(c=>c.title);
 const nav=()=>document.getElementById("choices").children.find(b=>b.textContent==="꿈 다시 뽑기 (1회)");
 const visible=()=>document.getElementById("choices").children.map(b=>b.innerHTML||b.textContent);
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function setup(age){
   p=lifeSaveClone(start);p.age=age;p.health=80;p.job=age<16?"학생":"상인";p.status="민간인";
   p.place=places.find(x=>x.name==="후샤 마을");p.sea=p.place.sea;p.dream=null;
   p.kid.dream=null;scenes=[];sceneIndex=0;awaiting=false;finished=false;
   window.WorldMap.restore(p);
   buildResumableYear();
 }
 function exercise(sc,label){
   scenes=[sc];sceneIndex=0;showScene();
   const first=goalTitles(dreamPageChoices(sc.choices).choices);
   const all=goalTitles(sc.choices);
   check(first.length===4&&all.length>4,"four initial options "+label);
   check(first.every(title=>visible().some(s=>s.includes(title))),"initial options visible "+label);
   const b=nav();check(!!b,"reroll button visible "+label);
   const age=p.age, archive=p.eventArchive.length, dream=JSON.stringify(p.dream), kid=p.kid.dream;
   b.onclick();
   const next=sc._dreamReroll;
   check(next.length===4&&new Set(next).size===4,"four unique rerolled options "+label);
   check(next.filter(t=>!first.includes(t)).length===Math.min(4,all.length-4),"unseen options preferred "+label);
   check(next.every(t=>all.includes(t)&&visible().some(s=>s.includes(t))),"eligible options rendered "+label);
   check(!nav()&&visible().some(s=>s.includes("아직 꿈을 정하지 않는다")),"no second reroll; defer retained "+label);
   check(p.age===age&&p.eventArchive.length===archive&&JSON.stringify(p.dream)===dream&&p.kid.dream===kid,"reroll has no game effects "+label);
   b.onclick();check(same(sc._dreamReroll,next),"stale button cannot reroll twice "+label);
   const saved=lifeYearSave();check(same(saved.pending[0].dreamReroll,next),"reroll persisted in save "+label);
   const latest=lifeSaveClone(p);p=latest;scenes=[];sceneIndex=0;
   check(restoreYearQueue(saved,true),"dream queue restored "+label);
   showScene();
   const restored=scenes[sceneIndex];
   check(same(restored._dreamReroll,next)&&!nav(),"used reroll restored "+label);
   check(next.every(t=>visible().some(s=>s.includes(t))),"exact candidates restored "+label);
   const chosen=dreamPageChoices(restored.choices,restored._dreamReroll).choices.find(c=>c._dreamOption);
   check(chosen.title===next[0],"original choice callback restored "+label);
   chosen.run();
   check(label==="child"?!!p.kid.dream:!!p.dream&&p.dream.status==="진행","rerolled selection works "+label);
 }
 setup(12);exercise(kidDreamScene(),"child");
 setup(21);exercise(dreamPickScene(false),"adult");
 setup(30);p.dream={id:"happy",since:15,status:"포기"};exercise(dreamPickScene(true),"adult repick");
 // Build from a completed dream snapshot to exercise the post-completion factory.
 setup(41);p.dream={id:"happy",since:15,status:"달성"};buildResumableYear();
 const sc=dreamRetireScene(DREAMS.happy);
 check(sc.choices.some(c=>c.title==="지금의 삶을 이어간다")&&sc.choices.some(c=>c.title==="은퇴하고 조용히 여생을 보낸다"),"completion alternatives");
 exercise(sc,"completed");
 const mini=[...Array.from({length:5},(_,i)=>({title:"d"+i,_dreamOption:true})),{title:"defer"}];
 const next=rollDreamCandidates(mini);
 check(next.length===4&&new Set(next).size===4&&next[0]==="d4","small pools fill from prior choices only after unseen ones");
 check(!dreamPageChoices(mini.slice(0,4)).canReroll,"no reroll without unused candidates");
 check(dreamPageChoices(mini,next).choices.at(-1).title==="defer","non-dream choices unchanged");
 return count;
})()
`,'dream reroll checks');
console.log("PASS dream reroll:",checks,"checks");
