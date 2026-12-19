const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function node(id=''){
 const n={after(){},before(){},append(){},prepend(){},parentNode:{insertBefore(){},appendChild(){},removeChild(){}},insertAdjacentHTML(){},id,value:'',style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},children:[],addEventListener(){},removeEventListener(){},setAttribute(){},getAttribute(){return null},removeAttribute(){},appendChild(c){this.children.push(c);return c},removeChild(){},remove(){},replaceChildren(){this.children=[]},querySelector:()=>node(),querySelectorAll:()=>[],getBoundingClientRect:()=>({x:0,y:0,width:800,height:600,left:0,top:0}),getContext:()=>new Proxy({canvas:{width:800,height:600},measureText:()=>({width:10}),getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(t,k)=>t[k]??(()=>{})}),innerHTML:'',textContent:'',options:[],focus(){},click(){},scrollIntoView(){},offsetWidth:800,offsetHeight:600};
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
run(`
var futureTestStart=lifeSaveClone(p);
function futureSetup(name,job,status,age=30){
 p=lifeSaveClone(futureTestStart);p.age=age;p.health=80;p.knowledge=30;p.happiness=50;p.combat=35;p.relationship=50;p.reputation=10;p.money=500000;
 p.place=places.find(x=>x.name===name);p.sea=p.place.sea;p.job=job;p.status=status;
 p.flags.tokiFuture=FutureTimeRoute.makeState(p,1525);p.flags.tokiFuture.arrivalShown=true;p.fruit="시간시간 열매";p.worldMap=null;
 p.dream=null;p.story=null;p.flags.retired=job==="은퇴자";window.WorldMap.restore(p);
 scenes=[];sceneIndex=0;awaiting=false;finished=false;
 return p;
}
`,'setup');
let result=run(`
(()=>{
const names=Object.keys(FutureSpecialEvents.catalog),jobs=[["상인","민간인"],["해적","해적"],["해군","해군"],["은퇴자","민간인"]];
let count=0,restores=0,errors=[];
for(const name of names)for(const [job,status] of jobs){
 futureSetup(name,job,status);
 const seen=new Set();
 for(let j=0;j<6;j++){
  p.age=30+j;buildResumableYear();
  const locals=scenes.filter(x=>x.key?.startsWith("toki_future_special_")&&fitScene(x));
  const leaves=scenes.filter(x=>/^special_.*_leave$/.test(x.key)&&fitScene(x));
  if(locals.length!==1||leaves.length!==1){errors.push([name,job,j,locals.map(x=>x.key),leaves.map(x=>x.key),scenes.map(sceneKey)]);break}
  const local=locals[0],leave=leaves[0];
  if(j<3)seen.add(local.key);
  // Restore the currently pending future local and departure from their real descriptors.
  sceneIndex=scenes.indexOf(local);const save=lifeYearSave(),latest=lifeSaveClone(p);
  p=latest;scenes=[];sceneIndex=0;const ok=restoreYearQueue(save,true);
  if(!ok){errors.push(["restore",name,job,j]);break}
  const l=scenes.find(x=>x.key===local.key&&fitScene(x)),d=scenes.find(x=>x.key===leave.key&&fitScene(x));
  if(!l||!d){errors.push(["restored missing",name,job,j,scenes.map(sceneKey)]);break}
  restores++;l.choices[1].run();d.choices.at(-1).run();
  if(l.callbackValid()||d.callbackValid()){errors.push(["repeat",name,job,j]);break}
  sceneIndex=scenes.length;SpecialIslands.ensureHubExit();
  if(scenes.slice(sceneIndex).some(x=>fitScene(x))){errors.push(["requeued",name,job,j]);break}
  count++;
 }
 if(seen.size!==3)errors.push(["rotation",name,job,[...seen]]);
}
return {count,restores,errors};
})()
`,'yearly');
assert.deepEqual(result.errors.length,0,JSON.stringify(result.errors));
assert.equal(result.count,312);assert.equal(result.restores,312);
const other=run(`
(()=>{
 let checks=0;const check=(v,m)=>{if(!v)throw Error(m);checks++;};
 for(const name of Object.keys(FutureSpecialEvents.catalog)){
  futureSetup(name,"상인","민간인");
  p.worldMap.settlementLocked=true;buildYearScenes();
  check(scenes.some(s=>/^toki_future_special_/.test(s.key)&&fitScene(s)),name+" settled local");
  check(scenes.some(s=>/^special_.*_leave$/.test(s.key)&&fitScene(s))===(name==="리버스 마운틴"),name+" settlement exit");
  futureSetup(name,"노예","민간인");buildYearScenes();
  check(!scenes.some(s=>/^special_.*_leave$|^toki_future_special_/.test(s.key)),name+" slave");
  futureSetup(name,"상인","민간인");p.flags.impelDown={};buildYearScenes();
  check(!scenes.some(s=>/^special_.*_leave$|^toki_future_special_/.test(s.key)),name+" prison");
  futureSetup("워터 세븐","상인","민간인");scenes=[{key:"toki_future_life_test",title:"test"}];sceneIndex=0;
  arrive(places.find(x=>x.name===name));
  check(scenes.filter(s=>/^toki_future_special_/.test(s.key)&&fitScene(s)).length===1,name+" arrival local");
  check(scenes.filter(s=>/^special_.*_leave$/.test(s.key)&&fitScene(s)).length===1,name+" arrival exit");
  SpecialIslands.ensureHubExit();
  check(scenes.filter(s=>/^special_.*_leave$/.test(s.key)&&fitScene(s)).length===1,name+" arrival no duplicates");
  const leave=scenes.find(s=>/^special_.*_leave$/.test(s.key)&&fitScene(s));
  const dest=leave.choices.find(c=>c.title!=="이곳에 더 머문다"&&!c._lock?.());
  check(!!dest,name+" real destination");
  dest.run();check(p.place.name!==name,name+" actual departure");
  check(!leave.callbackValid(),name+" old departure invalid");
 }
 futureSetup("발라티에","상인","민간인");p.money=0;
 const meal=FutureSpecialEvents.restore("toki_future_special_baratie_0");
 meal.choices[0].run();check(p.money===0&&meal.callbackValid(),"unaffordable meal not applied");
 meal.choices[1].run();check(!meal.callbackValid(),"one local choice per year");
 futureSetup("쿠라이가나 섬","상인","민간인");p.flags.tokiFuture=undefined;buildYearScenes();
 check(!scenes.some(s=>/^toki_future_special_/.test(s.key)),"no future events in original era");
 return checks;
})()
`,"restrictions and arrivals");
console.log("PASS: "+result.count+" future island-years and "+result.restores+" resumable queues (13 islands × 4 careers × 6 years); "+other+" restrictions, actual arrivals/departures, costs and rotation checks");
