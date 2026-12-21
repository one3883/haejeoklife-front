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
/* 꿈 '뜨거운 사랑하기' 진행 중 일반 인물과의 연애·결혼 선택지는 한 번 되묻는다. */
const checks=run(`
(()=>{
 let count=0;
 const check=(v,m)=>{if(!v)throw Error(m);count++;};
 const start=lifeSaveClone(p);
 const buttons=()=>document.getElementById("choices").children;
 const click=t=>{const b=buttons().find(x=>(x.innerHTML||"").includes(t)||(x.children||[]).some(c=>c.textContent===t));if(!b)throw Error("no button "+t+" in "+buttons().map(x=>x.innerHTML||x.children.map(c=>c.textContent)).join("|"));b.onclick();};
 const title=()=>document.getElementById("eventTitle").textContent;
 function setup(dream){
   p=lifeSaveClone(start);p.age=25;p.health=80;p.job="상인";p.status="민간인";p.spouseId=null;p.partner=null;
   p.place=places.find(x=>x.name==="후샤 마을");p.sea=p.place.sea;p.recentChoices=[];
   p.dream=dream?{id:"romance",since:20,status:"진행"}:null;
   scenes=[];sceneIndex=0;awaiting=false;finished=false;
   window.WorldMap.restore(p);
 }
 function show(sc){scenes=[sc];sceneIndex=0;showScene();}

 // 1. 꿈 진행 중: 되묻고, 되돌아가기 가능, 확인하면 결혼
 setup(true);
 const sc=adultMilestone();show(sc);
 check(title().includes("삶의 기반"),"milestone shown: "+title()+" / "+document.getElementById("phase").textContent);
 click("가족을 꾸리고 정착한다");
 check(title().includes("꿈 앞의 망설임"),"confirm shown");
 check(!p.spouseId,"not married before confirm");
 click("다시 생각한다");
 check(title().includes("삶의 기반")&&!p.spouseId,"back to original scene");
 check(!p.recentChoices.includes("다시 생각한다"),"back not recorded");
 click("가족을 꾸리고 정착한다");
 check(title().includes("꿈 앞의 망설임"),"confirm shown again");
 click("가족을 꾸리고 정착한다");
 check(!!p.spouseId,"married after confirm");
 check(p.dream.id==="romance","dream kept as is");

 // 2. 꿈이 없으면 바로 결혼
 setup(false);
 show(adultMilestone());click("가족을 꾸리고 정착한다");
 check(!!p.spouseId&&!title().includes("꿈 앞의 망설임"),"no confirm without romance dream");

 // 3. 대화 인물(원작 공략 대상)이면 되묻지 않음
 setup(true);
 const f=makeNpc({name:"테스트",gender:p.gender==="남성"?"여성":"남성",age:25,rel:90});f.dialogueProfile="nami";
 show({key:"t_canon",title:"원작 인물 시험",body:"시험",choices:[
   {title:"결혼한다",desc:"",_generalRomance:{npc:()=>f,kind:"결혼"},run:()=>{p.flags.tCanon=true;}},
   {title:"미룬다",desc:"",run:()=>{}}]});
 click("결혼한다");
 check(p.flags.tCanon&&!title().includes("꿈 앞의 망설임"),"no confirm for canon partner");

 // 4. 연인 선택지는 상대 이름과 함께 되묻는다
 setup(true);
 const g=makeNpc({name:"한별",gender:p.gender==="남성"?"여성":"남성",age:25,rel:90});
 show({key:"t_lover",title:"연인 시험",body:"시험",choices:[
   {title:"연인이 되어 달라고 말한다",desc:"",_generalRomance:{npc:()=>g,kind:"연인"},run:()=>{p.flags.tLover=true;}},
   {title:"친구로 남는다",desc:"",run:()=>{}}]});
 click("연인이 되어 달라고 말한다");
 check(title().includes("꿈 앞의 망설임")&&!p.flags.tLover,"lover confirm shown");
 check(document.getElementById("scene").textContent.includes("한별과 연인이 되면"),"names partner");
 return count;
})()`,'checks');
console.log("romance confirm checks passed:",checks);
